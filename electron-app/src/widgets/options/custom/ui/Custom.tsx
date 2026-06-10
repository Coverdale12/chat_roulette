import { Title } from "shared/ui";
import FontSwitcher from "features/font-switcher";
import ThemeSwitcher from "features/theme-switcher";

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