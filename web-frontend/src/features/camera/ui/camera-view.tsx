import { useCamera } from '../model/use-camera';
import Button from 'shared/ui/button';
import s from "./camera-view.module.scss"


interface CameraViewProps {
  onCapture?: (photo: string) => void;
}

const CameraView = ({ }: CameraViewProps) => {
  const {
    stream,
    error,
    videoRef,
    startCamera,
    stopCamera,
    isVideo
  } = useCamera();


  return (
    <div className={s.camera}>
      <div className={s.camera__container}>
        <video
          ref={videoRef}
          autoPlay
          muted
          className={isVideo ? s.camera__video : s["camera__video--stop"]}
        />
        {!isVideo && <div className={s.camera__stop}>
          Вы отключили видео
        </div> }
        {error && <div className="error">Не удалось получить доступ к камере или камера недоступна!</div>}
      </div>
      <div className={s.camera__container}>
        <video
          autoPlay
          muted
          className={s["camera__video--stop"]}
        />
        {<div className={s.camera__stop}>
          Собеседник отключил камеру
        </div> }
      </div>

      <div className={s.camera__controls}>
        <Button onClick={startCamera} disabled={stream?.active}>
          Включить камеру
        </Button>
        <Button onClick={stopCamera} disabled={stream === null}>
          Выключить камеру
        </Button>
      </div>
    </div >
  );
};

export default CameraView