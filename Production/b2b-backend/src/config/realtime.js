import { verifyToken } from '../modules/auth/auth.token.js';
import { ROLES } from '../constants/roles.js';
import { USER_STATUS } from '../constants/userStatus.js';
import { findUserById } from '../modules/auth/auth.repository.js';
import { logger } from './logger.js';

const OPERATIONS_ROOM = 'role:operations';
const SUPER_ADMIN_ROOM = 'role:super-admin';
const userRoom = (id) => `user:${String(id?._id || id)}`;
const isOperator = (role) => role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;

function isCurrentSession(user, claims) {
  return user && !user.isDeleted &&
    (user.role === ROLES.SUPER_ADMIN || user.status === USER_STATUS.ACTIVE) &&
    (user.activeSessionId || null) === (claims.sessionId || null);
}

export function registerSocketSessions(io, { revalidationMs = 30_000 } = {}) {
  io.use(async (socket, next) => {
    try {
      const authorization = socket.handshake.headers.authorization;
      const token = socket.handshake.auth?.token ||
        (/^Bearer\s+/i.test(authorization || '') && authorization.replace(/^Bearer\s+/i, ''));
      const claims = verifyToken(token);
      if (!claims?.id) throw new Error();
      const user = await findUserById(claims.id);
      if (!isCurrentSession(user, claims) || (claims.exp && claims.exp * 1000 <= Date.now())) throw new Error();
      socket.data.userId = String(user._id);
      socket.data.role = user.role;
      socket.data.sessionId = claims.sessionId;
      socket.data.expiresAt = claims.exp ? claims.exp * 1000 : null;
      next();
    } catch {
      const error = new Error('Authentication required');
      error.data = { code: 'SOCKET_AUTH_REQUIRED' };
      next(error);
    }
  });

  io.on('connection', (socket) => {
    const { userId, role, sessionId, expiresAt } = socket.data;
    const rooms = [userRoom(userId)];
    if (isOperator(role)) rooms.push(OPERATIONS_ROOM);
    if (role === ROLES.SUPER_ADMIN) rooms.push(SUPER_ADMIN_ROOM);
    Promise.resolve(socket.join(rooms)).catch(() => socket.disconnect(true));

    let checking = false;
    const revalidation = setInterval(async () => {
      if (checking) return;
      checking = true;
      try {
        const user = await findUserById(userId);
        if (!isCurrentSession(user, { sessionId }) || user.role !== role) socket.disconnect(true);
      } catch {
        socket.disconnect(true);
      } finally {
        checking = false;
      }
    }, revalidationMs);
    revalidation.unref();

    const expiry = expiresAt
      ? setTimeout(() => socket.disconnect(true), Math.max(0, expiresAt - Date.now()))
      : null;
    expiry?.unref();
    socket.once('disconnect', () => {
      clearInterval(revalidation);
      clearTimeout(expiry);
    });
  });
}

export function emitToSocketAudience(event, payload, userIds, { operators = false, superAdmins = false } = {}) {
  const io = global.io;
  if (!io) return;
  const rooms = userIds.filter(Boolean).map(userRoom);
  if (operators) rooms.push(OPERATIONS_ROOM);
  if (superAdmins) rooms.push(SUPER_ADMIN_ROOM);
  if (!rooms.length) return;
  try {
    io.to(rooms).emit(event, payload);
  } catch (error) {
    logger.warn('Socket event could not be delivered', { event, errorName: error.name });
  }
}
