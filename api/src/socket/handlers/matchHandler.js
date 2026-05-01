import { waitingUsers, activeRooms, userToRoom } from '../../utils/constants.js';

export function matchHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';
  const userId = socket.user?.id;

  // Поиск собеседника
  socket.on('find-partner', () => {
    console.log(`🔍 ${username} (${userId}) ищет собеседника...`);

    // Проверка: не в чате ли уже
    if (userToRoom.has(socket.id)) {
      socket.emit('error', { message: 'Вы уже в чате' });
      return;
    }

    // Проверка: нет ли уже другой вкладки этого пользователя в очереди
    const userInQueue = waitingUsers.some(u => u.userId === userId);
    if (userInQueue) {
      socket.emit('error', { message: 'У вас уже есть активный поиск в другой вкладке' });
      return;
    }

    // Удаляем текущий сокет из очереди
    const existingIndex = waitingUsers.findIndex(u => u.id === socket.id);
    if (existingIndex !== -1) {
      waitingUsers.splice(existingIndex, 1);
    }

    // Ищем партнера с ДРУГИМ userId
    const partnerIndex = waitingUsers.findIndex(u => u.userId !== userId);

    if (partnerIndex !== -1) {
      // Нашли партнера
      const partner = waitingUsers[partnerIndex];
      waitingUsers.splice(partnerIndex, 1);

      const roomId = `${socket.id}-${partner.id}`;

      console.log(`✨ СОЗДАНА КОМНАТА: ${roomId}`);
      console.log(`   👤 ${username} (${userId})`);
      console.log(`   👤 ${partner.user.username} (${partner.userId})`);

      // Создаем комнату
      socket.join(roomId);
      partner.socket.join(roomId);

      // Сохраняем информацию о комнате
      activeRooms.set(roomId, {
        id: roomId,
        participants: [socket.id, partner.id],
        users: [userId, partner.userId],
        createdAt: Date.now()
      });

      userToRoom.set(socket.id, roomId);
      userToRoom.set(partner.id, roomId);

      // Уведомляем обоих участников
      io.to(socket.id).emit('chat-started', {
        roomId,
        partnerId: partner.id,
        partner: partner.user
      });

      io.to(partner.id).emit('chat-started', {
        roomId,
        partnerId: socket.id,
        partner: socket.user
      });

    } else {
      // Нет партнера - добавляем в очередь
      waitingUsers.push({
        id: socket.id,
        socket: socket,
        user: socket.user,
        userId: userId,
        joinedAt: Date.now()
      });

      socket.emit('waiting', {
        message: 'Ожидание собеседника...',
        queueSize: waitingUsers.length
      });

      console.log(`📝 ${username} добавлен в очередь. Всего: ${waitingUsers.length}`);
    }
  });

  // Отмена поиска
  socket.on('cancel-search', () => {
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      socket.emit('search-cancelled');
      console.log(`❌ ${username} отменил поиск`);
    }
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
            message: `${username} покинул чат`
          });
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
      } else {
        userToRoom.delete(socket.id);
      }
    }
  });
}