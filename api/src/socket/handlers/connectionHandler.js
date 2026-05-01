import { waitingUsers, userToRoom, activeRooms } from '../../utils/constants.js';

export function connectionHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Отправляем подтверждение подключения
  socket.emit('connected', {
    socketId: socket.id,
    user: socket.user
  });

  // Отключение пользователя
  socket.on('disconnect', (reason) => {
    console.log(`❌ ${username} отключился: ${reason}`);
    
    // Удаляем из очереди
    const queueIndex = waitingUsers.findIndex(u => u.id === socket.id);
    if (queueIndex !== -1) {
      waitingUsers.splice(queueIndex, 1);
    }
    
    // Обрабатываем активный чат
    const roomId = userToRoom.get(socket.id);
    if (roomId) {
      const room = activeRooms.get(roomId);
      if (room) {
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;
        
        if (partnerSocket) {
          partnerSocket.emit('partner-left', { 
            message: `${username} отключился` 
          });
          userToRoom.delete(partnerId);
        }
        
        activeRooms.delete(roomId);
      }
      userToRoom.delete(socket.id);
    }
  });
}