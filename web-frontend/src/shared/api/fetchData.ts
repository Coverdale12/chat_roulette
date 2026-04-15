import axios from "axios";
import { apiAuthUrl } from "app/constants/apiUrl";


// Общая функция для обработки запросов
const makeRequest = async <T>(
  method: 'get' | 'post' | 'put' | 'delete',
  url: string,
  data?: any
): Promise<T> => {
  try {
    let response;

    // Получение токена из LocalStorage
    const csrfToken = localStorage.getItem('csrfToken');
    // Создание конфига для отправки
    const options = {withCredentials: true ,headers: {"X-CSRFToken": csrfToken}}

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
      if (err.message === 'Network Error') {
        throw new Error("Ошибка подключения к серверу!");
      }
    }
    throw new Error(`Error! ${err}`);
  }
}

// Функции-обертки
export const getData = async <T>(url: string): Promise<T> => makeRequest('get', url);
export const postData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('post', url, data);
export const putData = async <T, D = any>(url: string, data?: D): Promise<T> => makeRequest('put', url, data);
export const deleteData = async <T>(url: string): Promise<T> => makeRequest('delete', url);