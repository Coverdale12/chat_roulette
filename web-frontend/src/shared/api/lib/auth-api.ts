import { getData, postData } from "./fetch-data";


// Получение токена CSRF
export const getCSRFToken = async () => {
  return await getData("/api/csrf-token");
}

// Регистрация
export const register = async (username: string, email: string, password: string) => {
  return await postData("/api/register/", { username, email, password, password2: password })
};

// Логин
export const login = async (username_or_email: string, password: string) => {
  return await postData("/api/login/", { username_or_email, password })
};

// Выход из аккаунта
export const logout = async () => {
  return await postData("/api/logout/")
};