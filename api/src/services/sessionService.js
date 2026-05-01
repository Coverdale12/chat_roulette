import axios from 'axios';
import { AUTH_SERVICE_URL, SESSION_CACHE_TTL } from '../config/config.js';

const sessionCache = new Map();

export async function verifySession(sessionId) {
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
    const response = await axios.get(`${AUTH_SERVICE_URL}/api/check-auth/`, {
      headers: {
        'Cookie': `sessionid=${sessionId}`,
        'Content-Type': 'application/json'
      },
      timeout: 3000
    });

    if (response.data.isAuthenticated) {
      sessionCache.set(sessionId, {
        data: response.data,
        expires: Date.now() + SESSION_CACHE_TTL
      });
      return response.data;
    }
    return null;
  } catch (error) {
    console.error('❌ Ошибка проверки сессии:', error.message);
    return null;
  }
}

export function clearSessionCache(sessionId) {
  sessionCache.delete(sessionId);
}