import { createContext, useContext } from 'react';
import type { FontContextValue } from './types';

export const FontContext = createContext<FontContextValue | null>(null);

export const useFont = () => {
  const context = useContext(FontContext);
  if (!context) {
    throw new Error('useFont must be used within FontProvider');
  }
  return context;
};