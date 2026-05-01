import { verifySession } from '../services/sessionService.js';

export async function authMiddleware(req, res, next) {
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