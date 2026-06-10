import { type ChangeEvent, type FocusEvent } from 'react';



export interface RadioOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export type HTMLFormElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export interface EntryProps {
  id: string;
  name: string;
  label: string;
  className?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'textarea' | 'radio' | 'checkbox' | 'select' | "date";
  value?: string | number | readonly string[];
  error?: string;
  touched?: boolean;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  ref?: HTMLFormElement
  autoComplete?: string;
  checked?: boolean; // для checkbox
  options?: RadioOption[]; // для radio группы
  onChange?: (e: ChangeEvent<HTMLFormElement>) => void;
  onBlur?: (e: FocusEvent<HTMLFormElement>) => void;
  onFocus?: (e: FocusEvent<HTMLFormElement>) => void;
}