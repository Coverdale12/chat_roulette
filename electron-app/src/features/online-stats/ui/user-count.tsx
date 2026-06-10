import React from "react";
import s from "./online-stats.module.scss"
import { Title } from "shared/ui"
import { useQuery } from "@tanstack/react-query";
import { getData } from "shared/api";
import type { User } from "entities/user";

const getUsers = async () => {
  return await getData<User[]>("/api/admin/users")
}


export const UserCount = React.memo(() => {
  const { data, error } = useQuery({
    queryKey: ["admin/users"],
    queryFn: getUsers,
  });

  // При ошибке ничего не выводить
  if (error || !data) return (<></>);

  const blockUsers = data.filter(user => user.profile.is_blocked).length

  return (
    <div className={s.stats__grid}>
      {/* Международная рулетка */}
      <div className={s.stats__card}>
        <Title size={1} title='h3'>Количество зарегистрированных пользователей:</Title>

        <Title size={4} title="h4">
          {data.length}
        </Title>
      </div>

      {/* Национальная рулетка */}
      <div className={s.stats__card}>
        <Title size={1} title='h3'>Количество заблокированных пользователей:</Title>

        <Title size={4} title="h4">{blockUsers}</Title>
      </div>
    </div>
  )
});