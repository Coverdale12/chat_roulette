import { type RegisterFormValues } from "widgets/forms/register/types/register.types";


export interface PersonalFormValues extends RegisterFormValues {
  first_name?: string;
  last_name?: string;
  gender?: "M" | "F" | "O" | "N";
  country?: string;
  phone_number?: string;
  birth_date?: string;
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

export type ValidationErrors = Partial<Record<keyof PersonalFormValues, string>>