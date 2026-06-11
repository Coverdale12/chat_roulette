import Profile from "widgets/profile-icon"
import s from "./Header.module.scss"
import Logo from "widgets/logo"

export default function Header(){
  return(
    <header className={s.header}>
      <div className={s.header__wrapper}>
        <Logo/>
        <Profile />
      </div>
    </header>
  )
}
