import { ROULETTE_TYPES, waitingUsers, activeRooms, userToRoom } from '../utils/constants.js';

class RouletteService {
  // Поиск партнера в зависимости от типа рулетки
  // Поиск партнера в зависимости от типа рулетки
  findPartner(userId, userCountry, rouletteType, currentSocketId) {
    let queue = waitingUsers[rouletteType];

    if (rouletteType === ROULETTE_TYPES.INTERNATIONAL) {
      // Для международной: можно соединять с любым, но приоритет разным странам
      // Сначала ищем из другой страны
      let partner = queue.find(u => u.userId !== userId && u.userCountry !== userCountry);

      // Если нет из другой страны, ищем из любой (кроме себя)
      if (!partner) {
        partner = queue.find(u => u.userId !== userId);
        if (partner) {
          console.log(`⚠️ Международная рулетка: соединение с пользователем из той же страны (${userCountry})`);
        }
      }

      return partner;
    }
    else if (rouletteType === ROULETTE_TYPES.NATIONAL) {
      // Для национальной: только из той же страны
      return queue.find(u => u.userId !== userId && u.userCountry === userCountry);
    }

    return null;
  }

  // Проверка, есть ли пользователь уже в очереди
  isUserInQueue(userId, rouletteType) {
    return waitingUsers[rouletteType].some(u => u.userId === userId);
  }

  // Добавление пользователя в очередь
  addToQueue(socket, rouletteType) {
    const queue = waitingUsers[rouletteType];

    // Удаляем если уже был
    const existingIndex = queue.findIndex(u => u.id === socket.id);
    if (existingIndex !== -1) {
      queue.splice(existingIndex, 1);
    }

    const userData = {
      id: socket.id,
      socket: socket,
      user: socket.user,
      userId: socket.user.id,
      userCountry: socket.user.country || 'unknown', // Предполагаем что у пользователя есть поле country
      joinedAt: Date.now()
    };

    queue.push(userData);
    return userData;
  }

  // Удаление пользователя из очереди
  removeFromQueue(socketId, rouletteType) {
    const queue = waitingUsers[rouletteType];
    const index = queue.findIndex(u => u.id === socketId);
    if (index !== -1) {
      queue.splice(index, 1);
      return true;
    }
    return false;
  }

  // Создание комнаты для двух пользователей
  createRoom(socket1, socket2, rouletteType) {
    const roomId = `${rouletteType}_${socket1.id}_${socket2.id}_${Date.now()}`;

    socket1.join(roomId);
    socket2.join(roomId);

    const roomData = {
      id: roomId,
      type: rouletteType,
      participants: [socket1.id, socket2.id],
      users: [socket1.user.id, socket2.user.id],
      countries: [socket1.user.country, socket2.user.country],
      createdAt: Date.now()
    };

    activeRooms.set(roomId, roomData);
    userToRoom.set(socket1.id, roomId);
    userToRoom.set(socket2.id, roomId);

    return roomData;
  }

  // Получение статистики по конкретной рулетке
  getRouletteStats(rouletteType) {
    const queue = waitingUsers[rouletteType];
    const uniqueUsers = new Map();

    queue.forEach(user => {
      if (!uniqueUsers.has(user.userId)) {
        uniqueUsers.set(user.userId, user);
      }
    });

    // Подсчет комнат этого типа
    const roomsOfType = Array.from(activeRooms.values()).filter(
      room => room.type === rouletteType
    );

    const usersInRooms = new Set();
    roomsOfType.forEach(room => {
      room.users.forEach(userId => {
        usersInRooms.add(userId);
      });
    });

    return {
      waitingCount: uniqueUsers.size,
      activeRoomsCount: roomsOfType.length,
      usersInChat: usersInRooms.size,
      totalOnline: uniqueUsers.size + usersInRooms.size
    };
  }

  // Получение всех статистик
  getAllStats() {
    return {
      international: this.getRouletteStats(ROULETTE_TYPES.INTERNATIONAL),
      national: this.getRouletteStats(ROULETTE_TYPES.NATIONAL)
    };
  }

  // Очистка всех данных пользователя
  clearUserData(socketId, userId) {
    // Очищаем из всех очередей
    Object.values(ROULETTE_TYPES).forEach(type => {
      this.removeFromQueue(socketId, type);
    });

    // Очищаем из комнат
    const roomId = userToRoom.get(socketId);
    if (roomId) {
      const room = activeRooms.get(roomId);
      if (room) {
        const partnerId = room.participants.find(id => id !== socketId);
        userToRoom.delete(partnerId);
        activeRooms.delete(roomId);
      }
      userToRoom.delete(socketId);
    }
  }
}

export const rouletteService = new RouletteService();