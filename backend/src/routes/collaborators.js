import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { nanoid } from 'nanoid';
import { query } from '../data/pg.js';
import { ROLES } from '../utils/roleUtils.js';
import { getIo } from '../socket.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  let sql = `SELECT id, release_id AS "releaseId", user_id AS "userId", email, name, role, status,
            invited_by AS "invitedBy", invited_at AS "invitedAt", updated_at AS "updatedAt"
     FROM collaborators`;
  
  const params = [];
  
  // Only ARTIST and ADMIN can see all collaborators
  // LABEL can see collaborators in their releases
  // PRODUCER can only see their own collaborations
  if (req.user.role === ROLES.ARTIST) {
    sql += ` WHERE invited_by = $1`;
    params.push(req.user.id);
  } else if (req.user.role === ROLES.PRODUCER) {
    sql += ` WHERE user_id = $1`;
    params.push(req.user.id);
  }
  // ADMIN sees all
  
  sql += ' ORDER BY invited_at DESC';
  
  const result = await query(sql, params.length ? params : undefined);
  return res.json({ data: result.rows, total: result.rowCount });
});

router.post('/', requireAuth, async (req, res) => {
  const { releaseId, email, role, status = 'PENDING', invitedAt } = req.body || {};
  
  // Only ARTIST and LABEL can invite collaborators
  if (![ROLES.ARTIST, ROLES.LABEL].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only artists and labels can invite collaborators' });
  }
  
  if (!releaseId || !email || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Verify the release belongs to the user (if artist) or their roster (if label)
  const releaseResult = await query(
    'SELECT id, created_by, artist_id FROM releases WHERE id = $1',
    [releaseId]
  );
  
  if (!releaseResult.rows.length) {
    return res.status(404).json({ error: 'Release not found' });
  }
  
  const release = releaseResult.rows[0];
  
  // Artists can only invite for their own releases
  if (req.user.role === ROLES.ARTIST && release.created_by !== req.user.id) {
    return res.status(403).json({ error: 'You can only invite collaborators to your own releases' });
  }
  
  const newCollab = {
    id: `col${nanoid(6)}`,
    releaseId,
    email,
    name: email.split('@')[0],
    role,
    status,
    invitedBy: req.user.id,
    invitedAt: invitedAt || new Date().toISOString()
  };
  
  await query(
    'INSERT INTO collaborators(id, release_id, email, name, role, status, invited_by, invited_at, user_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [newCollab.id, newCollab.releaseId, newCollab.email, newCollab.name, newCollab.role, newCollab.status, newCollab.invitedBy, newCollab.invitedAt, null]
  );
  try {
    const io = getIo();
    // notify invited user (if connected) and broadcast collaborator created
    io?.to(newCollab.email).emit('collaborator:invited', newCollab);
    io?.emit('collaborator:created', newCollab);
  } catch (e) {
    // ignore
  }
  return res.status(201).json({ data: newCollab });
});

router.patch('/:id', requireAuth, async (req, res) => {
  const fields = req.body || {};
  const entries = Object.entries(fields);
  if (!entries.length) return res.status(400).json({ error: 'No fields to update' });
  
  const setClause = entries.map(([,], idx) => `"${entries[idx][0].replace(/([A-Z])/g, '_$1').toLowerCase()}" = $${idx + 1}`).join(', ');
  const values = entries.map(([, v]) => v);
  values.push(req.params.id);
  
  let sql = `UPDATE collaborators SET ${setClause}, updated_at = NOW() WHERE id = $${values.length}`;
  
  // Only allow updates by the person who invited or admins
  if (req.user.role !== ROLES.ADMIN) {
    sql += ` AND invited_by = $${values.length + 1}`;
    values.push(req.user.id);
  }
  
  sql += ' RETURNING *';
  
  const result = await query(sql, values);
  if (!result.rowCount) return res.status(404).json({ error: 'Collaborator not found or insufficient permissions' });
  return res.json({ data: result.rows[0] });
});

router.delete('/:id', requireAuth, async (req, res) => {
  let sql = 'DELETE FROM collaborators WHERE id = $1';
  const params = [req.params.id];
  
  // Only allow deletion by the person who invited or admins
  if (req.user.role !== ROLES.ADMIN) {
    sql += ' AND invited_by = $2';
    params.push(req.user.id);
  }
  
  const result = await query(sql, params);
  if (!result.rowCount) return res.status(404).json({ error: 'Collaborator not found or insufficient permissions' });
  return res.json({ success: true });
});

export default router;
