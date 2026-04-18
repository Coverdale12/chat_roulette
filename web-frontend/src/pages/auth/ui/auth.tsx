import { LoginForm } from "widgets/forms/login/ui/LoginForm";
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
