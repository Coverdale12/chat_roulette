// import type React from "react"
// import { useState } from "react";
// import { login } from "shared/api/lib/authApi";
import { LoginForm } from "widgets/forms/login/ui/LoginForm";


export default function AuthPage() {
  // const [username, setUsername] = useState("");
  // const [password, setPassword] = useState("");

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();

  //   login(username, password).then(data => {
  //     console.log(data)
  //   }).catch(e => console.error(e))
  // }
  return (
    <>
      <LoginForm />
      {/* <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login_input">
            Логин:
          </label>
          <input
            type="text"
            id="login_input"
            onChange={(e) => setUsername(e.target.value)} />
        </div>

        <div>
          <label htmlFor="password_input">
            Пароль:
          </label>
          <input
            type="password"
            id="password_input"
            onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit">Войти</button>
      </form> */}
    </>
  )
}
