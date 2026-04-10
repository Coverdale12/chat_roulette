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
  const [isLocalStream, setLocalStream] = useState<boolean>(false);

  const [chatData, setChatData] = useState<{
    roomId: string | null;
    partnerId: string | null;
  }>({ roomId: null, partnerId: null });



  const {
    stream,
    error,
    videoRef,
    startCamera,
    stopCamera,
    isVideo
  } = useCamera();

  const { socket, connected } = useSocket();

  const myId = socket?.id || null; // 👈 Получаем свой ID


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

  useEffect(() => {
    if (!stream) {
      setLocalStream(true);
    } else
      setLocalStream(false);
  }, [stream])



  // // Устанавливаем remoteStream в видео элемент
  // useEffect(() => {
  //   if (уremoteVideoRef.current && remoteStream) {
  //     console.log('🎥 Setting remote stream');
  //     remoteVideoRef.current.srcObject = remoteStream;
  //   }
  // }, [remoteStream]);

  // Socket события
  useEffect(() => {
    if (!socket) return;

    socket.on('waiting', () => {
      setStatus('waiting');
    });

    socket.on('chat-started', ({ roomId, partnerId }) => {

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

  const handleStartCamera = useCallback(async () => {
    await startCamera(); // включаем камеру

    // // 🎯 КЛЮЧЕВОЙ МОМЕНТ:
    // // Если камера включена И уже есть соединение с партнёром — добавляем стрим
    // if (stream && status === 'connected') {
    //   console.log('🎥 Camera started mid-call, adding stream to peer');
    //   addLocalStream(stream);
    // }
    // 👇 Если уже в чате — заменяем стрим в PeerConnection
    if (status === 'connected' && stream) {

      // Небольшая задержка для обновления stream в useCamera
      setTimeout(() => {
        replaceLocalStream(stream);
      }, 200);
    }
  }, [startCamera, stream, status, replaceLocalStream]); // 👈 зависимости



  const handleStopCamera = useCallback(() => {
    stopCamera();
    // 👇 Если в чате — удаляем треки из PeerConnection
    if (status === 'connected') {
      replaceLocalStream(null); // null = удалить все треки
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
        {!isVideo && stream && (
          <div className={s.camera__stop}>
            🎤 Только аудио
          </div>
        )}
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
        {!remoteStream && status === 'connected' && (
          <div className={s.camera__stop}>
            Ожидание собеседника...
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