// hooks/useOnlineStats.ts (минимальная версия)
import { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import type { RouletteStats } from 'entities/stats/types/stats.types';

export const useOnlineStats = (socket: Socket | null) => {
  const [stats, setStats] = useState<RouletteStats>({} as RouletteStats);
  const [loading, setLoading] = useState(true);

  // Весь useEffect внутри хука
  useEffect(() => {
    if (!socket) return;

    const handleStats = (data: any) => {
      setStats(data);
      setLoading(false);
    };

    socket.on('online-stats', handleStats);
    socket.on('online-stats-update', handleStats);
    
    // Автоматический запрос
    if (socket.connected) {
      socket.emit('get-online-stats');
    } else {
      socket.once('connect', () => {
        socket.emit('get-online-stats');
      });
    }

    // Автоподписка
    socket.emit('subscribe-stats', 1000);

    return () => {
      socket.off('online-stats', handleStats);
      socket.off('online-stats-update', handleStats);
      socket.emit('unsubscribe-stats');
    };
  }, [socket]);

  return { stats, loading };
};