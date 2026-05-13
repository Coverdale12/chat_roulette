

export type ChatData = {
  roomId: string | null;
  partnerId: string | null;
  partnerUserId: number | null;
}

export interface ChatDataContextType {
  chatData: ChatData;
  setChatData: (chatData: ChatData) => void;
}