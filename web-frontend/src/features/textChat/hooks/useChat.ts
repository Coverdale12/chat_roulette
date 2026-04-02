// shared/hooks/useChat.ts
import { useState, useCallback, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';

export interface ChatMessage {
  id: string;
  from: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
}

interface UseChatProps {
  socket: Socket | null;
  roomId: string | null;
  partnerId: string | null;
  myId: string | null;
}

export const useChat = ({ socket, roomId, partnerId, myId }: UseChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Авто-скролл к новым сообщениям
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Обработка входящих сообщений
  useEffect(() => {
    if (!socket || !roomId) return;

    const handleMessage = (data: ChatMessage) => {
      console.log('💬 Received message:', data);
      setMessages(prev => [...prev, {
        ...data,
        isOwn: data.from === myId
      }]);
    };

    const handleMessageSent = (data: ChatMessage) => {
      // Подтверждение отправки — добавляем своё сообщение
      console.log('✅ Message sent confirmation:', data);
      setMessages(prev => [...prev, {
        ...data,
        isOwn: true
      }]);
    };

    const handleChatAction = ({ from, action, data }: any) => {
      if (action === 'typing') {
        setPartnerTyping(true);
      } else if (action === 'stopped-typing') {
        setPartnerTyping(false);
      }
    };

    socket.on('message', handleMessage);
    socket.on('message-sent', handleMessageSent);
    socket.on('chat-action', handleChatAction);

    return () => {
      socket.off('message', handleMessage);
      socket.off('message-sent', handleMessageSent);
      socket.off('chat-action', handleChatAction);
    };
  }, [socket, roomId, myId]);

  // Отправка сообщения
  const sendMessage = useCallback((text: string) => {
    if (!socket || !roomId || !partnerId || !text.trim()) return;
    
    console.log('📤 Sending message:', text);
    
    socket.emit('message', {
      to: partnerId,
      roomId,
      message: text.trim()
    });
    
    // Сбрасываем индикатор набора
    setIsTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [socket, roomId, partnerId]);

  // Индикатор "печатает..."
  const handleTyping = useCallback((typing: boolean) => {
    if (!socket || !roomId || !partnerId) return;
    
    setIsTyping(typing);
    
    if (typing) {
      socket.emit('chat-action', {
        to: partnerId,
        roomId,
        action: 'typing',
        data: {}
      });
    } else {
      socket.emit('chat-action', {
        to: partnerId,
        roomId,
        action: 'stopped-typing',
        data: {}
      });
    }
  }, [socket, roomId, partnerId]);

  // Debounced обработчик ввода
  const handleInputChange = useCallback((value: string) => {
    if (value.trim()) {
      if (!isTyping) {
        handleTyping(true);
      }
      // Сбрасываем таймаут
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      // Через 1 сек без ввода — убираем "печатает"
      typingTimeoutRef.current = setTimeout(() => {
        handleTyping(false);
      }, 1000);
    } else {
      handleTyping(false);
    }
  }, [isTyping, handleTyping]);

  // Очистка чата при новом соединении
  const clearMessages = useCallback(() => {
    setMessages([]);
    setPartnerTyping(false);
  }, []);

  return {
    messages,
    isTyping,
    partnerTyping,
    sendMessage,
    handleInputChange,
    clearMessages,
    messagesEndRef
  };
};