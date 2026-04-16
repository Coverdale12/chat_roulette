import { Socket } from 'socket.io-client';


// Текстовое сообщения
export interface ChatMessage {
  id: string;
  from: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
}
// Файловое сообщение
export interface FileMessage {
  id: string;
  from: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileData: string; // base64
  timestamp: string;
  isOwn: boolean;
}

// Использование хука для создания чата
export interface UseChatProps {
  socket: Socket | null;
  roomId: string | null;
  partnerId: string | null;
  myId: string | null;
}

// Пропсы для компонента чата
export interface ChatOverlayProps {
  socket: Socket | null;
  roomId: string | null;
  partnerId: string | null;
  myId: string | null;
  isVisible: boolean;
  onClose: () => void;
}
