import "./app.scss";

// Pages
import MainPage from "pages/main";
import ChatPage from "pages/chat";
import AuthPage from "pages/auth";
import RegisterPage from "pages/register";

// Layout
import Header from "widgets/header"


// React-Router
import { Outlet } from "react-router";
import { Routes, Route } from "react-router";


// Авторизация токена
import { useAuthInit } from "shared/api/hooks/useAuthInit";



export default function App() {
  useAuthInit();
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<MainPage />} />
        <Route path="chat" element={<ChatPage />} />

        <Route path="login" element={<AuthPage />} />
        <Route path="register" element={<RegisterPage/>} />
      </Route>
    </Routes>
  )
}

function Layout() {
  return (
    <>
      <Header />
      <main className="content">
        <Outlet />
      </main>
    </>
  )
}
