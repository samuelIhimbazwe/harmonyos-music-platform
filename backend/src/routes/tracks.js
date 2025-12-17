import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { nanoid } from 'nanoid';
import { ROLES, getDataFilterByRole } from '../utils/roleUtils.js';
import { getIo } from '../socket.js';
import { TrackRepository } from '../repositories/trackRepository.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const filter = getDataFilterByRole(req.user);
  const result = await TrackRepository.listByFilter(filter);
  return res.json({ data: result.rows, total: result.count });
});

router.post('/', requireAuth, async (req, res) => {
  const { title, artistId, duration, genre, isrcCode, mood, tempo, fileUrl, fileName, fileFormat, streams = 0, earnings = 0 } = req.body || {};
  
  // Only ARTIST role can create tracks
  if (req.user.role !== ROLES.ARTIST) {
    return res.status(403).json({ error: 'Only artists can upload tracks' });
  }
  
  if (!title || !artistId || !duration || !genre) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Artists can only create tracks for their own artistId
  if (artistId !== req.user.artistId) {
    return res.status(403).json({ error: 'You can only upload tracks for your own artist ID' });
  }
  
  const newTrack = {
    id: `t${nanoid(6)}`,
    title,
    artistId,
    duration: Number(duration),
    genre,
    isrcCode: isrcCode || `USRC-${nanoid(6)}`,
    mood,
    tempo,
    fileUrl: fileUrl || '#',
    fileName: fileName || 'demo.wav',
    fileFormat: fileFormat || 'WAV',
    createdBy: req.user.id,
    status: 'VALIDATED',
    streams,
    earnings,
    createdAt: new Date().toISOString()
  };
  await TrackRepository.create(newTrack);
  try {
    const io = getIo();
    io?.emit('track:created', newTrack);
  } catch (e) {
    // ignore
  }
  return res.status(201).json({ data: newTrack });
});

router.patch('/:id', requireAuth, async (req, res) => {
  // Only ARTIST or ADMIN can update tracks
  if (req.user.role !== ROLES.ARTIST && req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ error: 'Insufficient permissions to update tracks' });
  }
  
  const fields = req.body || {};
  if (!Object.keys(fields).length) return res.status(400).json({ error: 'No fields to update' });

  const enforceArtistId = req.user.role === ROLES.ARTIST ? req.user.artistId : null;
  const updated = await TrackRepository.updateById(req.params.id, fields, enforceArtistId);
  if (!updated) return res.status(404).json({ error: 'Track not found or insufficient permissions' });
  return res.json({ data: updated });
});

router.delete('/:id', requireAuth, async (req, res) => {
  // Only ARTIST or ADMIN can delete tracks
  if (req.user.role !== ROLES.ARTIST && req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ error: 'Insufficient permissions to delete tracks' });
  }
  
  const enforceArtistId = req.user.role === ROLES.ARTIST ? req.user.artistId : null;
  const ok = await TrackRepository.deleteById(req.params.id, enforceArtistId);
  if (!ok) return res.status(404).json({ error: 'Track not found or insufficient permissions' });
  return res.json({ success: true });
});

export default router;

