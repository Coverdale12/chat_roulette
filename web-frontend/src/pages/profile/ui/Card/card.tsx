import Card from "features/userCard"


import { profileOrders } from "pages/profile/constants/optionsOrders"

import { ApiError, getData } from "shared/api/lib/fetchData"
import { useQuery } from "@tanstack/react-query"

import type { User } from "entities/user"
import ErrorComponent from "shared/ui/error"
import LoadingComponent from "shared/ui/loading"






const UserCard = () => {
  const { data, isError, error, isLoading } = useQuery<User, ApiError>({
    queryKey: ["user"],
    queryFn: () => getData<User>("/api/user"),
  })

  // Ошибка при отсутствии авторизации
  if (error?.statusCode === 403) return (
    <Card hrefAvatar="/profile.svg"
      altAvatar={data?.username}
      username={data?.username}
      listElementArray={profileOrders.filter(el => {
        if (el.url !== "personal") return el
      })}
      isLogin={true}
      isRegister={true} />
  )

  // Любые другие ошибки
  if (isError) return (
    <Card hrefAvatar="/profile.svg"
      altAvatar={"Ошибка!"}
      username={`Ошибка! Статус: ${error.statusCode}`}
      listElementArray={[]}
      role={<ErrorComponent HTMLElement="span" error={error}/>}
      isLogin={true}
      isRegister={true} />
  )

  // Загрузка
  if (isLoading) return (
    <Card hrefAvatar="/profile.svg"
      altAvatar="Загрузка изображения"
      role={<LoadingComponent HTMLElement="span" text="Загрузка" />}
      username={<LoadingComponent HTMLElement="span" text="Загрузка" />} />
  )

  // Успешная загрузка
  return ( 
    <Card hrefAvatar="/profile.svg"
      altAvatar={data?.username}
      role={"Пользователь"}
      username={data?.username}
      isLogout={true} />
  )
}

export default UserCard;