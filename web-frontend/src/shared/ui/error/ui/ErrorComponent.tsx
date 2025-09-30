import s from "./ErrorComponent.module.scss"
import useCssClass from "shared/hooks/useCssClass"

type ErrorComponentProps = {
  error: Error;
  className?: string;
}

export default function ErrorComponent({ error, className }: ErrorComponentProps) {

  const errorClasses = useCssClass([
    s.error,
    className && className,
  ]);

  return (
    <div className={errorClasses}>
      {error.message}
    </div>
  )
}