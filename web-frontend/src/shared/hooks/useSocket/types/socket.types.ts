import { Socket } from "socket.io-client"
import { type JSX } from "react";

export type SocketContextType = {
  socket: Socket | null;
  connected: boolean;
}

export type SocketProviderProps = {
  children: JSX.Element;
}
