import express from 'express';
import { waitingUsers, activeRooms } from '../utils/constants.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Получение статистики онлайна (защищенный роут)
router.get('/api/online/stats', authMiddleware, (req, res) => {
  // Уникальные пользователи в очередях
  const uniqueWaitingUsers = new Map();
  waitingUsers.forEach(user => {
    if (!uniqueWaitingUsers.has(user.userId)) {
      uniqueWaitingUsers.set(user.userId, user);
    }
  });

  // Уникальные пользователи в комнатах
  const uniqueUsersInRooms = new Set();
  activeRooms.forEach(room => {
    room.users.forEach(userId => {
      uniqueUsersInRooms.add(userId);
    });
  });

  // Все уникальные онлайн пользователи
  const allOnlineUsers = new Set([
    ...uniqueWaitingUsers.keys(),
    ...uniqueUsersInRooms
  ]);

  const stats = {
    totalOnline: allOnlineUsers.size,
    waitingCount: uniqueWaitingUsers.size,
    inChatCount: uniqueUsersInRooms.size,
    activeRoomsCount: activeRooms.size,
    details: {
      waitingUsersList: Array.from(uniqueWaitingUsers.values()).map(u => ({
        userId: u.userId,
        username: u.user.username,
        joinedAt: u.joinedAt
      })),
      activeRoomsList: Array.from(activeRooms.values()).map(room => ({
        roomId: room.id,
        participants: room.participants.length,
        createdAt: room.createdAt,
        duration: Date.now() - room.createdAt
      }))
    },
    timestamp: new Date().toISOString()
  };

  res.json(stats);
});

// Упрощенная статистика (без деталей, для всех авторизованных)
router.get('/api/online/summary', authMiddleware, (req, res) => {
  const uniqueWaitingUsers = new Map();
  waitingUsers.forEach(user => {
    if (!uniqueWaitingUsers.has(user.userId)) {
      uniqueWaitingUsers.set(user.userId, user);
    }
  });

  const uniqueUsersInRooms = new Set();
  activeRooms.forEach(room => {
    room.users.forEach(userId => {
      uniqueUsersInRooms.add(userId);
    });
  });

  res.json({
    totalOnline: uniqueWaitingUsers.size + uniqueUsersInRooms.size,
    waitingCount: uniqueWaitingUsers.size,
    inChatCount: uniqueUsersInRooms.size,
    activeRoomsCount: activeRooms.size,
    timestamp: new Date().toISOString()
  });
});

// Получение информации о конкретной комнате
router.get('/api/online/room/:roomId', authMiddleware, (req, res) => {
  const { roomId } = req.params;
  const room = activeRooms.get(roomId);

  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  res.json({
    roomId: room.id,
    participants: room.participants.length,
    users: room.users,
    createdAt: room.createdAt,
    duration: Date.now() - room.createdAt
  });
});

// Получение очереди ожидания
router.get('/api/online/waiting-queue', authMiddleware, (req, res) => {
  const uniqueWaitingUsers = [];
  const seenUserIds = new Set();

  waitingUsers.forEach(user => {
    if (!seenUserIds.has(user.userId)) {
      seenUserIds.add(user.userId);
      uniqueWaitingUsers.push({
        userId: user.userId,
        username: user.user.username,
        joinedAt: user.joinedAt,
        waitTime: Date.now() - user.joinedAt
      });
    }
  });

  res.json({
    queueSize: uniqueWaitingUsers.length,
    waitingUsers: uniqueWaitingUsers,
    timestamp: new Date().toISOString()
  });
});

export default router;