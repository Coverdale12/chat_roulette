import { useQuery } from "@tanstack/react-query";
import { getData, ApiError } from "shared/api/lib/fetchData";
import { Link } from "react-router";
import ErrorComponent from "shared/ui/error";
import type { User } from "entities/user/types/user.type";
import s from "./IsAuth.module.scss"


type IsAuthProps = {
  type?: "register" | "login"
}

const getUserData = async () => {
  return await getData<User>("/api/user");
};


const HelpLink = ({ type }: IsAuthProps) => {
  return (
    <>
      {type === "register" ? 
        <Link to={"/register"}>Нет аккаунта? Зарегистрируйтесь</Link> :
        <Link to={"/login"}>У меня уже есть аккаунт!</Link> }
    </>
  )
}

const IsAuth: React.FC<IsAuthProps> = ({
  type = "register"
}) => {
  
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

  if (isError && isForbidden) return <HelpLink type={type} />

  if (isError) return <ErrorComponent error={error} />

  return (
    <>
      {data ? (
        <div className={s["is-auth"]}>
          Вы уже авторизированы как {data?.username}.
          <Link to={"/logout"}> Выйти с аккаунта?</Link>
        </div>
      ) :  <HelpLink type={type} />}
    </>
  );
};

export default IsAuth;