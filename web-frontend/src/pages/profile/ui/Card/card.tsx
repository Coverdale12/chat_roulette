import Title from "shared/ui/title"
import Paragrapth from "shared/ui/paragrapth"
import Button from "shared/ui/button"
import ListMenu from "../../../../features/listMenu/ui/ListMenu"


import s from "./card.module.scss"

import { profileOrders } from "pages/profile/constants/optionsOrders"





const UserCard = () => {
  return (
    <article className={s.card}>
      <img className={s.card__avatar}
        src="/public/profile.svg" alt="Аватар" />
      <Title title="h1" size={3}>Name</Title>
      <Paragrapth size={2}>Пользователь</Paragrapth>
      <ListMenu items={profileOrders} />
      <Button href="/logout" >Выйти с аккаунта</Button>
    </article>
  )
}

export default UserCard;