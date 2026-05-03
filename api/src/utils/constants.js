// Типы рулеток
export const ROULETTE_TYPES = {
  INTERNATIONAL: 'international', // Разные страны
  NATIONAL: 'national'           // Одинаковые страны
};

// Хранилища для разных типов очередей
export const waitingUsers = {
  [ROULETTE_TYPES.INTERNATIONAL]: [], // Очередь для международной рулетки
  [ROULETTE_TYPES.NATIONAL]: []       // Очередь для национальной рулетки
};

export const activeRooms = new Map(); // roomId -> данные комнаты
export const userToRoom = new Map();  // socket.id -> roomId