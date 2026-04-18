import { useQuery } from "@tanstack/react-query";
import { getData, ApiError } from "shared/api/lib/fetchData";
import { Link } from "react-router";
import ErrorComponent from "shared/ui/error";
import type { User } from "entities/user/user.type";
import s from "./IsAuth.module.scss"


const getUserData = async () => {
  return await getData<User>("/api/user");
};


const RegisterLink = () => {
  return <Link to={"/register"}>Нет аккаунта? Зарегистрируйтесь</Link>
}

const IsAuth = () => {
  const { data, isError, error } = useQuery({
    queryKey: ["user"],
    queryFn: getUserData,
    retry: (failureCount, error) => {
      // Не retry при 403 ошибке
      if (error instanceof ApiError && error.statusCode === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });



  // Проверяем на 403 ошибку
  const isForbidden = error instanceof ApiError && error.statusCode === 403;

  if (isError && isForbidden) return <RegisterLink />

  if (isError) return <ErrorComponent error={error} />

  return (
    <>
      {data ? (
        <div className={s["is-auth"]}>
          Вы уже авторизированы как {data?.username}.
          <Link to={"/logout"}> Выйти с аккаунта?</Link>
        </div>
      ) : <RegisterLink />}
    </>
  );
};

export default IsAuth;