import { postData } from "./fetchData";


// Регистрация
export const register = async (username: string, email: string, password: string) => {
  return await postData("/api/register/", {username, email, password, password2: password })
};

// Логин
export const login = async (username: string, password: string) => {
  return await postData("/api/login/", { username, password })
};

// Выход из аккаунта
export const logout = async () => {
  return await postData("/api/logout/")
};