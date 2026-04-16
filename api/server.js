const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000; // Изменил на 3001, чтобы не конфликтовать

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
app.use(cookieParser());

// Кеш для сессий
const sessionCache = new Map();

async function verifySession(sessionId) {
  if (!sessionId) return null;
  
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

// Middleware для HTTP
async function authMiddleware(req, res, next) {
  const sessionId = req.cookies.sessionid;
  
  if (!sessionId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const auth = await verifySession(sessionId);
  
  if (!auth || !auth.isAuthenticated) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  req.user = auth.user;
  next();
}

// Тестовый маршрут (открытый)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Защищённый маршрут
app.get('/api/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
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

// ========== ХРАНИЛИЩА ==========
const waitingUsers = [];      // Очередь ожидания
const activeRooms = new Map(); // Активные комнаты (roomId -> данные комнаты)
const userToRoom = new Map();  // socket.id -> roomId (для быстрого поиска)

// Middleware авторизации WebSocket
io.use(async (socket, next) => {
  let sessionId = socket.handshake.auth.sessionId;
  if (!sessionId && socket.handshake.headers.cookie) {
    const match = socket.handshake.headers.cookie.match(/sessionid=([^;]+)/);
    if (match) sessionId = match[1];
  }
  
  if (!sessionId) {
    return next(new Error('Authentication required'));
  }
  
  const auth = await verifySession(sessionId);
  
  if (!auth || !auth.isAuthenticated) {
    return next(new Error('Authentication failed'));
  }
  
  socket.user = auth.user;
  socket.sessionId = sessionId;
  
  console.log(`✅ Авторизован: ${socket.user.username} (${socket.id})`);
  next();
});

io.on('connection', (socket) => {
  const username = socket.user?.username || 'Unknown';
  
  console.log(`🔌 Подключился: ${username} (${socket.id})`);
  
  // Отправляем подтверждение подключения с данными пользователя
  socket.emit('connected', { 
    socketId: socket.id,
    user: socket.user
  });

  // ========== ПОИСК СОБЕСЕДНИКА ==========
  socket.on('find-partner', () => {
    console.log(`🔍 ${username} ищет собеседника...`);
    
    // Проверка: не в чате ли уже
    if (userToRoom.has(socket.id)) {
      socket.emit('error', { message: 'Вы уже в чате' });
      return;
    }
    
    // Удаляем из очереди, если был
    const existingIndex = waitingUsers.findIndex(u => u.id === socket.id);
    if (existingIndex !== -1) {
      waitingUsers.splice(existingIndex, 1);
    }
    
    if (waitingUsers.length > 0) {
      // Берем первого из очереди (и убеждаемся, что это не тот же пользователь)
      let partnerIndex = waitingUsers.findIndex(u => u.id !== socket.id);
      
      if (partnerIndex === -1) {
        // Нет других пользователей
        waitingUsers.push({
          id: socket.id,
          socket: socket,
          user: socket.user
        });
        socket.emit('waiting', { message: 'Ожидание собеседника...' });
        console.log(`📝 ${username} добавлен в очередь (нет других)`);
        return;
      }
      
      const partner = waitingUsers[partnerIndex];
      waitingUsers.splice(partnerIndex, 1);
      
      const roomId = `${socket.id}-${partner.id}`;
      
      console.log(`✨ СОЗДАНА КОМНАТА: ${roomId}`);
      console.log(`   👤 ${username} (${socket.id})`);
      console.log(`   👤 ${partner.user.username} (${partner.id})`);
      
      // Создаем комнату в Socket.IO
      socket.join(roomId);
      partner.socket.join(roomId);
      
      // Сохраняем информацию о комнате
      activeRooms.set(roomId, {
        id: roomId,
        participants: [socket.id, partner.id],
        users: [socket.user, partner.user],
        createdAt: Date.now()
      });
      
      userToRoom.set(socket.id, roomId);
      userToRoom.set(partner.id, roomId);
      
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
      socket.emit('waiting', { message: 'Ожидание собеседника...' });
      console.log(`📝 ${username} добавлен в очередь. Всего: ${waitingUsers.length}`);
    }
  });
  
  // ========== ОТМЕНА ПОИСКА ==========
  socket.on('cancel-search', () => {
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      socket.emit('search-cancelled');
      console.log(`❌ ${username} отменил поиск`);
    }
  });

  // ========== ПЕРЕДАЧА WEBRTC СИГНАЛОВ ==========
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
  
  // ========== ВЫХОД ИЗ ЧАТА ==========
  socket.on('leave-chat', () => {
    console.log(`🚪 ${username} выходит из чата`);
    
    const roomId = userToRoom.get(socket.id);
    
    if (roomId) {
      const room = activeRooms.get(roomId);
      
      if (room) {
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;
        
        // Уведомляем партнера
        if (partnerSocket) {
          partnerSocket.emit('partner-left', { 
            message: `${username} покинул чат` 
          });
        }
        
        // Удаляем из комнаты
        socket.leave(roomId);
        if (partnerSocket) {
          partnerSocket.leave(roomId);
        }
        
        // Очищаем данные
        activeRooms.delete(roomId);
        userToRoom.delete(socket.id);
        if (partnerId) userToRoom.delete(partnerId);
        
        console.log(`  Комната ${roomId} закрыта`);
      } else {
        userToRoom.delete(socket.id);
      }
    }
  });
  
  // ========== ОТКЛЮЧЕНИЕ ПОЛЬЗОВАТЕЛЯ ==========
  socket.on('disconnect', (reason) => {
    console.log(`❌ ${username} отключился: ${reason}`);
    
    // Удаляем из очереди ожидания
    const index = waitingUsers.findIndex(u => u.id === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      console.log(`  Удален из очереди, осталось: ${waitingUsers.length}`);
    }
    
    // Обрабатываем активный чат
    const roomId = userToRoom.get(socket.id);
    if (roomId) {
      const room = activeRooms.get(roomId);
      if (room) {
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;
        
        if (partnerSocket) {
          partnerSocket.emit('partner-left', { 
            message: `${username} отключился` 
          });
          userToRoom.delete(partnerId);
        }
        
        activeRooms.delete(roomId);
      }
      userToRoom.delete(socket.id);
    }
  });
  
  // ========== ОБРАБОТКА СООБЩЕНИЙ (ЧАТ) ==========
  socket.on('message', ({ to, message, roomId }) => {
    console.log(`💬 Сообщение от ${username} к ${to}:`, message.substring(0, 50) + '...');
    
    // Валидация: пользователь должен быть в комнате
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      console.warn(`⚠️ ${username} пытается отправить сообщение не в своей комнате`);
      socket.emit('error', { message: 'Ошибка: вы не в этой комнате' });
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
    
    // Отправляем получателю
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('message', messageData);
      console.log(`✅ Сообщение доставлено ${to}`);
    } else {
      console.log(`❌ Получатель ${to} не найден`);
      socket.emit('error', { message: 'Собеседник отключился' });
    }
    
    // Отправляем подтверждение отправителю
    socket.emit('message-sent', messageData);
  });
  
  // ========== ТИПИЗИРОВАННЫЕ СООБЩЕНИЯ (печатает, эмодзи и т.д.) ==========
  socket.on('chat-action', ({ to, action, roomId, data }) => {
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      return;
    }
    
    console.log(`🎭 ${username}: ${action}`);
    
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
  
  // ========== ПЕРЕСЫЛКА ФАЙЛОВ ==========
  socket.on('file-transfer', ({ to, fileData, fileName, fileType, fileSize, roomId }) => {
    console.log(`📁 Файл от ${username} к ${to}: ${fileName} (${fileSize} bytes)`);
    
    // Валидация: пользователь должен быть в комнате
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || (roomId && currentRoomId !== roomId)) {
      console.warn(`⚠️ ${username} пытается отправить файл не в своей комнате`);
      socket.emit('file-error', { message: 'Ошибка: вы не в комнате' });
      return;
    }
    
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
      console.log(`✅ Файл отправлен ${to}`);
    } else {
      console.log(`❌ Получатель ${to} не найден`);
      socket.emit('file-error', { message: 'Собеседник отключился' });
    }
  });
  
  // ========== ЗАПРОС НА ПЕРЕДАЧУ ФАЙЛА ==========
  socket.on('request-file', ({ to, fileId, roomId }) => {
    const currentRoomId = userToRoom.get(socket.id);
    if (!currentRoomId || currentRoomId !== roomId) {
      return;
    }
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('file-requested', {
        from: socket.id,
        fromUser: socket.user,
        fileId: fileId,
        timestamp: new Date().toISOString()
      });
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
  🔐 Авторизация: включена (через Django)
  📁 Поддержка файлов: до 50MB
  `);
});

server.on('error', (error) => {
  console.error('❌ Ошибка сервера:', error);
});