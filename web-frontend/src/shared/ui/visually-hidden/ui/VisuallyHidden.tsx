import s from "./VisuallyHidden.module.scss"

type VHProps = {
  children: any;
}

const VisuallyHidden = ({children}: VHProps) => {
  return(
    <span className={s.text}>
      {children}
    </span>
  )
} 

export default VisuallyHidden