import { type ChangeEvent, type FocusEvent } from 'react';

export interface EntryProps {
    id: string;
    name: string;
    label: string;
    type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'textarea';
    value: string | number;
    error?: string;
    touched?: boolean;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    autoComplete?: string;
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onBlur: (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onFocus?: (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  }