import "./app.scss";

// Pages
import MainPage from "pages/main";
import ChatPage from "pages/chat";
import AuthPage from "pages/auth";
import RegisterPage from "pages/register";
import LogoutPage from "pages/logout";
import NotFoundPage from "pages/404";
import ProfilePage from "pages/profile";

import {PersonalOptions, NotFoundOption, CustomOptions, HelpOptions} from "widgets/options";



// Layout
import Header from "widgets/header"


// React-Router
import { Navigate, Outlet } from "react-router";
import { Routes, Route } from "react-router";


// Авторизация токена
import { useAuthInit } from "shared/api/hooks/useAuthInit";





export default function App() {
  useAuthInit();
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<MainPage />} />


        {/* 404 */}
        <Route path="404" element={<NotFoundPage />} />

        {/* Профиль */}
        <Route path="profile" element={<ProfilePage />} >
          <Route index element={<></>}/>
          <Route path="personal" element={<PersonalOptions/>} />
          <Route path="custom" element={<CustomOptions/>} />
          <Route path="help" element={<HelpOptions/>} />
          <Route path=":value?" element={<NotFoundOption />} />
        </Route>


        {/* Чат рулетка */}
        <Route path="chat" element={<ChatPage />} />

        {/* Авторизация, Регистрация, Выход */}
        <Route path="login" element={<AuthPage />} />
        <Route path="logout" element={<LogoutPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* При несуществующих роутах перенаправлять на 404 */}
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  )
}

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}
