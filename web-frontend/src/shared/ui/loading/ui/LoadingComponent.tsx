import s from "./LoadingComponent.module.scss"
import useCssClass from "shared/hooks/useCssClass"


type LoadingComponentProps = {
  text?: string;
  className?: string;
}

export default function LoadingComponent({text, className}: LoadingComponentProps){
  const cssClasses = useCssClass([
    s.loading,
    className && className
  ])
  
  return(
    <div className={cssClasses}>
      {text && "Загрузка"}
    </div>
  )
}