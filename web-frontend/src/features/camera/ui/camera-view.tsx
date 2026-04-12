// components/CameraView.tsx
import { useCamera } from '../model/use-camera';
import Button from 'shared/ui/button';
import s from "./camera-view.module.scss";
import useWebRTC from 'shared/hooks/useWebRTC';
import { useSocket } from 'shared/hooks/useSocket';
import { useCallback, useEffect, useRef, useState } from 'react';
import ChatOverlay from 'features/textChat';

const CameraView = () => {
  const [status, setStatus] = useState("idle");
  const remoteVideoRef = useRef<HTMLVideoElement>({} as HTMLVideoElement);
  const [remoteVideoState, setRemoteVideoState] = useState<"waiting"|"mute"|"off">("off")

  const [chatData, setChatData] = useState<{
    roomId: string | null;
    partnerId: string | null;
  }>({ roomId: null, partnerId: null });

  // Управление локальной камерой
  const {
    stream,
    error,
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
    socket.on('chat-started', ({ roomId, partnerId }) => {

      // Меняем статус и заносим  данные о комнате и партнере
      setStatus('connected');
      setChatData({ roomId, partnerId });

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

    socket.on('partner-left', () => {

      setChatData({ roomId: null, partnerId: null }); // 👇 Очищаем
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
    if(remoteStream){
      console.log("СТРИМ ИДЕТ)))")
    }else{
      console.log("СТРИМА НЕТУ(((")
    }
  }, [remoteStream])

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
        console.log(`🔊 [Monitor] ${track.kind} track UNMUTED`);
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
    socket.emit('find-partner');
  }, [socket, connected]); // Убираем stream из зависимостей

  const leaveChat = useCallback((leave = false) => {

    if (!socket) return;

    setChatData({ roomId: null, partnerId: null }); // 👇 Очищаем

    socket.emit('leave-chat');
    closeConnection();
    setStatus('idle');
    if (!leave) findPartner()
  }, [socket, closeConnection]);
  
  // Обработчик кнопки включения камеры
  const handleStartCamera = useCallback(async () => {
    await startCamera(); // включаем камеру
    
    // Небольшая задержка для гарантии, что стрим готов
    setTimeout(() => {
      if (stream && status === 'connected') {
        replaceLocalStream(stream);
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

  return (
    <div className={s.camera}>
      {/* Отладочная панель
      <div style={{
        position: 'fixed',
        top: 10,
        right: 10,
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '10px',
        borderRadius: '5px',
        fontSize: '12px',
        zIndex: 1000,
        fontFamily: 'monospace'
      }}>
        <div>Статус: {status}</div>
        <div>Сокет: {connected ? '✅' : '❌'}</div>
        <div>Камера: {stream ? '✅' : '❌'}</div>
        <div>Видео: {isVideo ? '🎥' : '⛔'}</div>
        <div>Remote: {remoteStream ? '✅' : '❌'}</div>
        <div>ICE: {iceConnectionState}</div>
        {error && <div style={{ color: 'red' }}>{error}</div>}
      </div> */}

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
          muted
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
        <Button onClick={handleStartCamera} disabled={!!stream}>
          📷 Включить камеру
        </Button>
        <Button onClick={handleStopCamera} disabled={!stream}>
          ⛔ Выключить камеру
        </Button>
      </div>

      <div className={s.camera__controls}>
        <Button
          onClick={findPartner}
          disabled={status === 'searching' || status === 'waiting' || status === 'connected'}
        >
          {status === 'searching' ? '🔍 Поиск...' :
            status === 'waiting' ? '⏳ Ожидание...' :
              status === 'connected' ? '🎥 В чате' : '👤 Найти собеседника'}
        </Button>
        <Button
          onClick={() => leaveChat(true)}
          disabled={status !== 'connected'}
        >
          🚪 Завершить
        </Button>
      </div>
      <ChatOverlay
        socket={socket}
        roomId={chatData.roomId} // 👈 Можно добавить roomId в состояние если нужно
        partnerId={chatData.partnerId} // 👈 Аналогично
        myId={myId}
        isVisible={true}
        onClose={() => (false)}
      />
    </div>
  );
};

export default CameraView;