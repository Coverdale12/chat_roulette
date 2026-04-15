const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;  

const trustedDomens = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://localhost:4173'
];

// Настройка CORS
app.use(cors({
  origin: trustedDomens,
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());  // Для парсинга кук

// ========== MIDDLEWARE ДЛЯ ПРОВЕРКИ АВТОРИЗАЦИИ ==========

// Кеш для сессий (чтобы не дёргать Django на каждый запрос)
const sessionCache = new Map();

/**
 * Проверка сессии через Django
 */
async function verifySession(sessionId) {
  if (!sessionId) return null;
  
  // Проверяем кеш
  if (sessionCache.has(sessionId)) {
    const cached = sessionCache.get(sessionId);
    if (cached.expires > Date.now()) {
      return cached.data;
    }
    sessionCache.delete(sessionId);
  }
  
  try {
    const response = await axios.get('http://localhost:8000/api/check-auth/', {
      headers: { 
        'Cookie': `sessionid=${sessionId}`,
        'Content-Type': 'application/json'
      },
      timeout: 3000
    });
    
    if (response.data.isAuthenticated) {
      // Кешируем на 30 секунд
      sessionCache.set(sessionId, {
        data: response.data,
        expires: Date.now() + 30000
      });
      return response.data;
    }
    return null;
  } catch (error) {
    console.error('❌ Ошибка проверки сессии:', error.message);
    return null;
  }
}

/**
 * Middleware для проверки авторизации в HTTP запросах
 */
async function authMiddleware(req, res, next) {
  const sessionId = req.cookies.sessionid;
  
  if (!sessionId) {
    return res.status(401).json({ 
      error: 'Unauthorized', 
      message: 'Отсутствует сессия. Пожалуйста, авторизуйтесь.' 
    });
  }
  
  const auth = await verifySession(sessionId);
  
  if (!auth || !auth.isAuthenticated) {
    return res.status(401).json({ 
      error: 'Unauthorized', 
      message: 'Недействительная сессия. Пожалуйста, авторизуйтесь заново.' 
    });
  }
  
  req.user = auth.user;
  next();
}

// ========== ЗАЩИЩЁННЫЕ HTTP МАРШРУТЫ ==========

// Тестовый маршрут (открытый)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Получить информацию о текущем пользователе (защищённый)
app.get('/api/me', authMiddleware, (req, res) => {
  res.json({
    user: req.user,
    message: 'Вы авторизованы'
  });
});

// Создать комнату (защищённый)
app.post('/api/rooms', authMiddleware, (req, res) => {
  const roomId = Math.random().toString(36).substring(2, 10);
  
  res.json({
    roomId,
    message: 'Комната создана',
    user: req.user
  });
});

// ========== НАСТРОЙКА SOCKET.IO С АВТОРИЗАЦИЕЙ ==========

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: trustedDomens,
    methods: ['GET', 'POST'],
    credentials: true,
    transports: ['websocket', 'polling']
  },
  maxHttpBufferSize: 50 * 1024 * 1024,
  pingTimeout: 60000,
  pingInterval: 25000
});

// Middleware для авторизации WebSocket соединений
io.use(async (socket, next) => {
  // Пробуем получить sessionid из разных мест
  let sessionId = socket.handshake.auth.sessionId;  // из auth
  if (!sessionId && socket.handshake.headers.cookie) {
    const match = socket.handshake.headers.cookie.match(/sessionid=([^;]+)/);
    if (match) sessionId = match[1];
  }
  if (!sessionId && socket.handshake.query.sessionId) {
    sessionId = socket.handshake.query.sessionId;
  }
  
  if (!sessionId) {
    console.log(`❌ WebSocket подключение отклонено: нет sessionId`);
    return next(new Error('Authentication required: no session'));
  }
  
  const auth = await verifySession(sessionId);
  
  if (!auth || !auth.isAuthenticated) {
    console.log(`❌ WebSocket подключение отклонено: недействительная сессия`);
    return next(new Error('Authentication failed: invalid session'));
  }
  
  // Сохраняем информацию о пользователе в сокете
  socket.user = auth.user;
  socket.sessionId = sessionId;
  
  console.log(`✅ WebSocket авторизован: ${socket.user.username} (${socket.user.id})`);
  next();
});

// ========== ЛОГИКА ЧАТ-РУЛЕТКИ С ПРИВЯЗКОЙ К ПОЛЬЗОВАТЕЛЯМ ==========

