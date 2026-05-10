
import { Outlet } from "react-router"
import UserCard from "widgets/userCard"


import s from "./profile.module.scss"


export default function ProfilePage() {


  return (
    <main className={s.content + " container"}>
      <section className={s.section}>
        <UserCard />

        <div className={s.section__option}>
          <Outlet />
        </div>
      </section>
    </main>
  )
}
