import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { logout } from "shared/api"
import { Button } from "shared/ui"

import s from "./logout.module.scss"


export default function LogoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.invalidateQueries({queryKey: ["user"]})
      navigate("/login")
    }
  })

  

  return (
    <main className={s.content}>
      <section className={s.section}>
        Вы действительно хотите выйти с аккаунта?

        <Button onClick={mutation.mutate}>Выйти</Button>


      </section>
    </main>
  )
}
