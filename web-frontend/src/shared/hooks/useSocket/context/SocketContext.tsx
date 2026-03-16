import { createContext} from 'react';
import { useSocket } from '../lib/useSocket';

// Типы
import { type SocketContextType } from '../types/socket.types';
import { type SocketProviderProps } from '../types/socket.types';

export const SocketContext = createContext({} as SocketContextType);


export const SocketProvider = ({ children }: SocketProviderProps) => {
  const { socket, connected } = useSocket();

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};