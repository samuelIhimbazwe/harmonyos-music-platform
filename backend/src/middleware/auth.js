import { verifyToken } from '../utils/token.js';
import { query } from '../data/pg.js';
import { ROLES } from '../utils/roleUtils.js';

export const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }
  let decoded;
  try {
    decoded = verifyToken(token, 'access');
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  const result = await query('SELECT id, email, role, name, artist_id AS "artistId", avatar FROM users WHERE id = $1', [decoded.userId]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ error: 'User not found' });
  req.user = user;
  next();
};

// Role-based authorization middleware
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action' });
    }
    next();
  };
};

export const requireAdmin = requireRole(ROLES.ADMIN);

export const requireArtistOrAdmin = requireRole(ROLES.ARTIST, ROLES.ADMIN);

export const requireLabelOrAdmin = requireRole(ROLES.LABEL, ROLES.ADMIN);

export const requireProducerOrAdmin = requireRole(ROLES.PRODUCER, ROLES.ADMIN);


