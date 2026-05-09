import s from "./LoadingComponent.module.scss"
import useCssClass from "shared/hooks/useCssClass"



type LoadingComponentProps = {
  text?: string;
  className?: string;
  HTMLElement?: "div" | "p" | "span";
}

export default function LoadingComponent({ text, className, HTMLElement = "div" }: LoadingComponentProps) {
  const cssClasses = useCssClass([
    s.loading,
    className && className
  ])

  return (
    <HTMLElement className={cssClasses}>
      {text ? text :  "Загрузка"}
    </HTMLElement>
  )
}