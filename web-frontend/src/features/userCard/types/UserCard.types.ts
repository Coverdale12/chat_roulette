import type { ListElement } from "features/listMenu";
import LoadingComponent from "shared/ui/loading";
import ErrorComponent from "shared/ui/error";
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