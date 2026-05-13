import { useState } from 'react';
import { ChatDataContext } from './ChatDataContext';
import type { ChatData } from './types';


const ChatDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [chatData, setChatData] = useState<ChatData>(
    { roomId: null, partnerId: null, partnerUserId: null }
  );


  return (
    <ChatDataContext.Provider value={{ chatData, setChatData }}>
      {children}
    </ChatDataContext.Provider>
  );
};

export default ChatDataProvider