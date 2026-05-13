import type { ListElement } from "features/list-menu";
import type { JSX } from "react";

export interface CardProps  {
  username?: string | JSX.Element;
  altAvatar?: string;
  role?: "Админ" | "Менеджер" | "Пользователь" | "Вы не авторизованы!" | JSX.Element;
  listElementArray?: ListElement[];
  isRegister?: boolean;
  isLogin?: boolean;
  isLogout?: boolean;
  gender?: string;
}