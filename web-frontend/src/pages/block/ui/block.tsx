import { Button, Title } from "shared/ui"
import s from "./block.module.scss"


export default function BlockPage() {
  return (
    <main className="content">
      <section className={s.section}>
        <Title className={s.title}>Ваш аккаунт заблокирован!</Title>
        <Title className={s["title--min"]}>В связи с нарушением правил сервиса 
          ваш профиль находиться в блокировке  :&#40;</Title>
        <Button className={s.button} href="/logout">Выйти из аккаунта</Button>
      </section>
    </main>
  )
}