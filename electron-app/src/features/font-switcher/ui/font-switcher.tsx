import { type ChangeEvent } from "react";
import { useFont } from "app/providers";

import { fontsList } from "../model/fonts";
import { type HTMLFormElement, Entry } from "shared/ui";
import s from "./font-switcher.module.scss"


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