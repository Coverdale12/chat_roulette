// shared/hooks/useChat.ts
import { useState, useCallback, useEffect, useRef } from 'react';
import { type ChatMessage, type UseChatProps, type FileMessage } from '../types/types';

import downloadFile from 'shared/lib/downloadFile';




export const useChat = ({ socket, roomId, partnerId, myId }: UseChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);


  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);


  // Файлы
  const [files, setFiles] = useState<FileMessage[]>([]);
  const [isSendingFile, setIsSendingFile] = useState(false);


  // Авто-скролл к новым сообщениям
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Обработка входящих сообщений
  useEffect(() => {
    if (!socket || !roomId) return;

    const handleMessage = (data: ChatMessage) => {
      setMessages(prev => [...prev, {
        ...data,
        isOwn: data.from === myId
      }]);
    };


    const handleMessageSent = (data: ChatMessage) => {
      // Подтверждение отправки — добавляем своё сообщение
      setMessages(prev => [...prev, {
        ...data,
        isOwn: true
      }]);
    };

    const handleChatAction = ({ action }: any) => {
      if (action === 'typing') {
        setPartnerTyping(true);
      } else if (action === 'stopped-typing') {
        setPartnerTyping(false);
      }
    };

    const handleFileTransfer = (data: any) => {
      const fileMessage: FileMessage = {
        id: Date.now().toString(),
        from: data.from,
        fileName: data.fileName,
        fileType: data.fileType,
        fileSize: data.fileSize,
        fileData: data.fileData,
        timestamp: data.timestamp || new Date().toISOString(),
        isOwn: data.from === myId
      };
      
      setFiles(prev => [...prev, fileMessage]);
      
    };


    socket.on('message', handleMessage);
    socket.on('message-sent', handleMessageSent);
    socket.on('chat-action', handleChatAction);
    socket.on('file-transfer', handleFileTransfer);

    return () => {
      socket.off('message', handleMessage);
      socket.off('message-sent', handleMessageSent);
      socket.off('chat-action', handleChatAction);
      socket.off('file-transfer', handleFileTransfer);
    };
  }, [socket, roomId, myId, downloadFile]);


  // 📁 Файлообменник - отправка файла
  const sendFile = useCallback(async (file: File) => {
    if (!socket || !roomId || !partnerId) {
      console.error('❌ Нет соединения для отправки файла');
      return;
    }

    // Валидация размера (максимум 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      console.error(`❌ Файл слишком большой: ${file.size} bytes (макс ${maxSize} bytes)`);
      // Можно добавить уведомление пользователю
      return;
    }

    setIsSendingFile(true);

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const fileData = e.target?.result as string;
        
        // Отправляем файл
        socket.emit('file-transfer', {
          to: partnerId,
          fileData: fileData,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          roomId: roomId
        });
        
        // Добавляем файл в локальный список
        const localFileMessage: FileMessage = {
          id: Date.now().toString(),
          from: myId || '',
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          fileData: fileData,
          timestamp: new Date().toISOString(),
          isOwn: true
        };
        
        setFiles(prev => [...prev, localFileMessage]);
        setIsSendingFile(false);
        resolve(localFileMessage);
      };
      
      reader.onerror = (error) => {
        console.error('❌ Ошибка чтения файла:', error);
        setIsSendingFile(false);
        reject(error);
      };
      
      reader.readAsDataURL(file); // читаем как base64
    });
  }, [socket, roomId, partnerId, myId]);

  // Отправка сообщения
  const sendMessage = useCallback((text: string) => {
    if (!socket || !roomId || !partnerId || !text.trim()) return;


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
    setFiles([]);
    setPartnerTyping(false);
  }, []);

  return {
    messages,
    files,
    isTyping,
    partnerTyping,
    isSendingFile,
    sendMessage,
    sendFile,
    handleInputChange,
    clearMessages,
    downloadFile,
    messagesEndRef
  };
};