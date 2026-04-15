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

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: trustedDomens,
    methods: ['GET', 'POST'],
    credentials: true,
    transports: ['websocket', 'polling']
  }
});

// ========== ХРАНИЛИЩА ==========
const waitingUsers = [];      // Очередь ожидания
const activeRooms = new Map(); // Активные комнаты
const userSockets = new Map(); // Сокеты пользователя (user_id -> массив socket.id)
const userRoomMap = new Map(); // В какой комнате пользователь (socket.id -> roomId)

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
  
  next();
});

io.on('connection', (socket) => {
  const userId = socket.user.id;
  const username = socket.user.username;
  
  console.log(`🔌 Подключился: ${username} (${socket.id})`);
  
  // Сохраняем сокет пользователя
  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId).add(socket.id);
  
  // ========== ПОИСК СОБЕСЕДНИКА ==========
  socket.on('find-partner', () => {
    console.log(`🔍 ${username} ищет собеседника...`);
    
    // 1. Проверка: пользователь уже в чате?
    if (userRoomMap.has(socket.id)) {
      socket.emit('error', { message: 'Вы уже в чате' });
      return;
    }
    
    // 2. Удаляем из очереди, если был
    const waitingIndex = waitingUsers.findIndex(u => u.socketId === socket.id);
    if (waitingIndex !== -1) {
      waitingUsers.splice(waitingIndex, 1);
    }
    
    // 3. Ищем партнера (НЕ САМОГО СЕБЯ и НЕ С ТОГО ЖЕ userId)
    const partnerIndex = waitingUsers.findIndex(w => {
      // Нельзя соединиться с самим собой (по userId)
      if (w.userId === userId) return false;
      // Проверяем, что партнер ещё не в чате
      if (userRoomMap.has(w.socketId)) return false;
      return true;
    });
    
    if (partnerIndex !== -1 && waitingUsers[partnerIndex]) {
      // Нашли партнера
      const partner = waitingUsers[partnerIndex];
      waitingUsers.splice(partnerIndex, 1);
      
      const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
      
      console.log(`✨ СОЗДАНА КОМНАТА: ${roomId}`);
      console.log(`   👤 ${username} (${socket.id})`);
      console.log(`   👤 ${partner.username} (${partner.socketId})`);
      
      // Добавляем в комнату Socket.IO
      socket.join(roomId);
      const partnerSocket = io.sockets.sockets.get(partner.socketId);
      if (partnerSocket) {
        partnerSocket.join(roomId);
      }
      
      // Сохраняем информацию о комнате
      activeRooms.set(roomId, {
        id: roomId,
        participants: [socket.id, partner.socketId],
        users: [userId, partner.userId],
        createdAt: Date.now()
      });
      
      userRoomMap.set(socket.id, roomId);
      userRoomMap.set(partner.socketId, roomId);
      
      // Уведомляем участников
      socket.emit('chat-started', {
        roomId,
        partnerId: partner.socketId,
        partner: {
          id: partner.userId,
          username: partner.username
        }
      });
      
      if (partnerSocket) {
        partnerSocket.emit('chat-started', {
          roomId,
          partnerId: socket.id,
          partner: {
            id: userId,
            username: username
          }
        });
      }
      
    } else {
      // Нет партнера - добавляем в очередь
      waitingUsers.push({
        socketId: socket.id,
        userId: userId,
        username: username,
        joinedAt: Date.now()
      });
      
      socket.emit('waiting', { 
        message: 'Ожидание собеседника...',
        queuePosition: waitingUsers.length
      });
      
      console.log(`📝 ${username} в очереди. Всего: ${waitingUsers.length}`);
    }
  });
  
  // ========== ОТМЕНА ПОИСКА ==========
  socket.on('cancel-search', () => {
    const index = waitingUsers.findIndex(w => w.socketId === socket.id);
    if (index !== -1) {
      waitingUsers.splice(index, 1);
      socket.emit('search-cancelled');
      console.log(`❌ ${username} отменил поиск`);
    }
  });
  
  // ========== ПЕРЕДАЧА СИГНАЛОВ ==========
  socket.on('signal', ({ to, signal }) => {
    // Получаем комнату текущего пользователя
    const roomId = userRoomMap.get(socket.id);
    
    if (!roomId) {
      console.log(`⚠️ ${username} не в комнате, но пытается отправить сигнал`);
      return;
    }
    
    // Проверяем, что получатель - действительно партнер по комнате
    const room = activeRooms.get(roomId);
    if (!room || !room.participants.includes(to)) {
      console.log(`⚠️ ${username} пытается отправить сигнал не своему партнеру`);
      return;
    }
    
    // Отправляем сигнал
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('signal', {
        from: socket.id,
        fromUser: { id: userId, username: username },
        signal: signal
      });
      // Не логируем каждый сигнал, чтобы не засорять консоль
    }
  });
  
  // ========== ВЫХОД ИЗ ЧАТА ==========
  socket.on('leave-chat', () => {
    const roomId = userRoomMap.get(socket.id);
    
    if (roomId) {
      const room = activeRooms.get(roomId);
      
      if (room) {
        // Находим партнера
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;
        
        // Уведомляем партнера
        if (partnerSocket) {
          partnerSocket.emit('partner-left', {
            message: `${username} покинул чат`
          });
          // Очищаем данные партнера
          userRoomMap.delete(partnerId);
        }
        
        // Очищаем комнату
        socket.leave(roomId);
        if (partnerSocket) {
          partnerSocket.leave(roomId);
        }
        
        activeRooms.delete(roomId);
      }
      
      userRoomMap.delete(socket.id);
      console.log(`🚪 ${username} покинул чат`);
    }
  });
  
  // ========== ОБРАБОТКА СООБЩЕНИЙ ==========
  socket.on('message', ({ to, message, roomId }) => {
    const currentRoomId = userRoomMap.get(socket.id);
    
    if (!currentRoomId || currentRoomId !== roomId) {
      console.log(`⚠️ ${username} пытается отправить сообщение не в своей комнате`);
      return;
    }
    
    const targetSocket = io.sockets.sockets.get(to);
    if (targetSocket) {
      targetSocket.emit('message', {
        id: Date.now().toString(),
        from: socket.id,
        fromUser: { id: userId, username: username },
        text: message,
        timestamp: new Date().toISOString()
      });
    }
  });
  
  // ========== ОТКЛЮЧЕНИЕ ==========
  socket.on('disconnect', () => {
    console.log(`❌ Отключился: ${username} (${socket.id})`);
    
    // Удаляем из очереди
    const waitingIndex = waitingUsers.findIndex(w => w.socketId === socket.id);
    if (waitingIndex !== -1) {
      waitingUsers.splice(waitingIndex, 1);
    }
    
    // Удаляем из сокетов пользователя
    if (userSockets.has(userId)) {
      userSockets.get(userId).delete(socket.id);
      if (userSockets.get(userId).size === 0) {
        userSockets.delete(userId);
      }
    }
    
    // Обрабатываем выход из чата
    const roomId = userRoomMap.get(socket.id);
    if (roomId) {
      const room = activeRooms.get(roomId);
      if (room) {
        const partnerId = room.participants.find(id => id !== socket.id);
        const partnerSocket = partnerId ? io.sockets.sockets.get(partnerId) : null;
        
        if (partnerSocket) {
          partnerSocket.emit('partner-left', { message: `${username} отключился` });
          userRoomMap.delete(partnerId);
        }
        
        activeRooms.delete(roomId);
      }
      userRoomMap.delete(socket.id);
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  🚀 Сервер запущен на порту ${PORT}
  🔐 Авторизация включена
  `);
});