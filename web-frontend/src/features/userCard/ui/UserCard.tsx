import Title from "shared/ui/title"
import Button from "shared/ui/button"
import Paragrapth from "shared/ui/paragrapth"
import ListMenu from "features/listMenu"


import { profileOrders } from "pages/profile/constants/optionsOrders"

import type { CardProps } from "../types/UserCard.types"

import s from "./UserCard.module.scss"



const Card: React.FC<CardProps> = ({
  username = "Гость",
  altAvatar = "Пользователь",
  hrefAvatar = "/profile.svg",
  role = "Вы не авторизованы!",
  listElementArray = profileOrders,
  isRegister = false,
  isLogin = false,
  isLogout = false
}) => {

  return (
    <article className={s.card}>
      <img className={s.card__avatar}
        src={hrefAvatar} alt={altAvatar} />
      {/* Имя пользователя */}
      <Title title="h1" size={3}>
        {username}
      </Title>
      {/* Роль пользователя */}
      <Paragrapth size={2}>
        {role}
      </Paragrapth>
      <ListMenu items={listElementArray} />
      {isLogin && <Button href="/login" >Войти в аккаунт</Button>}
      {isRegister && <Button href="/register" >Создать аккаунт</Button>}
      {isLogout &&  <Button href="/logout" >Выйти с аккаунта</Button>}
    </article>
  )
}

export default Card;
