import axios from "axios";
import { apiAuthUrl } from "app/constants/apiUrl";

// Создаем кастомный класс ошибки
export class ApiError extends Error {
  public statusCode?: number;
  public originalError?: unknown;

  constructor(message: string, statusCode?: number, originalError?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.originalError = originalError;
  }
}

// 🔥 Функция получения CSRF токена из куки
const getCSRFTokenFromCookie = (): string | null => {
  const cookieName = 'csrftoken';
  let cookieValue = null;
  
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, cookieName.length + 1) === (cookieName + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(cookieName.length + 1));
        break;
      }
    }
  }
  
  return cookieValue;
};

// 🔥 Функция обновления CSRF токена
const refreshCSRFToken = async (): Promise<void> => {
  try {
    await axios.get(apiAuthUrl + '/api/csrf-token/', {
      withCredentials: true,
    });
  } catch (error) {
    console.error('Failed to refresh CSRF token:', error);
  }
};

// 🔥 Основная функция запроса с автоматическим обновлением CSRF
const makeRequest = async <T>(
  method: 'get' | 'post' | 'put' | 'delete',
  url: string,
  data?: any,
  retryCount: number = 0
): Promise<T> => {
  try {
    // 🔥 Берем свежий CSRF токен из куки при КАЖДОМ запросе
    const csrfToken = getCSRFTokenFromCookie();
    
    const options: any = {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    
    // Добавляем CSRF токен только для мутирующих методов
    if (['post', 'put', 'delete'].includes(method) && csrfToken) {
      options.headers['X-CSRFToken'] = csrfToken;
    }
    
    let response;
    switch (method) {
      case 'get':
        response = await axios.get(apiAuthUrl + url, options);
        break;
      case 'post':
        response = await axios.post(apiAuthUrl + url, data, options);
        break;
      case 'put':
        response = await axios.put(apiAuthUrl + url, data, options);
        break;
      case 'delete':
        response = await axios.delete(apiAuthUrl + url, options);
        break;
    }
    
    return response.data;
    
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const responseData = err.response?.data;
      const statusText = err.response?.statusText;
      
      // 🔥 Если CSRF ошибка и не было повторного запроса - обновляем токен и повторяем
      if (status === 403 && retryCount === 0) {
        console.log('CSRF token expired, refreshing...');
        await refreshCSRFToken();
        // Повторяем запрос с новым токеном
        return makeRequest(method, url, data, retryCount + 1);
      }
      
      // Ошибка сети
      if (err.message === 'Network Error') {
        throw new ApiError("Ошибка подключения к серверу!", 0, null);
      }
      
      // Ошибка от сервера с ответом
      if (responseData) {
        let errorMessage = "Ошибка запроса";
        
        if (typeof responseData === 'string') {
          errorMessage = responseData;
        } else if (responseData.message) {
          errorMessage = responseData.message;
        } else if (responseData.detail) {
          errorMessage = responseData.detail;
        } else if (responseData.error) {
          errorMessage = responseData.error;
        } else if (responseData.username) {
          errorMessage = Array.isArray(responseData.username) 
            ? responseData.username[0] 
            : responseData.username;
        } else if (responseData.email) {
          errorMessage = Array.isArray(responseData.email) 
            ? responseData.email[0] 
            : responseData.email;
        } else {
          errorMessage = statusText || `Ошибка ${status}`;
        }
        
        throw new ApiError(errorMessage, status, responseData);
      }
      
      throw new ApiError(err.message || "Ошибка запроса", status, null);
    }
    
    throw new ApiError(`Неизвестная ошибка: ${err}`, 500, null);
  }
};

export const getData = async <T>(url: string): Promise<T> => makeRequest('get', url);
export const postData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest<T>('post', url, data);
export const putData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('put', url, data);
export const deleteData = async <T>(url: string): Promise<T> => makeRequest('delete', url);