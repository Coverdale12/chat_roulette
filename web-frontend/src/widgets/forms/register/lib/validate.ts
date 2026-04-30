import { type RegisterFormValues } from "../types/Register.types";

type ValidationErrors = Partial<Record<keyof RegisterFormValues, string>>;


export const validate = (values: RegisterFormValues) => {
  const errors: ValidationErrors = {};

  // Валидация username
  if (!values.username.trim()) {
    errors.username = 'Введите имя пользователя!';
  } else if (values.username.length < 3) {
    errors.username = 'Имя пользователя должно содержать минимум 3 символа!';
  } else if (values.username.length > 30) {
    errors.username = 'Имя пользователя не должно превышать 30 символов!';
  } else if (!/^[a-zA-Z0-9_]+$/.test(values.username)) {
    errors.username = 'Имя пользователя может содержать только буквы, цифры и нижнее подчеркивание!';
  }

  // Валидация email
  if (!values.email.trim()) {
    errors.email = "Введите адрес эл. почты!";
  } else if (!/^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/.test(values.email)) {
    errors.email = "Введите корректный адрес эл. почты!";
  }

  if(!values.password) {
    errors.password = "Введите пароль!"  
    return errors
  }
  // Валидация password
  if (!values.password.trim()) {
    errors.password = "Введите пароль!";
  } else if (values.password.length < 8) {
    errors.password = "Пароль должен содержать минимум 8 символов!";
  } else if (values.password.length > 50) {
    errors.password = "Пароль не должен превышать 50 символов!";
  } else if (/^\d+$/.test(values.password)) {
    errors.password = "Пароль не может состоять только из цифр!";
  } else if (!/[a-z]/.test(values.password)) {
    errors.password = "Пароль должен содержать хотя бы одну строчную букву!";
  } else if (!/\d/.test(values.password)) {
    errors.password = "Пароль должен содержать хотя бы одну цифру!";
  } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(values.password)) {
    errors.password = "Пароль должен содержать хотя бы один специальный символ!";
  }

  if(!values.retry_password) {
    errors.password = "Повторите пароль!"  
    return errors
  }
  // Валидация retry_password
  if (!values.retry_password.trim()) {
    errors.retry_password = "Повторите пароль!";
  } else if (values.password !== values.retry_password) {
    errors.retry_password = "Пароли не совпадают!";
  }

  return errors;
}
