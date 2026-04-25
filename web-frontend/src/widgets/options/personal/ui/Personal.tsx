import { Title } from "shared/ui";
import PersonalForm from "widgets/forms/personal";


const PersonalOptions = () => {
  return (
    <>
      <Title align="left" size={2} >Персональные данные</Title>
      <PersonalForm/>
    </>
  )
}

export default PersonalOptions;