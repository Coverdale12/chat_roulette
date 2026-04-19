import { useFormWithQuery, Form } from "features/form";
import { useNavigate } from "react-router";

import { register } from "shared/api/lib/authApi";

import IsAuth from "widgets/is-auth/ui/IsAuth";
import Title from "shared/ui/title";
import Entry from "shared/ui/entry";
import Button from "shared/ui/button";

import type { RegisterFormValues } from "../types/Register.types";

import s from "./RegisterForm.module.scss"
import { validate, handleServerErrors } from "../lib/validate";








export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldError
  } = useFormWithQuery<RegisterFormValues>({
    mutationFn: async (data: RegisterFormValues) => {
      return await register(data.username, data.email, data.password);
    },

    initialValues: {
      username: '',
      email: '',
      password: '',
      retry_password: ''
    },
    validate: validate,
    onSuccess: () => {
      navigate("/chat")
    },
    onError: (error) => {
      
      handleServerErrors<RegisterFormValues>(
        error,
        setFieldError
      )
    },
  });


  return (
    <Form onSubmit={handleSubmit} isLoading={isSubmitting} className={s.form}>
      <Title className={s.form__title}>Регистрация</Title>
      <Entry
        id="username"
        name="username"
        label="Введите имя пользователя:"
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
        id="email"
        name="email"
        label="Введите адрес эл. почты:"
        type="email"
        value={values.email}
        error={errors.email}
        touched={touched.email}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="example@mail.ru"
        required
        autoComplete="current-password"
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

      <Entry
        id="retry_password"
        name="retry_password"
        label="Повторите пароль:"
        type="password"
        value={values.retry_password}
        error={errors.retry_password}
        touched={touched.retry_password}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Введите пароль"
        required
        autoComplete="current-password"
      />



      <IsAuth type="login" />

      <Button typeButton="submit"
        disabled={isSubmitting}>
        {isSubmitting ? 'Загрузка...' : 'Регистрация'}
      </Button>
    </Form>
  );
};
