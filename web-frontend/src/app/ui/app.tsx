import "./app.scss";

// Pages
import MainPage from "pages/main";
import ChatPage from "pages/chat";
import AuthPage from "pages/auth";

// Layout
import Header from "widgets/header"


// React-Router
import { Outlet } from "react-router";
import { Routes, Route } from "react-router";




export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<MainPage />} />
        <Route path="chat" element={<ChatPage />} />

        <Route path="login" element={<AuthPage />} />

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
