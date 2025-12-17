import express from 'express';
import http from 'http';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import analyticsRoutes from './routes/analytics.js';
import tracksRoutes from './routes/tracks.js';
import releasesRoutes from './routes/releases.js';
import collaboratorsRoutes from './routes/collaborators.js';
import notificationsRoutes from './routes/notifications.js';
import { initDb, resetDemo } from './data/pg.js';
import { config } from './config.js';

const app = express();
const PORT = config.port;
let ioServer = null;

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));

const authLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false
});

app.get('/health', (_req, res) => res.json({ status: 'ok', env: 'postgres' }));

app.post('/reset-demo', async (_req, res) => {
  if (!config.allowDemoReset) return res.status(403).json({ error: 'Not allowed' });
  await resetDemo();
  res.json({ success: true });
});

app.use('/auth', authLimiter, authRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/tracks', tracksRoutes);
app.use('/releases', releasesRoutes);
app.use('/collaborators', collaboratorsRoutes);
app.use('/notifications', notificationsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const start = async () => {
  await initDb();
  const server = http.createServer(app);
  // initialize socket.io
  try {
    const { initSocket } = await import('./socket.js');
    ioServer = await initSocket(server);
  } catch (e) {
    console.warn('Socket.IO not initialized', e?.message || e);
  }

  server.listen(PORT, () => {
    console.log(`HarmonyOS backend running on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});

