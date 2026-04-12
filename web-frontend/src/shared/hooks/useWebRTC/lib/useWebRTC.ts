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
  const isNegotiatingRef = useRef<boolean>(false);
  const negotiationQueueRef = useRef<(() => void)[]>([]);

  const configuration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  };

  // Функция для безопасного выполнения renegotiation
  const safeRenegotiation = useCallback(async (operation: () => Promise<void>) => {
    const pc = peerConnectionRef.current;
    if (!pc) return;

    // Если уже идет согласование, добавляем в очередь
    if (isNegotiatingRef.current) {
      negotiationQueueRef.current.push(async () => {
        await operation();
      });
      return;
    }

    // Проверяем состояние сигнализации
    if (pc.signalingState !== 'stable') {
      
      // Ждем стабильного состояния
      await new Promise<void>((resolve) => {
        const checkState = () => {
          if (pc.signalingState === 'stable') {
            pc.removeEventListener('signalingstatechange', checkState);
            resolve();
          }
        };
        
        if (pc.signalingState === 'stable') {
          resolve();
        } else {
          pc.addEventListener('signalingstatechange', checkState);
        }
      });
    }

    try {
      isNegotiatingRef.current = true;
      await operation();
    } catch (error) {
      console.error('❌ Renegotiation error:', error);
    } finally {
      isNegotiatingRef.current = false;
      
      // Выполняем следующую операцию из очереди
      const nextOperation = negotiationQueueRef.current.shift();
      if (nextOperation) {
        setTimeout(() => nextOperation(), 100);
      }
    }
  }, []);

  const replaceLocalStream = useCallback((newStream: MediaStream | null) => {
    const pc = peerConnectionRef.current;
    if (!pc) {
      console.warn('⚠️ No peer connection for stream replacement');
      return;
    }

    safeRenegotiation(async () => {
      
      // 1. Получаем текущие отправители
      const senders = pc.getSenders();
      
      // 2. Если есть новый стрим, заменяем треки
      if (newStream) {
        const videoTrack = newStream.getVideoTracks()[0];
        const audioTrack = newStream.getAudioTracks()[0];
        
        // Заменяем видео трек
        const videoSender = senders.find(sender => sender.track?.kind === 'video');
        if (videoSender && videoTrack) {
          await videoSender.replaceTrack(videoTrack);
        } else if (videoTrack) {
          pc.addTrack(videoTrack, newStream);
        }
        
        // Заменяем аудио трек
        const audioSender = senders.find(sender => sender.track?.kind === 'audio');
        if (audioSender && audioTrack) {
          await audioSender.replaceTrack(audioTrack);
        } else if (audioTrack) {
          pc.addTrack(audioTrack, newStream);
        }
        
        // Если убираем стрим (newStream === null), останавливаем треки
      } else {
        senders.forEach(sender => {
          if (sender.track) {
            sender.track.stop();
            pc.removeTrack(sender);
          }
        });
      }
      
      // 3. Создаем offer только если соединение установлено
      if (pc.connectionState === 'connected' || pc.iceConnectionState === 'connected') {
        
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        
        if (socket && currentPartnerRef.current) {
          socket.emit('signal', {
            to: currentPartnerRef.current,
            signal: { 
              type: 'offer', 
              sdp: pc.localDescription 
            }
          });
        }
      }
    });
  }, [socket, safeRenegotiation]);

  const setPartner = useCallback((partnerId: string | null, myId?: string) => {
    setCurrentPartner(partnerId);
    currentPartnerRef.current = partnerId;
  }, []);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(configuration);

    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      if (stream) {
        setRemoteStream(stream);

        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
          remoteVideoRef.current.play().catch(e => {
            console.warn('⚠️ Autoplay prevented:', e);
          });
        }
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && currentPartnerRef.current && socket) {
        socket.emit('signal', {
          to: currentPartnerRef.current,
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

      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setRemoteStream(null);
      }
    };

    pc.onsignalingstatechange = () => {
      //
    };

    // Обработчик согласования (важно для renegotiation)
    pc.onnegotiationneeded = async () => {
      
      if (pc.signalingState === 'stable' && currentPartnerRef.current) {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          
          if (socket) {
            socket.emit('signal', {
              to: currentPartnerRef.current,
              signal: { 
                type: 'offer', 
                sdp: pc.localDescription 
              }
            });
          }
        } catch (error) {
          console.error('❌ Auto-negotiation error:', error);
        }
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [localStream, socket, remoteVideoRef]);

  const createOffer = useCallback(async () => {
    const partner = currentPartnerRef.current;
    if (!partner || !socket) return;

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
    if (!currentPartnerRef.current) {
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
        // Проверяем состояние перед установкой remote description
        if (pc.signalingState !== 'stable') {
          await pc.setLocalDescription({ type: 'rollback' });
        }
        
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
          console.error('❌ Error adding ICE candidate:', err);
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
    currentPartnerRef.current = null;
    
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  }, [remoteVideoRef]);

  const addLocalStream = useCallback((stream: MediaStream) => {
    const pc = peerConnectionRef.current;
    if (!pc || !stream) return;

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
  }, []);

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