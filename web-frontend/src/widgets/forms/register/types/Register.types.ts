export interface RegisterFormValues {
  email: string;
  username: string;
  password?: string;
  retry_password?: string;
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

export type ValidationErrors = Partial<Record<keyof RegisterFormValues, string>>