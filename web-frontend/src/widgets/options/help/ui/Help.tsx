import { Paragrapth, Title } from "shared/ui";
import s from "./help.module.scss"

const HelpOptions = () => {
  return (
    <>
      <Title align="left" size={2} >Помощь</Title>
      <Paragrapth size={1} className={s.paragrapth}>По всем вопросам писать на почту shishkin.nik.228@gmail.com
      </Paragrapth>
    </>
  )
}

export default HelpOptions;