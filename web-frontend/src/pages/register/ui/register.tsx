import type React from "react"
import { useState } from "react";
import { register } from "shared/api/lib/authApi";
import Title from "shared/ui/title";


export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRetry, setPasswordRetry] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Проверка пароля
    if(password !== passwordRetry){
      setError(true)
      return
    }
      

    register(username, email, password).then(data => {
      console.log(data)
    }).catch(e => console.error(e))
  }
  return (
    <form onSubmit={handleSubmit}>
      <Title>Регистрация</Title>
      <div>
        <label htmlFor="login_input">
          Имя пользователя:
        </label>
        <input 
          type="text" 
          id="login_input" 
          onChange={(e) => setUsername(e.target.value)}/>
      </div>
      <div>
        <label htmlFor="email_input">
          Адрес электронной почты:
        </label>
        <input 
          type="email" 
          id="email_input" 
          onChange={(e) => setEmail(e.target.value)}/>
      </div>
      <div>
        <label htmlFor="password_input">
          Введите пароль:
        </label>
        <input 
          type="password" 
          id="password_input" 
          onChange={(e) => setPassword(e.target.value)}/>
      </div>
      <div>
        <label htmlFor="password_input_retry">
          Повторите пароль:
        </label>
        <input 
          type="password" 
          id="password_input_retry" 
          onChange={(e) => setPasswordRetry(e.target.value)}/>
      </div>
      {error && <div color="red">Пароли не совпадают!</div>}
      <button type="submit">Регистрация</button>
    </form>
  )
}
