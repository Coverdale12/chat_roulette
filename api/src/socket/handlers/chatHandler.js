import { userToRoom, activeRooms } from '../../utils/constants.js';

export function chatHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Обработка текстовых сообщений
  socket.on('message', ({ to, message, roomId }) => {
    console.log(`💬 Сообщение от ${username} к ${to}:`, message.substring(0, 50) + '...');

    // Валидация: пользователь должен быть в комнате
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      console.warn(`⚠️ ${username} пытается отправить сообщение не в своей комнате`);
      socket.emit('error', { message: 'Ошибка: вы не в этой комнате' });
      return;
    }

    const messageData = {
      id: Date.now().toString(),
      from: socket.id,
      fromUser: {
        id: socket.user.id,
        username: socket.user.username
      },
      text: message,
      timestamp: new Date().toISOString()
    };

    // Отправляем получателю
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('message', messageData);
      console.log(`✅ Сообщение доставлено ${to}`);
    } else {
      console.log(`❌ Получатель ${to} не найден`);
      socket.emit('error', { message: 'Собеседник отключился' });
    }

    // Отправляем подтверждение отправителю
    socket.emit('message-sent', messageData);
  });

  // Типизированные сообщения (печатает, эмодзи и т.д.)
  socket.on('chat-action', ({ to, action, roomId, data }) => {
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      return;
    }

    console.log(`🎭 ${username}: ${action}`);

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('chat-action', {
        from: socket.id,
        fromUser: {
          id: socket.user.id,
          username: socket.user.username
        },
        action,
        data,
        timestamp: new Date().toISOString()
      });
    }
  });
}