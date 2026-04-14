// components/ChatOverlay.tsx
import { useState, useRef, useEffect } from 'react';
import { useChat, type ChatMessage, type FileMessage } from '../hooks/useChat';
import { Socket } from 'socket.io-client';
import s from './TextChat.module.scss';
import { useMemo } from 'react';
import Button from 'shared/ui/button';

interface ChatOverlayProps {
  socket: Socket | null;
  roomId: string | null;
  partnerId: string | null;
  myId: string | null;
  isVisible: boolean;
  onClose: () => void;
}


type ChatItem = {
  id: string;
  type: 'message' | 'file';
  timestamp: string;
  data: ChatMessage | FileMessage;
  from: string;
  isOwn: boolean;
};

const ChatOverlay = ({
  socket, roomId, partnerId, myId,
  isVisible
}: ChatOverlayProps) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const {
    messages,
    partnerTyping,
    sendMessage,
    sendFile,
    files,
    formatFileSize,
    downloadFile,
    handleInputChange,
    clearMessages,
    messagesEndRef
  } = useChat({ socket, roomId, partnerId, myId });



  const allItems = useMemo(() => {

    const items = [
      ...messages.map(msg => ({
        id: msg.id,
        type: 'message' as const,
        timestamp: msg.timestamp,
        data: msg,
        from: msg.from,
        isOwn: msg.isOwn
      })),
      ...files.map(file => ({
        id: file.id,
        type: 'file' as const,
        timestamp: file.timestamp,
        data: file,
        from: file.from,
        isOwn: file.isOwn
      }))
    ];

    // Сортируем по времени (старые сверху, новые снизу)
    return items.sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }, [messages, files])

  // Фокус на поле ввода при открытии
  useEffect(() => {
    if (isVisible && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isVisible]);

  // Очистка при смене комнаты
  useEffect(() => {
    if (roomId) {
      clearMessages();
    }
    if (!roomId && !partnerId) {
      clearMessages();
    }

  }, [roomId, clearMessages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage(input);
      setInput('');
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await sendFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };


  // Drag N Drop
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    // Просто передаем файлы в input
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0 && fileInputRef.current) {
      // Создаем DataTransfer объект для input
      const dataTransfer = new DataTransfer();
      files.forEach(file => dataTransfer.items.add(file));
      fileInputRef.current.files = dataTransfer.files;

      // Триггерим событие change
      const changeEvent = new Event('change', { bubbles: true });
      fileInputRef.current.dispatchEvent(changeEvent);
    }
  };

  if (!isVisible) return null;

  return (
    <div className={s.chat}>
      {/* Заголовок */}
      <div className={s.chat__header}>
        <h3>Чат с собеседником  💬</h3>
      </div>

      {/* Сообщения */}
      <div className={s.chat__messages}
        onDragOver={handleDragOver}
        onDrop={handleDrop}>
        <>
          {allItems.map((item) => {
            if (item.type === 'message') {
              const msg = item.data;
              return (
                <div
                  key={msg.id}
                  className={msg.from !== myId ? s.chat__message : s["chat__message--you"]}
                >
                  <div className={msg.from !== myId ? s.chat__bubble : s["chat__bubble--you"]}>
                    <p>{msg.text}</p>
                    <span className={s.chat__time}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                </div>
              );
            } else {
              const file = item.data;
              return (
                <div
                  key={file.id}
                  className={file.from !== myId ? s.chat__message : s["chat__message--you"]}
                >
                  <div className={file.from !== myId ? s.chat__bubble : s["chat__bubble--you"]}>
                    <p className={s["chat__file--name"]}>📎 {file.fileName}</p>
                    <span className={s.chat__time}>
                      {formatTime(file.timestamp)}
                    </span>
                    <Button 
                      onClick={() => downloadFile(file.fileData, file.fileName)}
                      size="size-1" 
                      className={file.from !== myId ? s["chat__file--download"] : s["chat__file--download-you"]}>
                      Скачать ({formatFileSize(file.fileSize)})
                    </Button>
                  </div>
                </div>
              );
            }
          })}
          {partnerTyping && (
            <div className={`${s.chat__message}`}>
              <div className={s.chat__bubble}>
                <span className={s.chat__dots}>
                  <span></span><span></span><span></span>
                </span>
              </div>
            </div>
          )}
        </>


        <div ref={messagesEndRef} />
      </div>

      {/* Форма ввода */}
      <form onSubmit={handleSubmit} className={s.chat__form}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleInputChange(e.target.value);
          }}
          placeholder="Напишите сообщение..."
          maxLength={500}
          disabled={!roomId}
        />
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className={s["chat__file-reader"]} />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={!roomId}
          className={!roomId ? s["chat__send--disabled"]
            : s.chat__send}>
          📎
        </button>
        <button
          type="submit"
          disabled={!input.trim() || !roomId}
          className={!input.trim() || !roomId ? s["chat__send--disabled"]
            : s.chat__send}>
          ➤
        </button>
      </form>
    </div>
  );
};

export default ChatOverlay;
