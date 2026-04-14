const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const PORT = 3000;

const trustedDomens = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://localhost:4173'
]

// Настройка CORS
app.use(cors({
  origin: trustedDomens,
  credentials: true
}));

app.use(express.json());

// Тестовый маршрут
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const server = http.createServer(app);

// Настройка Socket.IO
const io = new Server(server, {
  cors: {
    origin: trustedDomens,
    methods: ['GET', 'POST'],
    credentials: true,
    transports: ['websocket', 'polling']
  },
  maxHttpBufferSize: 50 * 1024 * 1024, // 50MB для файлов
  pingTimeout: 60000,
  pingInterval: 25000
});

// Очередь ожидающих пользователей
const waitingUsers = [];
// Активные комнаты
const activeRooms = new Map();

io.on('connection', (socket) => {


  socket.emit('connected', { socketId: socket.id });

  // Поиск собеседника
  socket.on('find-partner', () => {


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

      // Уведомляем обоих участников
      io.to(socket.id).emit('chat-started', {
        roomId,
        partnerId: partner.id
      });

      io.to(partner.id).emit('chat-started', {
        roomId,
        partnerId: socket.id
      });

    } else {
      // Добавляем в очередь ожидания
      waitingUsers.push({
        id: socket.id,
        socket: socket
      });
      socket.emit('waiting');
    }
  });

  // Передача WebRTC сигналов
  socket.on('signal', ({ to, signal }) => {


    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('signal', {
        from: socket.id,
        signal: signal
      });
      console.log(`✅ Сигнал отправлен ${to}`);
    } else {
      console.log(`❌ Сокет ${to} не найден`);
    }
  });
  // Выход из чата
  socket.on('leave-chat', () => {
    console.log(`🚪 Выход из чата: ${socket.id}`);

    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { roomId, partnerId } = roomInfo;

      console.log(`  Покидаем комнату ${roomId}, партнер: ${partnerId}`);

      // Уведомляем партнера
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner-left');
      }

      // Удаляем из комнаты
      socket.leave(roomId);
      if (partnerSocket) {
        partnerSocket.leave(roomId);
      }

      // Очищаем данные
      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
    }
  });
  // Отключение пользователя
  socket.on('disconnect', (reason) => {
    console.log(`❌ Пользователь отключился: ${socket.id}, причина: ${reason}`);

    // Удаляем из очереди ожидания
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      console.log(`  Удален из очереди, осталось: ${waitingUsers.length}`);
    }

    // Обрабатываем активный чат
    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { partnerId } = roomInfo;
      console.log(`  Был в чате с ${partnerId}, уведомляем партнера`);

      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner-left');
      }

      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
    }
  });
  // Обработка сообщений
  socket.on('message', ({ to, message, roomId }) => {
    console.log(`💬 Message from ${socket.id} to ${to}:`, message.substring(0, 50) + '...');

    // Валидация: пользователь должен быть в комнате
    const roomInfo = activeRooms.get(socket.id);
    if (!roomInfo || roomInfo.roomId !== roomId) {
      console.warn(`⚠️ User ${socket.id} tried to send message to invalid room`);
      return;
    }

    const messageData = {
      id: Date.now().toString(),
      from: socket.id,
      text: message,
      timestamp: new Date().toISOString()
    };

    // Отправляем получателю
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('message', messageData);
      console.log(`✅ Message delivered to ${to}`);
    }

    // 🔄 Опционально: отправляем подтверждение отправителю (для истории)
    socket.emit('message-sent', messageData);
  });
  // 📝 НОВЫЙ: Типизированное сообщение (для расширенных функций)
  socket.on('chat-action', ({ to, action, roomId, data }) => {
    // action: 'typing' | 'stopped-typing' | 'emoji' | 'file-request'
    console.log(`🎭 Chat action from ${socket.id}:`, action);

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('chat-action', {
        from: socket.id,
        action,
        data,
        timestamp: new Date().toISOString()
      });
    }
  });
  // 📁 ПЕРЕСЫЛКА ФАЙЛА (минималистично)
  socket.on('file-transfer', ({ to, fileData, fileName, fileType, fileSize }) => {
    console.log(`📁 Файл от ${socket.id} к ${to}: ${fileName} (${fileSize} bytes)`);

    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('file-transfer', {
        from: socket.id,
        fileData: fileData, // base64 или ArrayBuffer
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

});

// Запуск сервера
server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  🚀 Сервер запущен!
  📡 Порт: ${PORT}
  🌐 URL: http://localhost:${PORT}
  🔌 WebSocket: ws://localhost:${PORT}
  📁 Поддержка файлов: до 50MB
  `);
});

server.on('error', (error) => {
  console.error('❌ Ошибка сервера:', error);
});
