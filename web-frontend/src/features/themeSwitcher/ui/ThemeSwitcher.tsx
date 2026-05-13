import { type ChangeEvent } from "react";
import { themeList } from "../model/theme";
import { useTheme } from "app/providers/theme-provider/theme-context";
import { Entry } from "shared/ui";
import type { HTMLFormElement } from "shared/ui/entry/Entry.types";
import s from "./ThemeSwitcher.module.scss"


const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();

  const handleChange = (e: ChangeEvent<HTMLFormElement>) => {
    const fontId = e.target.value
    setTheme(fontId)
  }

  return (
    <Entry id="theme"
      className={s.switcher}
      name="theme"
      label="Световая тема:"
      type="select"
      onChange={handleChange}
      value={theme}
      options={Array.from(themeList, el => ({ label: el.name, value: el.id }))}
      placeholder="Тема приложения:"
    />
  )
}

export default ThemeSwitcher