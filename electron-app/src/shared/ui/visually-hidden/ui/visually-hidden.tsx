import s from "./visually-hidden.module.scss"

type VHProps = {
  children: any;
  HTMLElement?: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span" | "div"
}

const VisuallyHidden = ({ children, HTMLElement = "span"}: VHProps) => {
  return (
    <HTMLElement className={s.text}>
      {children}
    </HTMLElement>
  )
}

export default VisuallyHidden