import { useFormWithQuery, Form } from "features/form";

import { Entry, Button, SuccessComponent } from "shared/ui"

import type { PersonalFormValues } from "../types/Personal.types";

import s from "./PersonalForm.module.scss"

import { validate } from "../lib/validate";
import { handleServerErrors } from "features/form";
import { getData, putData } from "shared/api";
import CountrySelector from "features/countrySelector";


const PersonalForm: React.FC = () => {
  const {
    isSuccess,
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldError
  } = useFormWithQuery<PersonalFormValues>({
    queryKey: ["user"],
    queryFn: async () => getData("/api/user"),
    transformData: (serverData: PersonalFormValues) => {
      return serverData
    },
    initialValues: {
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      birth_date: "",
      gender: "N",
      phone_number: "",
      country: ""
    },
    mutationFn: async (data: PersonalFormValues) => {
      console.log(data)
      return await putData("/api/user/", data)
    },
    validate: validate,
    onError: (error) => {
      handleServerErrors<PersonalFormValues>(
        error,
        setFieldError
      )
    },
  });


  return (
    <Form onSubmit={handleSubmit} isLoading={isSubmitting} className={s.form}>
      <Entry
        id="username"
        name="username"
        label="Имя пользователя:"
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
        label="Адрес эл. почты:"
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
        id="first_name"
        name="first_name"
        label="Ваше имя:"
        type="text"
        value={values.first_name ? values.first_name : ""}
        error={errors.first_name}
        touched={touched.first_name}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Иван"
        required
        autoComplete="current-password"
      />
      <Entry
        id="last_name"
        name="last_name"
        label="Ваша фамилия:"
        type="text"
        value={values.last_name ? values.last_name : ""}
        error={errors.last_name}
        touched={touched.last_name}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Иванов"
        required
        autoComplete="current-password"
      />
      <Entry
        id="gender"
        name="gender"
        label="Ваш пол:"
        type="radio"
        options={[
          { value: 'M', label: 'Мужской' },
          { value: 'F', label: 'Женский' },
          { value: 'O', label: 'Другой' },
          { value: 'N', label: 'Не указан' }
        ]}
        value={values.gender}
        error={errors.gender}
        touched={touched.gender}
        onChange={handleChange}
        onBlur={handleBlur}
        required
      />
      <Entry
        id="phone_number"
        name="phone_number"
        label="Номер телефона:"
        type="number"
        value={values.phone_number ? values.phone_number : ""}
        error={errors.phone_number}
        touched={touched.phone_number}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="+7"
        required
      />
      <Entry
        id="birth_date"
        name="birth_date"
        label="Дата рождения:"
        type="date"
        value={values.birth_date ? values.birth_date : ""}
        error={errors.birth_date}
        touched={touched.birth_date}
        onChange={handleChange}
        onBlur={handleBlur}
        required
      />
      <CountrySelector
        id="country"
        name="country"
        label="Страна:"
        type="select"
        value={values.country ? values.country : ""}
        error={errors.country}
        touched={touched.country}
        onChange={handleChange}
        onBlur={handleBlur}
        required
      />
      <div className={s.form__output}>
        {isSuccess && <SuccessComponent className={s["form__output--element"]}
          message="Данные успешно сохранены!" />}
      </div>

      <Button className={s.form__submit} typeButton="submit"
        disabled={isSubmitting}>
        {isSubmitting ? 'Загрузка...' : 'Изменить'}
      </Button>
    </Form>
  );
};

export default PersonalForm
