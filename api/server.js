const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Очередь ожидающих пользователей
const waitingUsers = [];
// Активные комнаты
const activeRooms = new Map();

io.on('connection', (socket) => {
  console.log('Пользователь подключился:', socket.id);

  // Поиск собеседника
  socket.on('find-partner', () => {
    console.log('Поиск партнера для:', socket.id);
    
    if (waitingUsers.length > 0) {
      // Берем первого из очереди
      const partner = waitingUsers.shift();
      const roomId = `${socket.id}-${partner.id}`;
      
      // Создаем комнату
      socket.join(roomId);
      partner.socket.join(roomId);
      
      // Сохраняем информацию о комнате
      activeRooms.set(socket.id, { roomId, partnerId: partner.id });
      activeRooms.set(partner.id, { roomId, partnerId: socket.id });
      
      // Уведомляем обоих о начале видеочата
      io.to(roomId).emit('chat-started', { roomId });
      
      console.log('Комната создана:', roomId);
    } else {
      // Добавляем в очередь ожидания
      waitingUsers.push({
        id: socket.id,
        socket: socket
      });
      socket.emit('waiting');
      console.log('Добавлен в очередь:', socket.id);
    }
  });

  // Передача WebRTC сигналов
  socket.on('signal', ({ to, signal }) => {
    console.log('Сигнал от', socket.id, 'к', to);
    io.to(to).emit('signal', {
      from: socket.id,
      signal: signal
    });
  });

  // Выход из чата
  socket.on('leave-chat', () => {
    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { roomId, partnerId } = roomInfo;
      
      // Уведомляем партнера
      io.to(partnerId).emit('partner-left');
      
      // Удаляем из комнаты
      socket.leave(roomId);
      io.sockets.sockets.get(partnerId)?.leave(roomId);
      
      // Очищаем данные
      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
      
      console.log('Чат завершен:', roomId);
    }
  });

  // Отключение пользователя
  socket.on('disconnect', () => {
    console.log('Пользователь отключился:', socket.id);
    
    // Удаляем из очереди ожидания
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) waitingUsers.splice(index, 1);
    
    // Обрабатываем активный чат
    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { partnerId } = roomInfo;
      io.to(partnerId).emit('partner-left');
      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
