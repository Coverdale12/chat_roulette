import "./app.scss";

// Pages
import * as Pages from "pages"

// Widgets
import { PersonalOptions, NotFoundOption, CustomOptions, HelpOptions } from "widgets/options";


// Layout
import Header from "widgets/header"


// React-Router
import { Navigate, Outlet } from "react-router";
import { Routes, Route } from "react-router";


// Авторизация токена
import { useAuthInit } from "shared/api/hooks/useAuthInit";
import { StatsPage } from "pages";






export default function App() {
  const {
    MainPage,
    NotFoundPage,
    ProfilePage,
    ChatPage,
    AuthPage,
    LogoutPage,
    RegisterPage,
    BlockPage
  } = Pages

  useAuthInit();
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<MainPage />} />

        <Route path="block" element={<BlockPage />} />
        {/* 404 */}
        <Route path="404" element={<NotFoundPage />} />

        {/* Профиль */}
        <Route path="profile" element={<ProfilePage />} >
          <Route index element={<></>} />
          <Route path="personal" element={<PersonalOptions />} />
          <Route path="custom" element={<CustomOptions />} />
          <Route path="help" element={<HelpOptions />} />
          <Route path=":value?" element={<NotFoundOption />} />
        </Route>



        {/* Статистика */}
        <Route path="stats" element={<StatsPage />} />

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
