// components/ChatOverlay.tsx
import { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { Socket } from 'socket.io-client';
import s from './TextChat.module.scss';

interface ChatOverlayProps {
  socket: Socket | null;
  roomId: string | null;
  partnerId: string | null;
  myId: string | null;
  isVisible: boolean;
  onClose: () => void;
}

const ChatOverlay = ({ 
  socket, roomId, partnerId, myId, 
  isVisible, onClose 
}: ChatOverlayProps) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  
  const {
    messages,
    partnerTyping,
    sendMessage,
    handleInputChange,
    clearMessages,
    messagesEndRef
  } = useChat({ socket, roomId, partnerId, myId });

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
  }, [roomId, clearMessages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage(input);
      setInput('');
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isVisible) return null;

  return (
    <div className={s.chat}>
      {/* Заголовок */}
      <div className={s.chat__header}>
        <h3>💬 Чат</h3>
        <button onClick={onClose} className={s.chat__close}>
          ✕
        </button>
      </div>

      {/* Сообщения */}
      <div className={s.chat__messages}>
        {messages.length === 0 ? (
          <div className={s.chat__empty}>
            👋 Начните общение!
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id}>
              <div className={s.chat__bubble}>
                <p>{msg.text}</p>
                <span className={s.chat__time}>
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            </div>
          ))
        )}
        
        {/* Индикатор "печатает" */}
        {partnerTyping && (
          <div className={`${s.chat__message} ${s["chat__message--typing"]}`}>
            <div className={s.chat__bubble}>
              <span className={s.chat__dots}>
                <span></span><span></span><span></span>
              </span>
            </div>
          </div>
        )}
        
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
        <button 
          type="submit" 
          disabled={!input.trim() || !roomId}
          className={s.chat__send}>
          ➤
        </button>
      </form>
    </div>
  );
};

export default ChatOverlay;