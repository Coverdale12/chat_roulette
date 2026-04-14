import useCssClass from "shared/hooks/useCssClass";
import {type TitleProps} from "../types/titleProps";
import s from "./title.module.scss"
import type HeadingTagType from "shared/types/headingTagType";


export default function Title({
  align = "center",
  title = "h1",
  children = "",
  weight = "700",
  textCase = "lower",
  size = 4,
  className}: TitleProps) {
  
  const HeadingTagTitle = title as HeadingTagType; // переводим строку в HTML элемент
  const titleClasses = useCssClass([
    s.title,
    s[`title--${align}`],
    s[`title--${size}`],
    s[`title--${textCase}`],
    s[`title--${weight}`],
    className && className,
  ]);


  return (
    <HeadingTagTitle className={titleClasses} >
      {children}
    </HeadingTagTitle>
  )

}
