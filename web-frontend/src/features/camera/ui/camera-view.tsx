// React hooks
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
// Custom hooks
import { useWebRTC, useSocket } from 'shared/hooks';
import { useCamera } from '../hooks/useCamera';
import { useChatData } from 'app/providers';
// UI
import { Button, Entry, type HTMLFormElement } from 'shared/ui';
import ChatOverlay from 'features/text-chat';
import ReportModal from 'features/report-modal';
import s from "./camera-view.module.scss";




const CameraView = () => {
  const [isModal, setModal] = useState<boolean>(false);
  const [status, setStatus] = useState("idle");
  const remoteVideoRef = useRef<HTMLVideoElement>({} as HTMLVideoElement);
  const [remoteVideoState, setRemoteVideoState] = useState<"waiting" | "mute" | "off" | "on">("off")
  const [rouletteType, setRouletteType] = useState<"international" | "national">("international")
  // const [findType, setFindType] = useState(false)

  const { chatData, setChatData } = useChatData();

  // Управление локальной камерой
  const {
    stream,
    videoRef,
    startCamera,
    stopCamera,
    isVideo
  } = useCamera();

  // Соединение с сокетом
  const { socket, connected } = useSocket();

  const myId = socket?.id || null; // 👈 Получаем свой ID


  // Управление гостевым видео
  const {
    remoteStream,
    replaceLocalStream,
    createOffer,
    handleSignal,
    closeConnection,
    setPartner
  } = useWebRTC({
    localStream: stream,
    remoteVideoRef: remoteVideoRef,
    socket: socket
  });



  // Socket события
  useEffect(() => {
    if (!socket) return;

    // событие режима ожидания
    socket.on('waiting', () => {
      setStatus('waiting');
    });
    // событие начала чата
    socket.on('chat-started', ({ roomId, partnerId, partnerUserId }) => {

      // Меняем статус и заносим  данные о комнате и партнере
      setStatus('connected');
      setRemoteVideoState("on")
      setChatData({ roomId, partnerId, partnerUserId });


      if (partnerId && socket?.id) {
        setPartner(partnerId);

        // 👇 ОПРЕДЕЛЯЕМ КТО СОЗДАЁТ OFFER
        const iShouldCreateOffer = socket.id < partnerId;
        if (iShouldCreateOffer) {
          // Небольшая задержка чтобы partner успел установиться
          setTimeout(() => {
            createOffer();
          }, 100);
        }
      }
    });

    socket.on('signal', async ({ from, signal }) => {
      await handleSignal(from, signal);
    });

    // событие на выход партнёра из чата
    socket.on('partner-left', () => {


      setChatData({ roomId: null, partnerId: null, partnerUserId: null }); // 👇 Очищаем
      setRemoteVideoState("off")
      setStatus('idle');
      closeConnection();
    });

    return () => {
      socket.off('waiting');
      socket.off('chat-started');
      socket.off('signal');
      socket.off('partner-left');
    };
  }, [socket, createOffer, handleSignal, closeConnection, setPartner]);

  useEffect(() => {
    if (!remoteStream) return;

    // Отслеживаем изменения каждого трека
    remoteStream.getTracks().forEach(track => {
      console.log(`🔍 [Monitor] Tracking ${track.kind} track`);


      track.onended = () => {
        console.log(`🛑 [Monitor] ${track.kind} track ENDED`);
      };

      track.onmute = () => {
        setRemoteVideoState("mute")
      };

      track.onunmute = () => {
        setRemoteVideoState("on")
      };
    });



    return () => {
      remoteStream.getTracks().forEach(track => {
        track.onended = null;
        track.onmute = null;
        track.onunmute = null;
      });
    };
  }, [remoteStream]);

  const findPartner = useCallback(() => {
    if (!socket || !connected) return;

    // Убираем проверку на stream
    // Можно искать собеседника даже без камеры

    setStatus('searching');
    socket.emit('find-partner', { rouletteType: rouletteType });
  }, [socket, connected, rouletteType]);

  const leaveChat = useCallback((leave = false) => {

    if (!socket) return;

    setChatData({ roomId: null, partnerId: null, partnerUserId: null }); // 👇 Очищаем
    setRemoteVideoState("off")

    socket.emit('leave-chat');
    closeConnection();
    setStatus('idle');

    if (!leave) findPartner()
  }, [socket, closeConnection]);

  // Обработчик кнопки включения камеры
  const handleStartCamera = useCallback(async () => {
    const mediaStream = await startCamera(); // включаем камеру


    // Небольшая задержка для гарантии, что стрим готов
    setTimeout(() => {
      if (mediaStream && status === 'connected') {
        replaceLocalStream(mediaStream);
      }
    }, 200);
  }, [startCamera, replaceLocalStream, stream, status]);

  // обработчик выключения камеры
  const handleStopCamera = useCallback(() => {
    stopCamera();
    if (status === 'connected') {
      replaceLocalStream(null);
    }
  }, [stopCamera, status, replaceLocalStream]);


  // Функция обработчик события change на поле Entry
  const handleOnChange = (e: ChangeEvent<HTMLFormElement>) => {
    const value = e.target.value as "international" | "national"
    setRouletteType(value)
  }

  return (
    <div className={s.camera}>
      <div className={s.camera__container}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={isVideo ? s.camera__video : s["camera__video--stop"]}
        />
        {!stream && (
          <div className={s.camera__stop}>
            Камера выключена<br />
            <span className={s["camera__stop--span"]}>Нажмите "Включить камеру" для видео</span>
          </div>
        )}

      </div>

      <div className={s.camera__container}>
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={s.camera__video}
        />
        {remoteVideoState === "off" && (
          <div className={s.camera__stop}>
            Нажмите кнопку «Найти собеседника»!
          </div>
        )}
        {!remoteStream && status === 'connected' && (
          <div className={s.camera__stop}>
            Ожидание собеседника...
          </div>
        )}
        {remoteVideoState === "mute" && (
          <div className={s.camera__stop}>
            Собеседник отключил камеру!
          </div>
        )}
      </div>

      <div className={s.camera__controls}>
        <Button className={s.camera__button}
          onClick={handleStartCamera}
          disabled={!!stream}>
          📷 Включить видео
        </Button>
        <Button className={s.camera__button}
          onClick={handleStopCamera}
          disabled={!stream}>
          ⛔ Выключить видео
        </Button>

      </div>

      <div className={s.camera__controls}>
        <Button className={s.camera__button}
          onClick={findPartner}
          disabled={status === 'searching' || status === 'waiting' || status === 'connected' || !connected}
        >
          {status === 'searching' ? '🔍 Поиск...' :
            status === 'waiting' ? '⏳ Ожидание...' :
              status === 'connected' ? '🎥 В чате' : '👤 Найти собеседника'}
        </Button>

        <Button className={s.camera__button}
          onClick={() => leaveChat(true)}
          disabled={status === "idle"}
        >
          🚪 Завершить
        </Button>

        {/* <Entry id="findType"
          name="findType"
          label="Автопереключение собеседников"
          type="checkbox"
          onChange={(e) => {
            const element = e.target as HTMLInputElement
            const isChecked = element.checked
            setFindType(isChecked)
          }}
          className={s.camera__checkbox}
          checked={false} /> */}

        <Entry id="rouletteType"
          name="rouletteType"
          label="Тип поиска:"
          value={rouletteType}
          onChange={handleOnChange}
          type="select"
          options={[
            { value: "international", label: "Международный" },
            { value: "national", label: "Местный" },
          ]} />

        {chatData.partnerId && <Button className={s.camera__button}
          onClick={() => setModal(!isModal)}>
          Пожаловаться
        </Button>}
      </div>
      <ChatOverlay
        socket={socket}
        roomId={chatData.roomId} // 👈 Можно добавить roomId в состояние если нужно
        partnerId={chatData.partnerId} // 👈 Аналогично
        myId={myId}
        isVisible={true}
        onClose={() => (false)}
      />



      <ReportModal isOpen={isModal} onClose={() => setModal(false)} />
    </div>
  );
};

export default CameraView;