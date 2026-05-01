import { userToRoom } from '../../utils/constants.js';

export function fileTransferHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Пересылка файлов
  socket.on('file-transfer', ({ to, fileData, fileName, fileType, fileSize, roomId }) => {
    console.log(`📁 Файл от ${username} к ${to}: ${fileName} (${fileSize} bytes)`);

    // Валидация: пользователь должен быть в комнате
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || (roomId && currentRoomId !== roomId)) {
      console.warn(`⚠️ ${username} пытается отправить файл не в своей комнате`);
      socket.emit('file-error', { message: 'Ошибка: вы не в комнате' });
      return;
    }

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('file-transfer', {
        from: socket.id,
        fromUser: {
          id: socket.user.id,
          username: socket.user.username
        },
        fileData: fileData,
        fileName: fileName,
        fileType: fileType,
        fileSize: fileSize,
        timestamp: new Date().toISOString()
      });
      console.log(`✅ Файл отправлен ${to}`);
    } else {
      console.log(`❌ Получатель ${to} не найден`);
      socket.emit('file-error', { message: 'Собеседник отключился' });
    }
  });

  // Запрос на передачу файла
  socket.on('request-file', ({ to, fileId, roomId }) => {
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      return;
    }

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('file-requested', {
        from: socket.id,
        fromUser: socket.user,
        fileId: fileId,
        timestamp: new Date().toISOString()
      });
    }
  });
}