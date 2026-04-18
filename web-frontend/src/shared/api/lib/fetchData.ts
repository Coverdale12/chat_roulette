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
    const options = { withCredentials: true, headers: { "X-CSRFToken": csrfToken } }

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
      // Network Error
      if (err.message === 'Network Error') {
        throw new ApiError("Ошибка подключения к серверу!", 0, err);
      }
      
      // 403 Forbidden
      if (err.response?.status === 403) {
        throw new ApiError("Доступ к ресурсу запрещен!", 403, err);
      }
      
      // Другие HTTP ошибки
      if (err.response?.status) {
        throw new ApiError(
          err.response?.data?.message || "Ошибка запроса",
          err.response.status,
          err
        );
      }
      
      // Axios ошибки без ответа
      throw new ApiError(`Axios Error: ${err.message}`, undefined, err);
    }
    
    // Неизвестная ошибка
    throw new ApiError(`Неизвестная ошибка: ${err}`, undefined, err);
  }
}

export const getData = async <T>(url: string): Promise<T> => makeRequest('get', url);
export const postData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('post', url, data);
export const putData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('put', url, data);
export const deleteData = async <T>(url: string): Promise<T> => makeRequest('delete', url);