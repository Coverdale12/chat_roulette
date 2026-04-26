import type { PersonalFormValues } from "../types/Personal.types";
import { handleServerErrors  } from "features/form";


type ValidationErrors = Partial<Record<keyof PersonalFormValues, string>>;


export const validate = (values: PersonalFormValues) => {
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


  return errors;
}


