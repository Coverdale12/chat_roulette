import { Title, Button, Paragrapth } from "shared/ui"
import ListMenu from "features/list-menu"

import { profileOrders } from "pages/profile"

import type { CardProps } from "../types/user-card.types"

import s from "./user-card.module.scss"


import avatarMale from "./assets/man-1-avatar.webp"
import avatarFemale from "./assets/woman-2-avatar.jpg"
import avatarAdmin from "./assets/admin.png"
import avatarOther from "./assets/other.png"
import avatarGuest from "./assets/guest.png"





const Card: React.FC<CardProps> = ({
  username = "Гость",
  altAvatar = "Пользователь",
  gender = "N",
  role = "Вы не авторизованы!",
  listElementArray = profileOrders,
  isRegister = false,
  isLogin = false,
  isLogout = false
}) => {



  const Avatar = () => {
    if (username === "admin") return (
      <img className={s.card__avatar}
        src={avatarAdmin} alt={altAvatar} />
    )

    if (gender === "N") return (
      <img className={s.card__avatar}
        src={avatarGuest} alt={altAvatar} />
    )

    if (gender === "O") return (
      <img className={s.card__avatar}
        src={avatarOther} alt={altAvatar} />
    )


    if (gender === "M") return (
      <img className={s.card__avatar}
        src={avatarMale} alt={altAvatar} />
    )

    if (gender === "F") return (
      <img className={s.card__avatar}
        src={avatarFemale} alt={altAvatar} />
    )
  }

  return (
    <article className={s.card}>
      <Avatar />
      <Title title="h1" size={3} className={s.card__title}>
        {username}
      </Title>
      {/* Роль пользователя */}
      <Paragrapth size={2} className={s.card__role}>
        {username == "admin" ? "Администратор" : role}
      </Paragrapth>
      <ListMenu items={listElementArray} />
      {isLogin && <Button href="/login" className={s.card__button} >Войти в аккаунт</Button>}
      {isRegister && <Button href="/register" >Создать аккаунт</Button>}
      {isLogout && <Button href="/logout" >Выйти с аккаунта</Button>}
    </article>
  )
}

export default Card;
