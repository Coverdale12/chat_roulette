import { rouletteService } from '../../services/rouletteService.js';
import { userToRoom, activeRooms } from '../../utils/constants.js';

export function connectionHandlers(io, socket) {
  const username = socket.user?.username || 'Unknown';

  // Отправляем подтверждение подключения с информацией о стране
  socket.emit('connected', {
    socketId: socket.id,
    user: socket.user,
    country: socket.user?.country || 'unknown',
    availableRoulettes: ['international', 'national']
  });

  // Отключение пользователя
  socket.on('disconnect', (reason) => {
    console.log(`❌ ${username} отключился: ${reason}`);
    
    // Очищаем все данные пользователя
    rouletteService.clearUserData(socket.id, socket.user?.id);
    
    // Отправляем обновленную статистику всем
    const stats = rouletteService.getAllStats();
    io.emit('stats-update', stats);
  });
}