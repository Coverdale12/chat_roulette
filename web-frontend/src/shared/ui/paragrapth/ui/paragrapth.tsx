import useCssClass from "shared/hooks/useCssClass";
import {type ParagrapthProps} from "../types/paragrapthProps";
import s from "./paragrapth.module.scss"
import type HeadingTagType from "shared/types/headingTagType";


export default function Paragrapth({
  align = "center",
  paragrapth = "p",
  children = "",
  weight = "700",
  color = "dark",
  textCase = "lower",
  size = 2,
  className}: ParagrapthProps) {
  
  const HeadingTagTitle = paragrapth as HeadingTagType; // переводим строку в HTML элемент
  const titleClasses = useCssClass([
    s.title,
    s[`paragrapth--${color}`],
    s[`paragrapth--${align}`],
    s[`paragrapth--${size}`],
    s[`paragrapth--${textCase}`],
    s[`paragrapth--${weight}`],
    className && className,
  ]);


  return (
    <HeadingTagTitle className={titleClasses} >
      {children}
    </HeadingTagTitle>
  )

}
