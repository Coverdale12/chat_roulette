import { apiAuthUrl } from "app/constants/apiUrl";
import axios from "axios";


// Функция для получения токена авторизации
export const getCSRFToken = async (): Promise<string> => {
    const response = await axios(`${apiAuthUrl}/csrf-token/`);
    const data = await response.data;
    localStorage.setItem('csrfToken', data.csrfToken);
    return data.csrfToken;
};

// Регистрация
export const register = async (username: string, email: string, password: string) => {
    const csrfToken = localStorage.getItem('csrfToken');
    
    const response = await fetch(`${apiAuthUrl}/register/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken || '',
      },
      body: JSON.stringify({ username, email, password, password2: password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(JSON.stringify(error));
    }
    
    return response.json();
  };
  
  // Логин
  export const login = async (username: string, password: string) => {
    const csrfToken = localStorage.getItem('csrfToken');
    
    const response = await fetch(`${apiAuthUrl}/login/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken || '',
      },
      body: JSON.stringify({ username, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    
    return response.json();
  };