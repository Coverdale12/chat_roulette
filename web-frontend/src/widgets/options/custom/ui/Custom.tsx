import { Title } from "shared/ui";
import FontSwitcher from "features/fontSwitcher";
import ThemeSwitcher from "features/themeSwitcher";

const CustomOptions = () => {
  return (
    <>
      <Title align="left" size={2}>Внешний вид</Title>
      <FontSwitcher/>
      <ThemeSwitcher/>
    </>
  )
}

export default CustomOptions;