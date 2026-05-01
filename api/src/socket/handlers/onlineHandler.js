import { waitingUsers, activeRooms, userToRoom } from '../../utils/constants.js';

export function onlineHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Получение статистики онлайна
  const getOnlineStats = () => {
    // Уникальные пользователи в очередях (без дубликатов по userId)
    const uniqueWaitingUsers = new Map();
    waitingUsers.forEach(user => {
      if (!uniqueWaitingUsers.has(user.userId)) {
        uniqueWaitingUsers.set(user.userId, user);
      }
    });

    // Уникальные пользователи в комнатах
    const uniqueUsersInRooms = new Set();
    activeRooms.forEach(room => {
      room.users.forEach(userId => {
        uniqueUsersInRooms.add(userId);
      });
    });

    // Все уникальные онлайн пользователи
    const allOnlineUsers = new Set([
      ...uniqueWaitingUsers.keys(),
      ...uniqueUsersInRooms
    ]);

    return {
      totalOnline: allOnlineUsers.size,
      waitingCount: uniqueWaitingUsers.size,
      inChatCount: uniqueUsersInRooms.size,
      activeRoomsCount: activeRooms.size,
      timestamp: new Date().toISOString()
    };
  };

  // Отправка статистики текущему сокету
  socket.on('get-online-stats', () => {
    const stats = getOnlineStats();
    socket.emit('online-stats', stats);
    console.log(`📊 ${username} запросил статистику:`, stats);
  });

  // Отправка статистики всем (только для админов, опционально)
  socket.on('get-global-stats', () => {
    // Проверка на админа (если есть такое поле в user)
    if (socket.user?.isAdmin) {
      const stats = getOnlineStats();
      io.emit('global-stats', stats);
      console.log(`🌍 Админ ${username} запросил глобальную статистику`);
    } else {
      socket.emit('error', { message: 'Access denied' });
    }
  });

  // Периодическая рассылка статистики всем подключенным клиентам
  let statsInterval = null;

  socket.on('subscribe-stats', (interval = 5000) => {
    // Очищаем предыдущий интервал если есть
    if (statsInterval) {
      clearInterval(statsInterval);
    }

    // Отправляем сразу текущую статистику
    const initialStats = getOnlineStats();
    socket.emit('online-stats-update', initialStats);

    // Запускаем периодическую отправку
    statsInterval = setInterval(() => {
      if (socket.connected) {
        const stats = getOnlineStats();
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

  // При отключении очищаем интервал
  socket.on('disconnect', () => {
    if (statsInterval) {
      clearInterval(statsInterval);
      statsInterval = null;
    }
  });
}