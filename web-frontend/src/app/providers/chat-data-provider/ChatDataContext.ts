import { createContext, useContext } from 'react';
import type { ChatDataContextType } from './types';

export const ChatDataContext = createContext<ChatDataContextType | null>(null);

export const useChatData = () => {
  const context = useContext(ChatDataContext);
  if (!context) {
    throw new Error('useChatData must be used within ChatDataProvider');
  }
  return context;
};