import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60000, // Данные свежие 1 минуту
      gcTime: 300000,    // Кеш живёт 5 минут
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});