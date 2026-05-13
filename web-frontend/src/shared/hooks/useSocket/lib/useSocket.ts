import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import { apiUrl } from 'app/constants/api-url';


export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  // Получение кук
  const getSessionId = () => {
    const match = document.cookie.match(/sessionid=([^;]+)/);
    return match ? match[1] : null;
  };

  useEffect(() => {
    
    const socketInstance = io(apiUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      autoConnect: true,
      auth: {
        sessionId: getSessionId()
      }
    });

    socketInstance.on('connect', () => {
      console.log('Успешное соединение')
      setConnected(true);
      setError(null);
    });

    socketInstance.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
      setError(err.message);
      setConnected(false);
      if (err.message.includes('Authentication')) {
        // Перенаправляем на логин
        window.location.href = '/login';
      }
    });

    socketInstance.on('disconnect', (reason) => {
      setConnected(false);
      
      if (reason === 'io server disconnect') {
        socketInstance.connect();
      }
    });

    setSocket(socketInstance);

    return () => {
      
      socketInstance.disconnect();
    };
  }, []);

  return { socket, connected, error };
};