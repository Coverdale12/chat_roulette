import s from "./SuccessComponent.module.scss"
import useCssClass from "shared/hooks/useCssClass"

type SuccessComponentProps = {
  message: string;
  className?: string;
  HTMLElement?: "div" | "p" | "span" | "output";
}

export default function SuccessComponent({ message, className, HTMLElement = "output" }: SuccessComponentProps) {

  const successClasses = useCssClass([
    s.success,
    className && className,
  ]);

  return (
    <HTMLElement className={successClasses}>
      {message}
    </HTMLElement>
  )
}