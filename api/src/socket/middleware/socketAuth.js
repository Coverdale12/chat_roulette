import { verifySession } from '../../services/sessionService.js';

export async function socketAuthMiddleware(socket, next) {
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
}