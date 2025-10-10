import s from "./button.module.scss"
import {Link} from "react-router"
import type { ButtonProps } from "../types/buttonProps";
import useCssClass from "shared/hooks/useCssClass";

function Button({
  size = "size-2",
  textTransform,
  styleButton,
  typeButton = "button",
  href,
  width,
  target,
  children = "Click",
  disabled = false,
  className,
  onClick}: ButtonProps
) {
  const buttonClasses = useCssClass([
    s.button,
    width && s["button--full"],
    textTransform && s[`button--${textTransform}`],
    styleButton && s[`button--${styleButton}`],
    s[`button--${size}`],
    className && className,
  ])

  // Ссылка на внешние ресурсы
  if (href && target) return (
    <a href={href}
      className={buttonClasses}
      target={target}>
      {children}
    </a>
  )

  // Внутристраничная ссылка
  if (href) return (
    <Link to={href}
      className={buttonClasses}>
      {children}
    </Link>
  )

  // Дефолтная кнопка
  return (
    <button onClick={onClick} disabled={disabled}
      className={buttonClasses}
      type={typeButton}>
      {children}
    </button>
  )
}


export default Button
