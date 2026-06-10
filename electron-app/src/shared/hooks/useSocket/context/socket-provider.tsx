import { useSocket } from "../hooks/useSocket";
import type { SocketProviderProps } from "../types/socket.types";
import { SocketContext } from "./socket-context";

export const SocketProvider = ({ children }: SocketProviderProps) => {
  const { socket, connected } = useSocket();

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};