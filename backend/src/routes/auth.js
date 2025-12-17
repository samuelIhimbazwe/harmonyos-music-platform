import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { signAccessToken, signResetToken, verifyToken } from '../utils/token.js';
import { nanoid } from 'nanoid';
import { query } from '../data/pg.js';
import { config } from '../config.js';
import { sendResetPasswordEmail, sendWelcomeEmail } from '../utils/email.js';

const router = Router();

const ROLES = ['ARTIST', 'PRODUCER', 'LABEL', 'ADMIN'];

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const result = await query('SELECT id, email, password, role, name, artist_id AS "artistId", avatar FROM users WHERE email = $1', [email]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = signAccessToken({ userId: user.id });
  const { password: _, ...safeUser } = user;
  return res.json({ user: safeUser, token });
});

router.post('/signup', async (req, res) => {
  const { email, password, name, role } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (!ROLES.includes(role || '')) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  const exists = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (exists.rowCount) return res.status(409).json({ error: 'Email already registered' });
  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: `u${nanoid(6)}`,
    email,
    password: hashed,
    name,
    role,
    artistId: role === 'ARTIST' ? nanoid(4) : null,
    avatar: role === 'ARTIST' ? '🎤' : role === 'PRODUCER' ? '🎧' : role === 'LABEL' ? '🏢' : '👑'
  };
    await query('INSERT INTO users(id, email, password, role, name, artist_id, avatar) VALUES($1,$2,$3,$4,$5,$6,$7)', [newUser.id, newUser.email, newUser.password, newUser.role, newUser.name, newUser.artistId, newUser.avatar]);
    try {
      const { getIo } = await import('../socket.js');
      const io = getIo();
      io?.emit('user:signup', { id: newUser.id, email, name, role });
    } catch (e) {
      // ignore
    }
  // send welcome email async (do not block response)
  try {
    await sendWelcomeEmail(newUser.email, newUser.name);
  } catch (err) {
    console.warn('Welcome email failed:', err?.message || err);
  }
  const token = signAccessToken({ userId: newUser.id });
  const { password: _, ...safeUser } = newUser;
  return res.status(201).json({ user: safeUser, token });
});

router.post('/logout', (_req, res) => {
  // Stateless JWT: client deletes token
  return res.json({ success: true });
});

// Demo-only password reset flow
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Missing email' });
  const userRes = await query('SELECT id, email, name FROM users WHERE email = $1', [email]);
  if (!userRes.rows.length) return res.status(404).json({ error: 'Email not found' });
  const user = userRes.rows[0];
  const resetToken = signResetToken({ email: user.email });

  // store token server-side to enable revocation/expiry check
  // compute expires_at using config.resetExpiresIn (basic parser: m/h)
  const parseExpiryMs = (str) => {
    if (!str) return 15 * 60 * 1000;
    const m = str.match(/^(\d+)([smhd])$/i);
    if (!m) return 15 * 60 * 1000;
    const n = Number(m[1]);
    const unit = m[2].toLowerCase();
    switch (unit) {
      case 's': return n * 1000;
      case 'm': return n * 60 * 1000;
      case 'h': return n * 60 * 60 * 1000;
      case 'd': return n * 24 * 60 * 60 * 1000;
      default: return n * 60 * 1000;
    }
  };
  const expiresMs = parseExpiryMs(config.resetExpiresIn);
  const expiresAt = new Date(Date.now() + expiresMs).toISOString();

  await query('INSERT INTO password_resets(token, email, expires_at) VALUES($1,$2,$3) ON CONFLICT (token) DO UPDATE SET email = EXCLUDED.email, expires_at = EXCLUDED.expires_at', [resetToken, user.email, expiresAt]);

  // try to send email; fall back to returning token in response when no SMTP configured or when demo allowed
  try {
    await sendResetPasswordEmail(user.email, resetToken);
  } catch (err) {
    console.warn('Failed to send reset email:', err?.message || err);
  }

  // If SMTP not configured and demo reset allowed, include token in response to help local/dev workflow
  const includeToken = (!config.smtpHost || config.smtpHost === '') && config.allowDemoReset;
  return res.json({ success: true, expiresIn: config.resetExpiresIn, resetToken: includeToken ? resetToken : undefined });
});

router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Missing token' });
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'Password too short' });
  }

  // verify token signature first
  let decoded;
  try {
    decoded = verifyToken(token, 'reset');
  } catch (err) {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }

  // ensure token exists and not expired in DB
  const pr = await query('SELECT token, email, expires_at FROM password_resets WHERE token = $1', [token]);
  if (!pr.rows.length) return res.status(400).json({ error: 'Invalid or revoked token' });
  const row = pr.rows[0];
  if (new Date(row.expires_at) < new Date()) {
    // delete expired token
    await query('DELETE FROM password_resets WHERE token = $1', [token]);
    return res.status(400).json({ error: 'Token expired' });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password = $1 WHERE email = $2', [hashed, decoded.email]);

  // invalidate token after use
  await query('DELETE FROM password_resets WHERE token = $1', [token]);

  return res.json({ success: true });
});

export default router;

