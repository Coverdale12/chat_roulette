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

const makeRequest = async <T>(
  method: 'get' | 'post' | 'put' | 'delete',
  url: string,
  data?: any
): Promise<T> => {
  try {
    let response;
    const csrfToken = localStorage.getItem('csrfToken');
    const options = {
      withCredentials: true,
      headers: { "X-CSRFToken": csrfToken }
    };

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
      // ✅ Сохраняем информацию об ответе сервера
      const status = err.response?.status;
      const responseData = err.response?.data;
      const statusText = err.response?.statusText;
      
  
      // Ошибка сети
      if (err.message === 'Network Error') {
        throw new ApiError("Ошибка подключения к серверу!", 0, null);
      }
      
      // Ошибка от сервера с ответом
      if (responseData) {
        // Формируем сообщение об ошибке из ответа сервера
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
          errorMessage = responseData.username;
        } else if (responseData.email) {
          errorMessage = responseData.email;
        } else {
          errorMessage = statusText || `Ошибка ${status}`;
        }
        // ✅ Создаем ошибку с полным контекстом
        throw new ApiError(errorMessage, status, responseData);
      }
      
      // Ошибка без ответа от сервера
      throw new ApiError(err.message || "Ошибка запроса", status, null);
    }
    
    // Неизвестная ошибка
    throw new ApiError(`Неизвестная ошибка: ${err}`, 500, null);
  }
};

export const getData = async <T>(url: string): Promise<T> => makeRequest('get', url);
export const postData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest<T>('post', url, data);
export const putData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('put', url, data);
export const deleteData = async <T>(url: string): Promise<T> => makeRequest('delete', url);