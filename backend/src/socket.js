import { Server } from 'socket.io';
import { config } from './config.js';
import { verifyToken } from './utils/token.js';

let io = null;

export async function initSocket(server) {
  if (io) return io;
  io = new Server(server, {
    cors: {
      origin: config.frontendUrl || '*',
      methods: ['GET', 'POST']
    }
  });

  // Optional Redis adapter for horizontal scaling
  if (config.redisUrl) {
    try {
      const [{ createAdapter }, { createClient }] = await Promise.all([
        import('@socket.io/redis-adapter'),
        import('redis')
      ]);
      const pubClient = createClient({ url: config.redisUrl });
      const subClient = pubClient.duplicate();
      await pubClient.connect();
      await subClient.connect();
      io.adapter(createAdapter(pubClient, subClient));
      console.log('Socket.IO Redis adapter initialized');
    } catch (err) {
      console.warn('Failed to initialize Redis adapter for Socket.IO:', err?.message || err);
    }
  }

  // Authenticate sockets using JWT provided during handshake (auth.token)
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');
      if (!token) return next(new Error('Authentication error: missing token'));
      const decoded = verifyToken(token, 'access');
      // attach decoded user info to socket
      socket.user = decoded;
      return next();
    } catch (err) {
      return next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    // auto-join a room for the authenticated user for targeted emits
    const userId = socket.user?.userId || socket.user?.id || socket.user?.email;
    if (userId) socket.join(userId);

    // keep a lightweight join event for compatibility
    socket.on('join', (room) => {
      if (room) socket.join(room);
    });
  });

  return io;
}

export function getIo() {
  return io;
}
