import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { nanoid } from 'nanoid';
import { query } from '../data/pg.js';
import { getIo } from '../socket.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const result = await query(
    `SELECT id, user_id AS "userId", title, message, type, is_read AS "isRead", timestamp
     FROM notifications WHERE user_id = $1 ORDER BY timestamp DESC`,
    [req.user.id]
  );
  return res.json({ data: result.rows, total: result.rowCount });
});

router.post('/', requireAuth, async (req, res) => {
  const { title, message, type = 'info' } = req.body || {};
  if (!title || !message) return res.status(400).json({ error: 'Missing fields' });
  const newNotif = {
    id: `n${nanoid(6)}`,
    userId: req.user.id,
    title,
    message,
    type,
    isRead: false,
    timestamp: new Date().toISOString()
  };
  await query(
    'INSERT INTO notifications(id, user_id, title, message, type, is_read, timestamp) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [newNotif.id, newNotif.userId, newNotif.title, newNotif.message, newNotif.type, newNotif.isRead, newNotif.timestamp]
  );
  try {
    const io = getIo();
    io?.to(newNotif.userId).emit('notification', newNotif);
  } catch (e) {
    // ignore
  }
  return res.status(201).json({ data: newNotif });
});

router.patch('/:id/read', requireAuth, async (req, res) => {
  const result = await query('UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2 RETURNING *', [req.params.id, req.user.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Notification not found' });
  return res.json({ data: result.rows[0] });
});

export default router;

