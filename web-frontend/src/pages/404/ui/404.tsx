import Title from "shared/ui/title"
import Button from "shared/ui/button"
import s from "./404.module.scss"


export default function NotFoundPage() {
  return (
    <main className="content">
      <section className={s.section}>
        <Title className={s.title}>404</Title>
        <Title className={s["title--min"]}>Ресурс не найден :&#40;</Title>
        <Button className={s.button} href="/">На главную</Button>
      </section>
    </main>
  )
}