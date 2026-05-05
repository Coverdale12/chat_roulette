import { rouletteService } from '../../services/rouletteService.js';
import { ROULETTE_TYPES, userToRoom, activeRooms } from '../../utils/constants.js';

export function matchHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';
  const userId = socket.user?.id;
  const userCountry = socket.user?.country || 'unknown';

  // Поиск собеседника с указанием типа рулетки
  socket.on('find-partner', ({ rouletteType } = { rouletteType: ROULETTE_TYPES.INTERNATIONAL }) => {
    console.log(`🔍 ${username} (${userId}, ${userCountry}) ищет собеседника в рулетке: ${rouletteType}`);

    // Проверка валидности типа рулетки
    if (!Object.values(ROULETTE_TYPES).includes(rouletteType)) {
      socket.emit('error', { message: 'Invalid roulette type' });
      return;
    }

    // Проверка: не в чате ли уже
    if (userToRoom.has(socket.id)) {
      socket.emit('error', { message: 'Вы уже в чате' });
      return;
    }

    // Проверка: нет ли уже в очереди этого типа
    if (rouletteService.isUserInQueue(userId, rouletteType)) {
      socket.emit('error', { message: 'У вас уже есть активный поиск в другой вкладке' });
      return;
    }

    // Ищем партнера
    const partner = rouletteService.findPartner(userId, userCountry, rouletteType, socket.id);

    if (partner) {
      // Нашли партнера - удаляем его из очереди
      rouletteService.removeFromQueue(partner.id, rouletteType);
      
      // Создаем комнату
      const room = rouletteService.createRoom(socket, partner.socket, rouletteType);
      
      console.log(`✨ СОЗДАНА КОМНАТА (${rouletteType}): ${room.id}`);
      console.log(`   👤 ${username} (${userId}, ${userCountry})`);
      console.log(`   👤 ${partner.user.username} (${partner.userId}, ${partner.userCountry})`);

      // Уведомляем обоих участников
      io.to(socket.id).emit('chat-started', {
        roomId: room.id,
        rouletteType: rouletteType,
        partnerId: partner.id,
        partnerUserId: partner.userId,
        partner: partner.user,
        partnerCountry: partner.userCountry
      });

      io.to(partner.id).emit('chat-started', {
        roomId: room.id,
        rouletteType: rouletteType,
        partnerId: socket.id,
        partnerUserId: userId,
        partner: socket.user,
        partnerCountry: userCountry
      });

      // Отправляем обновленную статистику всем
      broadcastStats(io);
      
    } else {
      // Нет партнера - добавляем в очередь
      rouletteService.addToQueue(socket, rouletteType);
      
      const queueSize = rouletteService.getRouletteStats(rouletteType).waitingCount;
      
      socket.emit('waiting', {
        message: rouletteType === ROULETTE_TYPES.INTERNATIONAL 
          ? 'Поиск собеседника из другой страны...' 
          : 'Поиск собеседника из вашей страны...',
        rouletteType: rouletteType,
        queueSize: queueSize
      });
      
      console.log(`📝 ${username} добавлен в очередь ${rouletteType}. Всего в очереди: ${queueSize}`);
      
      // Отправляем обновленную статистику
      broadcastStats(io);
    }
  });

  // Отмена поиска
  socket.on('cancel-search', ({ rouletteType } = {}) => {
    let removed = false;
    
    if (rouletteType) {
      removed = rouletteService.removeFromQueue(socket.id, rouletteType);
    } else {
      // Удаляем из всех очередей
      Object.values(ROULETTE_TYPES).forEach(type => {
        if (rouletteService.removeFromQueue(socket.id, type)) removed = true;
      });
    }
    
    if (removed) {
      socket.emit('search-cancelled');
      console.log(`❌ ${username} отменил поиск`);
      broadcastStats(io);
    }
  });

  // Смена типа рулетки во время поиска
  socket.on('switch-roulette', ({ fromType, toType }) => {
    console.log(`🔄 ${username} переключается с ${fromType} на ${toType}`);
    
    // Удаляем из старой очереди
    rouletteService.removeFromQueue(socket.id, fromType);
    
    // Запускаем поиск в новой рулетке
    socket.emit('find-partner', { rouletteType: toType });
  });

  // Выход из чата
  socket.on('leave-chat', () => {
    console.log(`🚪 ${username} выходит из чата`);

    const roomId = userToRoom.get(socket.id);

    if (roomId) {
      const room = activeRooms.get(roomId);

      if (room) {
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;

        // Уведомляем партнера
        if (partnerSocket) {
          partnerSocket.emit('partner-left', {
            message: `${username} покинул чат`,
            rouletteType: room.type
          });
          
          // Автоматически запускаем поиск для партнера в той же рулетке
          partnerSocket.emit('auto-find', { rouletteType: room.type });
        }

        // Удаляем из комнаты
        socket.leave(roomId);
        if (partnerSocket) {
          partnerSocket.leave(roomId);
        }

        // Очищаем данные
        activeRooms.delete(roomId);
        userToRoom.delete(socket.id);
        if (partnerId) userToRoom.delete(partnerId);

        console.log(`  Комната ${roomId} закрыта`);
        
        // Отправляем обновленную статистику
        broadcastStats(io);
      } else {
        userToRoom.delete(socket.id);
      }
    }
  });
  
  // Функция для рассылки статистики
  function broadcastStats(io) {
    const stats = rouletteService.getAllStats();
    io.emit('stats-update', stats);
  }
}