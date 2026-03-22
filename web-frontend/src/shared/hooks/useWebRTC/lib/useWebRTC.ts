// shared/hooks/useWebRTC.ts
import { useState, useCallback, useRef, useEffect } from 'react';
import { Socket } from 'socket.io-client';

interface SignalData {
  type: 'offer' | 'answer' | 'candidate';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

interface UseWebRTCProps {
  localStream: MediaStream | null;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  socket?: Socket | null;
}

const useWebRTC = ({ localStream, remoteVideoRef, socket }: UseWebRTCProps) => {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [currentPartner, setCurrentPartner] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<string>('new');
  const [iceConnectionState, setIceConnectionState] = useState<string>('new');


  const currentPartnerRef = useRef<string | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  const configuration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  };


  // 👇 НОВАЯ ФУНКЦИЯ для замены стрима
  const replaceLocalStream = useCallback((newStream: MediaStream | null) => {
    const pc = peerConnectionRef.current;
    if (!pc) {
      console.warn('⚠️ No peer connection for stream replacement');
      return;
    }

    console.log('🔄 Replacing local stream...');

    // 1. Удаляем ВСЕ существующие треки
    const senders = pc.getSenders();
    senders.forEach(sender => {
      if (sender.track) {
        console.log(`  🗑️ Removing ${sender.track.kind} track`);
        pc.removeTrack(sender);
      }
    });

    // 2. Добавляем новые треки (если есть)
    if (newStream) {
      newStream.getTracks().forEach(track => {
        console.log(`  ➕ Adding new ${track.kind} track`);
        pc.addTrack(track, newStream);
      });
    }

    // 3. Делаем renegotiation ТОЛЬКО если соединение активно
    if (pc.connectionState === 'connected' || pc.iceConnectionState === 'connected') {
      console.log('  🔄 Connection active, renegotiating...');

      pc.createOffer()
        .then(offer => pc.setLocalDescription(offer))
        .then(() => {
          if (socket && currentPartnerRef.current) {
            socket.emit('signal', {
              to: currentPartnerRef.current,
              signal: { type: 'offer', sdp: pc.localDescription }
            });
            console.log('  📡 Renegotiation offer sent');
          }
        })
        .catch(err => {
          console.error('❌ Renegotiation error:', err);
          // Откатываем при ошибке
          pc.setLocalDescription({ type: 'rollback' });
        });
    } else {
      console.log('  ⏳ Connection not active, skipping renegotiation');
    }
  }, [socket]); // 👈 Только socket в зависимостях

  // 👇 Обновите setPartner для сохранения myId
  const setPartner = useCallback((partnerId: string | null, myId?: string) => {
    console.log('👥 Setting partner:', partnerId);
    setCurrentPartner(partnerId);
    currentPartnerRef.current = partnerId;

    if (myId && socket?.id) {
      // Сохраняем свой ID для определения роли
      currentPartnerRef.current = partnerId;
    }
  }, [socket]);

  const createPeerConnection = useCallback(() => {
    // Убираем проверку на localStream, так как он может быть null (без камеры)
    console.log('🔧 Creating new RTCPeerConnection');

    const pc = new RTCPeerConnection(configuration);

    // Добавляем треки только если есть локальный стрим
    if (localStream) {
      localStream.getTracks().forEach(track => {
        console.log(`  ➕ Adding ${track.kind} track`);
        pc.addTrack(track, localStream);
      });
    } else {
      console.log('  ⚠️ No local stream, creating empty peer connection');
    }

    pc.ontrack = (event) => {
      console.log('🎯 ONTRACK EVENT FIRED!');
      const [stream] = event.streams;
      if (stream) {
        console.log('  Remote stream received!');
        setRemoteStream(stream);

        // Безопасная установка в видео-элемент
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
          // Принудительный play с обработкой ошибок
          remoteVideoRef.current.play().catch(e => {
            console.warn('⚠️ Autoplay prevented:', e);
          });
        }
      }
    };

    // Отправка ICE кандидатов
    pc.onicecandidate = (event) => {
      if (event.candidate && currentPartner && socket) {
        socket.emit('signal', {
          to: currentPartner,
          signal: {
            type: 'candidate',
            candidate: event.candidate
          }
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      setIceConnectionState(pc.iceConnectionState);
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);

      if (pc.connectionState === 'connected') {

      } else if (pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed') {

        setRemoteStream(null);
      }
    };

    pc.onsignalingstatechange = () => {

    };

    peerConnectionRef.current = pc;
    return pc;
  }, [localStream, socket, currentPartner, remoteVideoRef]);

  const createOffer = useCallback(async () => {


    const partner = currentPartnerRef.current
    if (!partner) {

      return;
    }

    if (!socket) {

      return;
    }

    try {
      let pc = peerConnectionRef.current;
      if (!pc) {
        pc = createPeerConnection();
        if (!pc) return;
      }

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);


      socket.emit('signal', {
        to: partner,
        signal: { type: 'offer', sdp: pc.localDescription }
      });


    } catch (error) {
      console.error('❌ Error creating offer:', error);
    }
  }, [createPeerConnection, socket]);

  const handleSignal = useCallback(async (from: string, signal: SignalData) => {


    const partner = currentPartnerRef.current
    if (!partner) {

      currentPartnerRef.current = from;
      setCurrentPartner(from);
    }

    try {
      let pc = peerConnectionRef.current;
      if (!pc) {
        pc = createPeerConnection();
        if (!pc) return;
      }

      if (signal.type === 'offer') {

        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp!));

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        if (socket) {
          socket.emit('signal', {
            to: from,
            signal: { type: 'answer', sdp: pc.localDescription }
          });

        }

      } else if (signal.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp!));

      } else if (signal.type === 'candidate' && signal.candidate) {
        
        try {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
         
        } catch (err) {
          console.error('  Error adding ICE candidate:', err);
        }
      }
    } catch (error) {
      console.error('❌ Error handling signal:', error);
    }
  }, [createPeerConnection, socket]);

  const closeConnection = useCallback(() => {
    
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setRemoteStream(null);
    setCurrentPartner(null);

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  }, [remoteVideoRef]);

  const addLocalStream = useCallback((stream: MediaStream) => {
    const pc = peerConnectionRef.current;
    if (!pc || !stream) return;

    // Проверяем, есть ли уже треки
    const existingSenders = pc.getSenders();
    if (existingSenders.length > 0) {
      replaceLocalStream(stream);
      return;
    }

    stream.getTracks().forEach(track => {
      pc.addTrack(track, stream);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
    };
  }, [replaceLocalStream]);

  return {
    remoteStream,
    connectionState,
    iceConnectionState,
    createOffer,
    handleSignal,
    closeConnection,
    setPartner,
    addLocalStream,
    replaceLocalStream
  };
};

export default useWebRTC;