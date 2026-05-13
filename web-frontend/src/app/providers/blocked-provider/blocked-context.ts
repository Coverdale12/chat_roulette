import { createContext, useContext } from 'react';
import type { BlockedContextValue } from './types';

export const BlockedContext = createContext<BlockedContextValue | null>(null);

export const useFont = () => {
  const context = useContext(BlockedContext);
  if (!context) {
    throw new Error('useFont must be used within FontProvider');
  }
  return context;
};