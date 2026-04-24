import s from "./ErrorComponent.module.scss"
import useCssClass from "shared/hooks/useCssClass"

type ErrorComponentProps = {
  error: Error;
  className?: string;
  HTMLElement?: "div" | "p" | "span";
}

export default function ErrorComponent({ error, className, HTMLElement = "div" }: ErrorComponentProps) {

  const errorClasses = useCssClass([
    s.error,
    className && className,
  ]);

  return (
    <HTMLElement className={errorClasses}>
      {error.message}
    </HTMLElement>
  )
}