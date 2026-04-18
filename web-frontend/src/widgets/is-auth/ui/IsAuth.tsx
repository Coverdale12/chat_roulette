import { useQuery } from "@tanstack/react-query";
import { getData } from "shared/api/lib/fetchData";

import { Link } from "react-router";
import ErrorComponent from "shared/ui/error";

import type { User } from "entities/user/user.type";
import s from "./IsAuth.module.scss"


const getUserData = async () => getData<User>("/api/user");

const IsAuth = () => {
  const {data, isError, error} = useQuery({
    queryKey: ["user"],
    queryFn: getUserData
  })

  if(isError) return <ErrorComponent error={error} /> 

  return(
    <div className={s["is-auth"]}>
      Вы уже авторизированны как {data?.username}. <Link to={"/logout"}>Выйти с аккаунта?</Link> 
      
    </div>
  )
}

export default IsAuth;