import { query } from '../data/pg.js';

/**
 * TrackRepository
 * ---------------
 * Repository pattern that encapsulates all persistence logic
 * for the Track aggregate. Routes/controllers call this layer
 * instead of issuing raw SQL directly.
 */
export class TrackRepository {
  /**
   * List tracks, optionally filtered by role-based criteria.
   * filter: { type: 'artist' | 'producer' | 'admin', artistId?, userId? }
   */
  static async listByFilter(filter) {
    let sql = `SELECT id, title, artist_id AS "artistId", duration, genre, isrc_code AS "isrcCode", mood, tempo,
                      file_url AS "fileUrl", file_name AS "fileName", file_format AS "fileFormat", created_by AS "createdBy",
                      status, streams, earnings, created_at AS "createdAt", updated_at AS "updatedAt"
               FROM tracks`;
    const params = [];

    if (filter?.type === 'artist') {
      sql += ' WHERE artist_id = $1';
      params.push(filter.artistId);
    } else if (filter?.type === 'producer') {
      sql += ' WHERE created_by = $1';
      params.push(filter.userId);
    }

    sql += ' ORDER BY created_at DESC';
    const result = await query(sql, params.length ? params : undefined);
    return { rows: result.rows, count: result.rowCount };
  }

  /**
   * Create a new track.
   */
  static async create(track) {
    await query(
      'INSERT INTO tracks(id, title, artist_id, duration, genre, isrc_code, mood, tempo, file_url, file_name, file_format, created_by, status, streams, earnings, created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)',
      [
        track.id,
        track.title,
        track.artistId,
        track.duration,
        track.genre,
        track.isrcCode,
        track.mood,
        track.tempo,
        track.fileUrl,
        track.fileName,
        track.fileFormat,
        track.createdBy,
        track.status,
        track.streams,
        track.earnings,
        track.createdAt
      ]
    );
  }

  /**
   * Update a track by id, with optional artist ownership enforcement.
   * If artistId is provided, update will only succeed for that artist's tracks.
   */
  static async updateById(id, fields, artistId) {
    const entries = Object.entries(fields || {});
    if (!entries.length) return null;

    const setClause = entries
      .map(([,], idx) => `"${entries[idx][0].replace(/([A-Z])/g, '_$1').toLowerCase()}" = $${idx + 1}`)
      .join(', ');
    const values = entries.map(([, v]) => v);
    values.push(id);

    let sql = `UPDATE tracks SET ${setClause}, updated_at = NOW() WHERE id = $${values.length}`;

    if (artistId) {
      sql += ` AND artist_id = $${values.length + 1}`;
      values.push(artistId);
    }

    sql += ' RETURNING *';
    const result = await query(sql, values);
    return result.rowCount ? result.rows[0] : null;
  }

  /**
   * Delete a track by id, with optional artist ownership enforcement.
   */
  static async deleteById(id, artistId) {
    let sql = 'DELETE FROM tracks WHERE id = $1';
    const params = [id];

    if (artistId) {
      sql += ' AND artist_id = $2';
      params.push(artistId);
    }

    const result = await query(sql, params);
    return result.rowCount > 0;
  }
}


