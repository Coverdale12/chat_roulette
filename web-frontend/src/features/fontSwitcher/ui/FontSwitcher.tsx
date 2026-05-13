import { type ChangeEvent } from "react";
import { fontsList } from "../model/fonts";
import { useFont } from "app/providers/font-provider/FontContext";
import { Entry } from "shared/ui";
import type { HTMLFormElement } from "shared/ui/entry/Entry.types";
import s from "./FontSwitcher.module.scss"


const FontSwitcher = () => {
  const { font, setFont } = useFont();

  const handleChange = (e: ChangeEvent<HTMLFormElement>) => {
    const fontId = e.target.value
    setFont(fontId)
  }

  return (
    <Entry id="fonts"
      className={s.switcher}
      name="fonts"
      label="Шрифты:"
      type="select"
      onChange={handleChange}
      value={font}
      options={Array.from(fontsList, el => ({ label: el.name, value: el.id }))}
      placeholder="Выберите шрифт"
    />
  )
}

export default FontSwitcher