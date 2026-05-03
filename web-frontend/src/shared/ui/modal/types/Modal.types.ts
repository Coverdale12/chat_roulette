export interface ModalProps {
  /** Открыта ли модалка */
  isOpen: boolean;
  /** Функция закрытия */
  onClose: () => void;
  /** Заголовок модалки */
  title?: string;
  /** Содержимое модалки */
  children: React.ReactNode;
  /** Закрытие по клику на оверлей (по умолчанию true) */
  closeOnOverlayClick?: boolean;
  /** Закрытие по ESC (по умолчанию true) */
  closeOnEsc?: boolean;
  /** Показать кнопку закрытия (крестик) (по умолчанию true) */
  showCloseButton?: boolean;
  /** Дополнительный класс для контента */
  className?: string;
}