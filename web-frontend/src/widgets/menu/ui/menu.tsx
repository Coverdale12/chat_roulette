import s from "./menu.module.scss"
import { Button, Title } from "shared/ui"


export default function Menu() {
  return (
    <section className={s.section}>
      <div className={s.section__wrapper + " container"}>
        <Title className={s.section__title}>Добро пожаловать в Чат рулетку!</Title>
        <Button href="chat" size="size-3">
          Войти в Чат
        </Button>
      </div>
    </section>
  )
}