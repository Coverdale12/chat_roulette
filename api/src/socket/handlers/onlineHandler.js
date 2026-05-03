import { rouletteService } from '../../services/rouletteService.js';
import { activeRooms } from '../../utils/constants.js';

export function onlineHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Получение статистики онлайна с разбивкой по типам рулеток
  socket.on('get-online-stats', () => {
    const stats = rouletteService.getAllStats();
    
    const response = {
      ...stats,
      totalOnline: stats.international.totalOnline + stats.national.totalOnline,
      timestamp: new Date().toISOString()
    };
    
    socket.emit('online-stats', response);
    console.log(`📊 ${username} запросил статистику:`, response);
  });

  // Подписка на обновления статистики
  let statsInterval = null;

  socket.on('subscribe-stats', (interval = 5000) => {
    if (statsInterval) {
      clearInterval(statsInterval);
    }

    const initialStats = rouletteService.getAllStats();
    socket.emit('online-stats-update', initialStats);

    statsInterval = setInterval(() => {
      if (socket.connected) {
        const stats = rouletteService.getAllStats();
        socket.emit('online-stats-update', stats);
      } else {
        clearInterval(statsInterval);
      }
    }, interval);

    console.log(`📡 ${username} подписался на обновления статистики (${interval}ms)`);
  });

  socket.on('unsubscribe-stats', () => {
    if (statsInterval) {
      clearInterval(statsInterval);
      statsInterval = null;
      console.log(`🔕 ${username} отписался от обновлений статистики`);
    }
  });

  // Получение стран в текущей очереди
  socket.on('get-queue-countries', ({ rouletteType }) => {
    const { waitingUsers } = require('../../utils/constants.js');
    const queue = waitingUsers[rouletteType];
    
    const countries = new Map();
    queue.forEach(user => {
      if (!countries.has(user.userCountry)) {
        countries.set(user.userCountry, {
          country: user.userCountry,
          count: 0,
          users: []
        });
      }
      const countryData = countries.get(user.userCountry);
      countryData.count++;
      countryData.users.push({
        username: user.user.username,
        joinedAt: user.joinedAt
      });
    });
    
    socket.emit('queue-countries', {
      rouletteType,
      countries: Array.from(countries.values()),
      totalInQueue: queue.length
    });
  });

  socket.on('disconnect', () => {
    if (statsInterval) {
      clearInterval(statsInterval);
      statsInterval = null;
    }
  });
}