import { type RegisterFormValues } from "widgets/forms/register/types/Register.types";


export interface PersonalFormValues extends RegisterFormValues {
  first_name?: string;
  last_name?: string;
}

export interface ServerError {
  field?: string;      // Поле, к которому относится ошибка (username, email, password)
  message: string;     
  code?: string;       
}

export interface ServerErrorResponse {
  errors: ServerError[];
  detail?: string;
  message?: string;
}