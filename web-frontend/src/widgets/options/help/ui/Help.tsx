import { Button, Paragrapth, Title } from "shared/ui";
import s from "./Help.module.scss"

const HelpOptions = () => {
  return (
    <>
      <Title align="left" size={2} >Помощь</Title>
      <Paragrapth size={1} className={s.paragrapth}>По всем вопросам писать на почту shishkin.nik.228@gmail.com
        <Button size="size-1" href="email:shishkin.nik.228@gmail.com" target="_self">
          Написать
        </Button>
      </Paragrapth>
    </>
  )
}

export default HelpOptions;