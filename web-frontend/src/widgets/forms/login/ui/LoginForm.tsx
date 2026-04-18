import { useFormWithQuery, Form } from "features/form";
import { useNavigate } from "react-router";

import { login } from "shared/api/lib/authApi";

import IsAuth from "widgets/is-auth/ui/IsAuth";
import Title from "shared/ui/title";
import Entry from "shared/ui/entry";
import Button from "shared/ui/button";

import { type LoginFormValues } from "../types/LoginFormValues.types";

import s from "./LoginForm.module.scss"







export const LoginForm: React.FC = () => {
	const navigate = useNavigate();

	const {
		values,
		errors,
		touched,
		isSubmitting,
		handleChange,
		handleBlur,
		handleSubmit,
	} = useFormWithQuery<LoginFormValues>({
		mutationFn: async (data: LoginFormValues) => {
			const result =  await login(data.username, data.password)
			return result
		},

		initialValues: {
			username: '',
			password: '',
		},
		validate: (values: LoginFormValues) => {
			const errors: Partial<Record<keyof LoginFormValues, string>> = {};
		
			if (!values.username.trim()) errors.username = 'Введите имя пользователя или адрес эл. почты!';
			if (!values.password.trim()) errors.password = 'Введите пароль!';
		
			return errors;
		},
		onSuccess: () => {
			navigate("/chat")
		},
		onError: (error) => {
			console.error("Ошибка авторизации", error);
		},
	});
	

	return (
		<Form onSubmit={handleSubmit} isLoading={isSubmitting} className={s.form}>
			<Title className={s.form__title}>Авторизация</Title>
			<Entry 
				id="username"
				name="username"
				label="Введите логин:"
				type="text"
				value={values.username}
				error={errors.username}
				touched={touched.username}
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
			<IsAuth />
			
			<Button typeButton="submit"
				disabled={isSubmitting}>
				{isSubmitting ? 'Загрузка...' : 'Войти'}
			</Button>
		</Form>
	);
};
