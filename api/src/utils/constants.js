// Хранилища для менеджмента комнат (экспортируем как синглтоны)
export const waitingUsers = [];      // Очередь ожидания
export const activeRooms = new Map(); // Активные комнаты (roomId -> данные комнаты)
export const userToRoom = new Map();  // socket.id -> roomId (для быстрого поиска)