import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { nanoid } from 'nanoid';
import { query } from '../data/pg.js';
import { ROLES, getDataFilterByRole } from '../utils/roleUtils.js';
import { getIo } from '../socket.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const filter = getDataFilterByRole(req.user);
  let sql = `SELECT id, title, type, release_date AS "releaseDate", track_ids AS "trackIds", status, artwork,
            created_by AS "createdBy", artist_id AS "artistId", distribution_platforms AS "distributionPlatforms",
            streams, earnings, created_at AS "createdAt", updated_at AS "updatedAt"
     FROM releases`;
  
  const params = [];
  
  // Apply role-based filtering
  if (filter.type === 'artist') {
    sql += ' WHERE artist_id = $1';
    params.push(filter.artistId);
  } else if (filter.type === 'label') {
    // Label managers see releases they created (their roster)
    sql += ' WHERE created_by = $1';
    params.push(filter.userId);
  }
  // Admin sees all releases (no WHERE clause)
  
  sql += ' ORDER BY created_at DESC';
  
  const result = await query(sql, params.length ? params : undefined);
  return res.json({ data: result.rows, total: result.rowCount });
});

router.post('/', requireAuth, async (req, res) => {
  const { title, type, releaseDate, trackIds = [], status = 'DRAFT', artwork = '#', distributionPlatforms = [] } = req.body || {};
  
  // Only ARTIST and LABEL roles can create releases
  if (req.user.role !== ROLES.ARTIST && req.user.role !== ROLES.LABEL) {
    return res.status(403).json({ error: 'Only artists and labels can create releases' });
  }
  
  if (!title || !type || !releaseDate) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const newRelease = {
    id: `r${nanoid(6)}`,
    title,
    type,
    releaseDate,
    trackIds,
    status,
    artwork,
    createdBy: req.user.id,
    artistId: req.user.artistId,
    distributionPlatforms,
    streams: 0,
    earnings: 0,
    createdAt: new Date().toISOString()
  };
  await query(
    'INSERT INTO releases(id, title, type, release_date, track_ids, status, artwork, created_by, artist_id, distribution_platforms, streams, earnings, created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)',
    [newRelease.id, newRelease.title, newRelease.type, newRelease.releaseDate, JSON.stringify(newRelease.trackIds), newRelease.status, newRelease.artwork, newRelease.createdBy, newRelease.artistId, JSON.stringify(newRelease.distributionPlatforms), newRelease.streams, newRelease.earnings, newRelease.createdAt]
  );
  try {
    const io = getIo();
    io?.emit('release:created', newRelease);
  } catch (e) {
    // ignore
  }
  return res.status(201).json({ data: newRelease });
});

router.patch('/:id', requireAuth, async (req, res) => {
  // Only ARTIST, LABEL, and ADMIN can update releases
  if (![ROLES.ARTIST, ROLES.LABEL, ROLES.ADMIN].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions to update releases' });
  }
  
  const fields = req.body || {};
  const entries = Object.entries(fields);
  if (!entries.length) return res.status(400).json({ error: 'No fields to update' });
  
  const setClause = entries.map(([,], idx) => `"${entries[idx][0].replace(/([A-Z])/g, '_$1').toLowerCase()}" = $${idx + 1}`).join(', ');
  const values = entries.map(([, v]) => (Array.isArray(v) ? JSON.stringify(v) : v));
  values.push(req.params.id);
  
  let sql = `UPDATE releases SET ${setClause}, updated_at = NOW() WHERE id = $${values.length}`;
  
  // Artists can only update their own releases
  if (req.user.role === ROLES.ARTIST) {
    sql += ` AND artist_id = $${values.length + 1}`;
    values.push(req.user.artistId);
  }
  
  sql += ' RETURNING *';
  
  const result = await query(sql, values);
  if (!result.rowCount) return res.status(404).json({ error: 'Release not found or insufficient permissions' });
  return res.json({ data: result.rows[0] });
});

router.delete('/:id', requireAuth, async (req, res) => {
  // Only ARTIST, LABEL, and ADMIN can delete releases
  if (![ROLES.ARTIST, ROLES.LABEL, ROLES.ADMIN].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions to delete releases' });
  }
  
  let sql = 'DELETE FROM releases WHERE id = $1';
  const params = [req.params.id];
  
  // Artists can only delete their own releases
  if (req.user.role === ROLES.ARTIST) {
    sql += ' AND artist_id = $2';
    params.push(req.user.artistId);
  }
  
  const result = await query(sql, params);
  if (!result.rowCount) return res.status(404).json({ error: 'Release not found or insufficient permissions' });
  return res.json({ success: true });
});

export default router;
