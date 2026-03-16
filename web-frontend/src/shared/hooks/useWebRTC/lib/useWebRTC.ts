import { useState, useCallback, useRef } from 'react';
import { useSocket } from 'shared/hooks/useSocket';
import { type useWebRTCProps } from '../types/useWebRTCProps';
import { type Signal } from '../types/webrtc.types';


const useWebRTC = ({ localStream, remoteVideoRef }: useWebRTCProps) => {
  const [remoteStream, setRemoteStream] = useState<null | MediaStream>(null);
  const [currentPartner, setCurrentPartner] = useState<string | null>(null);

  const peerConnectionRef = useRef<null | RTCPeerConnection>(null);
  const { socket } = useSocket();

  const configuration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(configuration);

    // Добавляем локальные треки
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    // Обработка удаленных треков
    pc.ontrack = (event) => {
      const [stream] = event.streams;
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    };

    // Отправка ICE кандидатов
    pc.onicecandidate = (event) => {
      if (event.candidate && currentPartner) {
        // Если null то выход из функции
        if (!socket) return

        socket.emit('signal', {
          to: currentPartner,
          signal: { type: 'candidate', candidate: event.candidate }
        });
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed') {
        setRemoteStream(null);
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [localStream, socket, currentPartner, remoteVideoRef]);

  const createOffer = useCallback(async () => {
    try {

      const pc = peerConnectionRef.current || createPeerConnection();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      if (!socket) return

      if (currentPartner) {
        socket.emit('signal', {
          to: currentPartner,
          signal: { type: 'offer', sdp: pc.localDescription }
        });
      }
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }, [createPeerConnection, socket, currentPartner]);

  const handleSignal = useCallback(async (from: string, signal: Signal) => {
    setCurrentPartner(from);

    try {
      const pc = peerConnectionRef.current || createPeerConnection();


      if (signal.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        if (!socket) return;

        socket.emit('signal', {
          to: from,
          signal: { type: 'answer', sdp: pc.localDescription }
        });
      } else if (signal.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
      } else if (signal.type === 'candidate' && signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      }
    } catch (error) {
      console.error('Error handling signal:', error);
    }
  }, [createPeerConnection, socket]);

  const closeConnection = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setRemoteStream(null);
    setCurrentPartner(null);
  }, []);

  return {
    peerConnection: peerConnectionRef.current,
    remoteStream,
    createOffer,
    handleSignal,
    closeConnection
  };
};

export default useWebRTC;