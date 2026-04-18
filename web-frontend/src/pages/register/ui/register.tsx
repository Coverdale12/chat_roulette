import { RegisterForm } from "widgets/forms/register/ui/RegisterForm"
import s from "./register.module.scss"


export default function RegisterPage() {
  return (
    <main className={s.content}>
      <section className={s.section}>
        <RegisterForm />
      </section>
    </main>
  )
}
