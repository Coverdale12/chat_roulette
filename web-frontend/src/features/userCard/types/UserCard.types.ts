import type { ListElement } from "features/listMenu";
import type { JSX } from "react";

export interface CardProps  {
  username?: string | JSX.Element;
  hrefAvatar?: string;
  altAvatar?: string;
  role?: "Админ" | "Менеджер" | "Пользователь" | "Вы не авторизованы!" | JSX.Element;
  listElementArray?: ListElement[];
  isRegister?: boolean;
  isLogin?: boolean;
  isLogout?: boolean;
}