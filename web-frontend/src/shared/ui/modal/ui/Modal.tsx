// shared/ui/modal/Modal.tsx
import { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import s from './Modal.module.scss';
import type { ModalProps } from '../types/Modal.types';
import Title from 'shared/ui/title';


const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  showCloseButton = true,
  className = '',
}) => {
  // Закрытие по ESC
  useEffect(() => {
    if (!closeOnEsc || !isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, closeOnEsc]);

  // Блокировка скролла body при открытой модалке
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Обработчик клика по оверлею
  const handleOverlayClick = useCallback(() => {
    if (closeOnOverlayClick) {
      onClose();
    }
  }, [closeOnOverlayClick, onClose]);

  // Обработчик клика по контенту (предотвращает закрытие при клике внутрь)
  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className={s.overlay} onClick={handleOverlayClick}>
      <div
        className={`${s.modal} ${className}`}
        onClick={handleContentClick}
      >
        <div className={s.header}>
          {title && <Title size={2} title="h2">{title}</Title>}
          {showCloseButton && (
            <button
              className={s.closeButton}
              onClick={onClose}
              aria-label="Закрыть"
            >
              ✕
            </button>
          )}
        </div>

        <div className={s.body}>{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal