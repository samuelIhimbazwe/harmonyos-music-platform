import { io as createIo } from 'socket.io-client';

const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

// supply auth token at handshake time; read from localStorage so token can change
const socket = createIo(backendUrl, {
  autoConnect: false,
  auth: () => ({ token: localStorage.getItem('authToken') })
});

export function connectSocket(userId) {
  // userId optional: server will auto-join based on JWT payload
  socket.connect();
  // keep compatibility with explicit join
  if (userId) socket.emit('join', userId);
}

export function disconnectSocket() {
  try { socket.disconnect(); } catch (e) {}
}

export default socket;
