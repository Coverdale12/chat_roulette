import { useFormWithQuery, Form } from "features/form";
import Entry from "shared/ui/entry";
import Button from "shared/ui/button";

import { validateLoginForm } from "../lib/validateLoginForm";
import { type LoginFormValues } from "../types/LoginFormValues.types";

import { login } from "shared/api/lib/authApi";

export const LoginForm: React.FC = () => {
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
			login(data.username, data.password)
				.then(data => data)
				.catch(err => err)
		},

    initialValues: {
      username: '',
      password: '',
    },

    validate: validateLoginForm,

    onSuccess: (data) => {
      console.log("Успешный вход!", data);
    },

    onError: (error) => {
      console.error("Ошибка авторизации", error);
    },
	});

	return (
		<Form onSubmit={handleSubmit} isLoading={isSubmitting}>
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
				placeholder="Имя пользователя или адрес эл. почты"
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
			<Button typeButton="submit" 
				disabled={isSubmitting}>
					{isSubmitting ? 'Загрузка...' : 'Войти'}
			</Button>
		</Form>
	);
};
