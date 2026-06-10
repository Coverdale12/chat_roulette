import { LoginForm } from "widgets/forms";
import s from "./auth.module.scss"

export default function AuthPage() {

  return (
    <main className={s.content}>
      <section className={s.section}>
        <LoginForm />
      </section>
    </main>
  )
}
