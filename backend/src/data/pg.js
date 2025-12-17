import { Pool } from 'pg';
import { seedData } from './seedData.js';
import { config } from '../config.js';
import bcrypt from 'bcryptjs';

const connectionString = config.databaseUrl;

export const pool = new Pool({ connectionString });

export const query = (text, params) => pool.query(text, params);

export const initDb = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      artist_id TEXT,
      avatar TEXT
    );
    CREATE TABLE IF NOT EXISTS tracks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist_id TEXT NOT NULL,
      duration INT NOT NULL,
      genre TEXT NOT NULL,
      isrc_code TEXT,
      file_format TEXT,
      file_name TEXT,
      file_url TEXT,
      created_by TEXT,
      status TEXT,
      streams NUMERIC DEFAULT 0,
      earnings NUMERIC DEFAULT 0,
      mood TEXT,
      tempo TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS releases (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      release_date TEXT NOT NULL,
      track_ids JSONB DEFAULT '[]'::jsonb,
      status TEXT,
      artwork TEXT,
      created_by TEXT,
      artist_id TEXT,
      distribution_platforms JSONB DEFAULT '[]'::jsonb,
      streams NUMERIC DEFAULT 0,
      earnings NUMERIC DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS collaborators (
      id TEXT PRIMARY KEY,
      release_id TEXT NOT NULL,
      user_id TEXT,
      email TEXT NOT NULL,
      name TEXT,
      role TEXT,
      status TEXT,
      invited_by TEXT,
      invited_at TIMESTAMP,
      updated_at TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT,
      is_read BOOLEAN DEFAULT false,
      timestamp TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL
    );
  `);

  const userCount = await query('SELECT COUNT(*) FROM users');
  if (Number(userCount.rows[0].count) === 0) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const u of seedData.users) {
        const hashed = await bcrypt.hash(u.password, 10);
        await client.query(
          'INSERT INTO users(id, email, password, role, name, artist_id, avatar) VALUES($1,$2,$3,$4,$5,$6,$7)',
          [u.id, u.email, hashed, u.role, u.name, u.artist_id, u.avatar]
        );
      }
      for (const t of seedData.tracks) {
        await client.query(
          'INSERT INTO tracks(id, title, artist_id, duration, genre, isrc_code, file_format, file_name, file_url, created_by, status, streams, earnings, mood, tempo, created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)',
          [t.id, t.title, t.artist_id, t.duration, t.genre, t.isrc_code, t.file_format, t.file_name, t.file_url, t.created_by, t.status, t.streams, t.earnings, t.mood, t.tempo, t.created_at]
        );
      }
      for (const r of seedData.releases) {
        await client.query(
          'INSERT INTO releases(id, title, type, release_date, track_ids, status, artwork, created_by, artist_id, distribution_platforms, streams, earnings, created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)',
          [r.id, r.title, r.type, r.release_date, JSON.stringify(r.track_ids), r.status, r.artwork, r.created_by, r.artist_id, JSON.stringify(r.distribution_platforms), r.streams, r.earnings, r.created_at]
        );
      }
      for (const c of seedData.collaborators) {
        await client.query(
          'INSERT INTO collaborators(id, release_id, user_id, email, name, role, status, invited_by, invited_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',
          [c.id, c.release_id, c.user_id, c.email, c.name, c.role, c.status, c.invited_by, c.invited_at]
        );
      }
      for (const n of seedData.notifications) {
        await client.query(
          'INSERT INTO notifications(id, user_id, title, message, type, is_read, timestamp) VALUES($1,$2,$3,$4,$5,$6,$7)',
          [n.id, n.user_id, n.title, n.message, n.type, n.is_read, n.timestamp]
        );
      }
      await client.query('INSERT INTO meta(key, value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', ['ratings', seedData.meta.ratings]);
      await client.query('INSERT INTO meta(key, value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', ['webPresence', seedData.meta.webPresence]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Seed error', err);
      throw err;
    } finally {
      client.release();
    }
  }
};

export const resetDemo = async () => {
  await query('DELETE FROM notifications');
  await query('DELETE FROM collaborators');
  await query('DELETE FROM releases');
  await query('DELETE FROM tracks');
  await query('DELETE FROM users');
  await query('DELETE FROM meta');
  await initDb();
};

