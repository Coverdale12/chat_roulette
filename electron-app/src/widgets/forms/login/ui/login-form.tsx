import { useState } from "react";
import { useNavigate } from "react-router";

import Form, { useFormWithQuery, handleServerErrors } from "features/form";
import { Title, Entry, Button } from "shared/ui"
import { login, getCSRFToken } from "shared/api";
import { IsAuth } from "widgets/is-auth";

import { type LoginFormValues } from "../types/login-form.types";
import s from "./login-form.module.scss"


export const LoginForm: React.FC = () => {
	const navigate = useNavigate();
	const [formError, setFormError] = useState<string>();

	const {
		values,
		errors,
		touched,
		isSubmitting,
		handleChange,
		handleBlur,
		handleSubmit,
		setFieldError
	} = useFormWithQuery<LoginFormValues>({
		mutationFn: async (data: LoginFormValues) => {
			return await login(data.username_or_email, data.password);
		},

		initialValues: {
			username_or_email: '',
			password: '',
		},
		validate: (values: LoginFormValues) => {
			const errors: Partial<Record<keyof LoginFormValues, string>> = {};

			if (!values.username_or_email.trim()) errors.username_or_email = 'Введите имя пользователя или адрес эл. почты!';
			if (!values.password.trim()) errors.password = 'Введите пароль!';

			return errors;
		},
		onSuccess: async () => {
			navigate("/chat")
			await getCSRFToken()
		},
		onError: (error) => {
			handleServerErrors<LoginFormValues>(
				error,
				setFieldError,
				setFormError
			)
		},
	});

	console.log(formError)
	return (
		<Form onSubmit={handleSubmit} isLoading={isSubmitting} className={s.form}>
			<Title className={s.form__title}>Авторизация</Title>
			<Entry
				id="username_or_email"
				name="username_or_email"
				label="Введите логин:"
				type="text"
				value={values.username_or_email}
				error={!formError ? errors.username_or_email : formError}
				touched={touched.username_or_email}
				onChange={handleChange}
				onBlur={handleBlur}
				placeholder="Имя пользователя"
				required
				autoComplete="username"
			/>
			<Entry
				id="password"
				name="password"
				label="Введите пароль:"
				type="password"
				value={values.password}
				error={errors.password}
				touched={touched.password}
				onChange={handleChange}
				onBlur={handleBlur}
				placeholder="Введите пароль"
				required
				autoComplete="current-password"
			/>
			<IsAuth type="register" />

			<Button typeButton="submit"
				disabled={isSubmitting}>
				{isSubmitting ? 'Загрузка...' : 'Войти'}
			</Button>
		</Form>
	);
};
