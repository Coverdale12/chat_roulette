import 'dotenv/config';
import { server } from './src/app.js';
import { initializeSocket } from './src/socket/index.js';
import { PORT, HOST } from './src/config/config.js';

// Инициализируем Socket.IO
initializeSocket(server);

// Запуск сервера
server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running at ${HOST}:${PORT}`);
  console.log(`📡 WebSocket ready for connections`);
});

server.on('error', (error) => {
  console.error('❌ Server error:', error);
});