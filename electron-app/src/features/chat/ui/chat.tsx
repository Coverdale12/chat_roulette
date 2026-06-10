import s from "./chat.module.scss"
import CameraView from "features/camera"

export default function Chat() {
  return (
    <section className={s.section}>
      <div className={s.section__wrapper}>
        <CameraView />
      </div>
    </section>
  )
}