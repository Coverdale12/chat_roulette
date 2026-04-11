import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import { apiUrl } from 'app/constants/apiUrl';


export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const socketInstance = io(apiUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      autoConnect: true
    });

    socketInstance.on('connect', () => {
      setConnected(true);
      setError(null);
    });

    socketInstance.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
      setError(err.message);
      setConnected(false);
    });

    socketInstance.on('disconnect', (reason) => {
      setConnected(false);
      
      if (reason === 'io server disconnect') {
        socketInstance.connect();
      }
    });

    socketInstance.on('connected', (data) => {
      
    });

    setSocket(socketInstance);

    return () => {
      
      socketInstance.disconnect();
    };
  }, []);

  return { socket, connected, error };
};