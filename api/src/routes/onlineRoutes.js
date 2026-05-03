import express from 'express';
import { rouletteService } from '../services/rouletteService.js';
import { waitingUsers, activeRooms, ROULETTE_TYPES } from '../utils/constants.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Получение статистики по всем рулеткам
router.get('/api/online/stats', authMiddleware, (req, res) => {
  const stats = rouletteService.getAllStats();
  
  res.json({
    international: stats.international,
    national: stats.national,
    total: {
      online: stats.international.totalOnline + stats.national.totalOnline,
      waiting: stats.international.waitingCount + stats.national.waitingCount,
      inChat: stats.international.usersInChat + stats.national.usersInChat,
      rooms: stats.international.activeRoomsCount + stats.national.activeRoomsCount
    },
    timestamp: new Date().toISOString()
  });
});

// Получение статистики по конкретному типу рулетки
router.get('/api/online/stats/:type', authMiddleware, (req, res) => {
  const { type } = req.params;
  
  if (!Object.values(ROULETTE_TYPES).includes(type)) {
    return res.status(400).json({ error: 'Invalid roulette type' });
  }
  
  const stats = rouletteService.getRouletteStats(type);
  
  // Добавляем детали
  const queue = waitingUsers[type];
  const uniqueUsers = new Map();
  queue.forEach(user => {
    if (!uniqueUsers.has(user.userId)) {
      uniqueUsers.set(user.userId, user);
    }
  });
  
  const roomsOfType = Array.from(activeRooms.values()).filter(
    room => room.type === type
  );
  
  res.json({
    ...stats,
    details: {
      waitingUsers: Array.from(uniqueUsers.values()).map(u => ({
        userId: u.userId,
        username: u.user.username,
        country: u.userCountry,
        waitTime: Date.now() - u.joinedAt
      })),
      activeRooms: roomsOfType.map(room => ({
        roomId: room.id,
        participants: room.participants.map(participantId => {
          const socket = global.io?.sockets.sockets.get(participantId);
          return socket ? {
            id: socket.user.id,
            username: socket.user.username,
            country: socket.user.country
          } : null;
        }),
        duration: Date.now() - room.createdAt
      }))
    },
    timestamp: new Date().toISOString()
  });
});

// Получение очереди по типу рулетки
router.get('/api/online/queue/:type', authMiddleware, (req, res) => {
  const { type } = req.params;
  
  if (!Object.values(ROULETTE_TYPES).includes(type)) {
    return res.status(400).json({ error: 'Invalid roulette type' });
  }
  
  const queue = waitingUsers[type];
  const uniqueUsers = [];
  const seenUserIds = new Set();
  
  queue.forEach(user => {
    if (!seenUserIds.has(user.userId)) {
      seenUserIds.add(user.userId);
      uniqueUsers.push({
        userId: user.userId,
        username: user.user.username,
        country: user.userCountry,
        joinedAt: user.joinedAt,
        waitTime: Date.now() - user.joinedAt
      });
    }
  });
  
  res.json({
    rouletteType: type,
    queueSize: uniqueUsers.length,
    waitingUsers: uniqueUsers,
    countriesDistribution: uniqueUsers.reduce((acc, user) => {
      acc[user.country] = (acc[user.country] || 0) + 1;
      return acc;
    }, {}),
    timestamp: new Date().toISOString()
  });
});

// Получение активных комнат по типу
router.get('/api/online/rooms/:type', authMiddleware, (req, res) => {
  const { type } = req.params;
  
  if (!Object.values(ROULETTE_TYPES).includes(type)) {
    return res.status(400).json({ error: 'Invalid roulette type' });
  }
  
  const rooms = Array.from(activeRooms.values())
    .filter(room => room.type === type)
    .map(room => ({
      roomId: room.id,
      participants: room.participants.length,
      countries: room.countries,
      createdAt: room.createdAt,
      duration: Date.now() - room.createdAt
    }));
  
  res.json({
    rouletteType: type,
    activeRoomsCount: rooms.length,
    rooms: rooms,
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
  
  const participants = room.participants.map(participantId => {
    const socket = global.io?.sockets.sockets.get(participantId);
    return socket ? {
      id: socket.user.id,
      username: socket.user.username,
      country: socket.user.country
    } : null;
  }).filter(p => p);
  
  res.json({
    roomId: room.id,
    type: room.type,
    participants: participants,
    countries: room.countries,
    createdAt: room.createdAt,
    duration: Date.now() - room.createdAt
  });
});

export default router;