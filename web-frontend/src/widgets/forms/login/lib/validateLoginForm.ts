import { type LoginFormValues } from "../types/LoginFormValues.types";


export const validateLoginForm = (values: LoginFormValues) => {
	const errors: Partial<Record<keyof LoginFormValues, string>> = {};

	if (!values.username.trim()) {
		errors.username = 'Введите имя пользователя или адрес эл. почты!';
	}

	if (!values.password.trim()) {
		errors.password = 'Введите пароль!';
	}

	return errors;
};