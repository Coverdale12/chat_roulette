import { userToRoom, activeRooms } from '../../utils/constants.js';

export function signalHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Передача WebRTC сигналов
  socket.on('signal', ({ to, signal }) => {
    const roomId = userToRoom.get(socket.id);

    if (!roomId) {
      console.log(`⚠️ ${username} не в комнате, но пытается отправить сигнал`);
      return;
    }

    const room = activeRooms.get(roomId);
    if (!room || !room.participants.includes(to)) {
      console.log(`⚠️ ${username} пытается отправить сигнал не своему партнеру`);
      return;
    }

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('signal', {
        from: socket.id,
        fromUser: socket.user,
        signal: signal
      });
      console.log(`✅ Сигнал отправлен от ${username} к ${to}`);
    } else {
      console.log(`❌ Сокет ${to} не найден`);
    }
  });
}