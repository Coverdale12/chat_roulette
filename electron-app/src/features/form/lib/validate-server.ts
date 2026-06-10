import { ApiError } from "shared/api";


export const handleServerErrors = <T>(
  error: ApiError,
  setFieldError: (field: keyof T, error: string) => void,
  setFormError?: (error: string) => void
) => {

  type ValidationErrors = Partial<Record<keyof T, string>>;

  // Если ошибка от axios
  const errorsData = error.originalError as ValidationErrors | string[] | string;


  // Формат: массив ошибок
  if (Array.isArray(errorsData)) {
    if (setFormError) {
      setFormError(errorsData[0] || "Ошибка валидации");
    }
    return;
  }

  // Формат: строка с ошибкой
  if (typeof errorsData === 'string') {
    if (setFormError) {
      setFormError(errorsData);
    }
    return;
  }

  // Формат 2: { username: ["already exists"], email: ["invalid"] }
  if (typeof errorsData === 'object' && errorsData !== null && !Array.isArray(errorsData)) {
    let hasFieldErrors = false;

    Object.entries(errorsData).forEach(([field, errorValue]) => {

      if (!errorValue) return;

      hasFieldErrors = true;

      // Преобразуем errorValue в строку
      let errorMessage: string;

      
      if (Array.isArray(errorValue)) {
        errorMessage = errorValue.join(""); // Берем первый элемент массива
      } else if (typeof errorValue === 'string') {
        errorMessage = errorValue;
      } else {
        errorMessage = String(errorValue);
      }

      if (field === "error" && setFormError) {
        setFormError(errorMessage)
        return
      }


      // Устанавливаем ошибку для поля
      setFieldError(field as keyof T, errorMessage);
    });

    if (hasFieldErrors) return;
  }

  // Общая ошибка
  if (setFormError) {
    setFormError(error.message || "Произошла ошибка!");
  }
};