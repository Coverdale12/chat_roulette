import { Server } from 'socket.io';
import { trustedDomainsList } from '../middleware/cors.js';
import { socketAuthMiddleware } from './middleware/socketAuth.js';
import { matchHandlers } from './handlers/matchHandler.js';
import { chatHandlers } from './handlers/chatHandler.js';
import { signalHandlers } from './handlers/signalHandler.js';
import { fileTransferHandlers } from './handlers/fileTransferHandler.js';
import { connectionHandlers } from './handlers/connectionHandler.js';
import { onlineHandlers } from './handlers/onlineHandler.js';

export function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: trustedDomainsList,
      methods: ['GET', 'POST'],
      credentials: true,
      transports: ['websocket', 'polling']
    },
    maxHttpBufferSize: 50 * 1024 * 1024,
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Сохраняем глобальную ссылку на io для доступа из других модулей
  global.io = io;

  // Авторизация
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    console.log(`🔌 Подключился: ${socket.user?.username} (${socket.id})`);

    // Регистрируем все обработчики
    connectionHandlers(io, socket);
    matchHandlers(io, socket);
    chatHandlers(io, socket);
    signalHandlers(io, socket);
    fileTransferHandlers(io, socket);
    onlineHandlers(io, socket);
  });

  return io;
}