// Очередь ожидающих пользователей (храним объекты с user)
const waitingUsers = [];
// Активные комнаты
const activeRooms = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 Пользователь подключился: ${socket.user.username} (${socket.id})`);
  
  socket.emit('connected', { 
    socketId: socket.id,
    user: socket.user
  });
  
  // Поиск собеседника
  socket.on('find-partner', async () => {
    console.log(`🔍 ${socket.user.username} ищет собеседника...`);
    
    if (waitingUsers.length > 0) {
      // Берем первого из очереди
      const partner = waitingUsers.shift();
      const roomId = `${socket.id}-${partner.id}`;
      
      console.log(`✨ Создана комната ${roomId} между ${socket.user.username} и ${partner.user.username}`);
      
      // Создаем комнату
      socket.join(roomId);
      partner.socket.join(roomId);
      
      // Сохраняем информацию о комнате
      activeRooms.set(socket.id, { 
        roomId, 
        partnerId: partner.id,
        partnerUser: partner.user
      });
      activeRooms.set(partner.id, { 
        roomId, 
        partnerId: socket.id,
        partnerUser: socket.user
      });
      
      // Уведомляем обоих участников
      io.to(socket.id).emit('chat-started', {
        roomId,
        partnerId: partner.id,
        partner: partner.user
      });
      
      io.to(partner.id).emit('chat-started', {
        roomId,
        partnerId: socket.id,
        partner: socket.user
      });
      
    } else {
      // Добавляем в очередь ожидания
      waitingUsers.push({
        id: socket.id,
        socket: socket,
        user: socket.user
      });
      socket.emit('waiting', { 
        message: 'Ожидание собеседника...',
        position: waitingUsers.length
      });
      console.log(`📝 ${socket.user.username} добавлен в очередь. Всего ожидают: ${waitingUsers.length}`);
    }
  });
  
  // Отмена поиска
  socket.on('cancel-search', () => {
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      socket.emit('search-cancelled');
      console.log(`❌ ${socket.user.username} отменил поиск`);
    }
  });
  
  // Передача WebRTC сигналов
  socket.on('signal', ({ to, signal }) => {
    const roomInfo = activeRooms.get(socket.id);
    if (!roomInfo || roomInfo.partnerId !== to) {
      console.warn(`⚠️ ${socket.user.username} пытается отправить сигнал не в свою комнату`);
      return;
    }
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('signal', {
        from: socket.id,
        fromUser: socket.user,
        signal: signal
      });
      console.log(`✅ Сигнал отправлен от ${socket.user.username} к ${roomInfo.partnerUser?.username || to}`);
    } else {
      console.log(`❌ Сокет ${to} не найден`);
    }
  });
  
  // Выход из чата
  socket.on('leave-chat', () => {
    console.log(`🚪 ${socket.user.username} выходит из чата`);
    
    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { roomId, partnerId, partnerUser } = roomInfo;
      
      // Уведомляем партнера
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner-left', {
          message: `${socket.user.username} покинул чат`
        });
      }
      
      // Удаляем из комнаты
      socket.leave(roomId);
      if (partnerSocket) {
        partnerSocket.leave(roomId);
      }
      
      // Очищаем данные
      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
      
      console.log(`  Комната ${roomId} закрыта`);
    }
  });
  
  // Обработка сообщений
  socket.on('message', ({ to, message, roomId }) => {
    const roomInfo = activeRooms.get(socket.id);
    
    if (!roomInfo || roomInfo.roomId !== roomId || roomInfo.partnerId !== to) {
      console.warn(`⚠️ ${socket.user.username} пытается отправить сообщение в неверную комнату`);
      socket.emit('error', { message: 'Неверная комната' });
      return;
    }
    
    const messageData = {
      id: Date.now().toString(),
      from: socket.id,
      fromUser: {
        id: socket.user.id,
        username: socket.user.username
      },
      text: message,
      timestamp: new Date().toISOString()
    };
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('message', messageData);
      console.log(`💬 Сообщение от ${socket.user.username} к ${roomInfo.partnerUser?.username}`);
    }
    
    socket.emit('message-sent', messageData);
  });
  
  // Типизированное сообщение
  socket.on('chat-action', ({ to, action, roomId, data }) => {
    const roomInfo = activeRooms.get(socket.id);
    if (!roomInfo || roomInfo.roomId !== roomId) return;
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('chat-action', {
        from: socket.id,
        fromUser: {
          id: socket.user.id,
          username: socket.user.username
        },
        action,
        data,
        timestamp: new Date().toISOString()
      });
    }
  });
  
  // Пересылка файла
  socket.on('file-transfer', ({ to, fileData, fileName, fileType, fileSize }) => {
    const roomInfo = activeRooms.get(socket.id);
    if (!roomInfo || roomInfo.partnerId !== to) return;
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('file-transfer', {
        from: socket.id,
        fromUser: {
          id: socket.user.id,
          username: socket.user.username
        },
        fileData: fileData,
        fileName: fileName,
        fileType: fileType,
        fileSize: fileSize,
        timestamp: new Date().toISOString()
      });
      console.log(`📁 Файл от ${socket.user.username}: ${fileName}`);
    } else {
      socket.emit('file-error', { message: 'Собеседник отключился' });
    }
  });
  
  // Отключение пользователя
  socket.on('disconnect', (reason) => {
    console.log(`❌ ${socket.user?.username || 'Unknown'} отключился: ${reason}`);
    
    // Удаляем из очереди ожидания
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      console.log(`  Удален из очереди, осталось: ${waitingUsers.length}`);
    }
    
    // Обрабатываем активный чат
    const roomInfo = activeRooms.get(socket.id);
    if (roomInfo) {
      const { partnerId, partnerUser } = roomInfo;
      
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.emit('partner-left', {
          message: `${socket.user?.username} отключился`
        });
      }
      
      activeRooms.delete(socket.id);
      activeRooms.delete(partnerId);
    }
  });
});

// Запуск сервера
server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  🚀 Node.js сервер запущен!
  📡 Порт: ${PORT}
  🌐 HTTP: http://localhost:${PORT}
  🔌 WebSocket: ws://localhost:${PORT}
  🔐 Авторизация: включена (через Django)
  `);
});

server.on('error', (error) => {
  console.error('❌ Ошибка сервера:', error);
});