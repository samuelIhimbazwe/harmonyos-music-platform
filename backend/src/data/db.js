// Simple JSON-backed store for demo purposes.
// In production, replace with a real database.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const dataDir = join(process.cwd(), 'backend', 'data');
const dbPath = join(dataDir, 'db.json');

if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

const defaultData = {
  users: [
    { id: 'u1', email: 'luna@harmonyos.com', password: 'password123', role: 'ARTIST', name: 'Luna Rivers', artistId: '1', avatar: '👩‍🎤' },
    { id: 'u3', email: 'producer@harmonyos.com', password: 'password123', role: 'PRODUCER', name: 'Mike Producer', artistId: null, avatar: '🎧' },
    { id: 'u4', email: 'label@harmonyos.com', password: 'password123', role: 'LABEL', name: 'Label Manager', artistId: null, avatar: '🏢' },
    { id: 'u5', email: 'admin@harmonyos.com', password: 'password123', role: 'ADMIN', name: 'System Admin', artistId: null, avatar: '👑' }
  ],
  tracks: [
    { id: 't1', title: 'Midnight Dreams', artistId: '1', duration: 243, genre: 'Pop', isrcCode: 'USRC001', fileFormat: 'MP3', fileName: 'midnight.mp3', fileUrl: '#', createdBy: 'u1', status: 'VALIDATED', streams: 125430, earnings: 501.72, createdAt: '2024-01-20T10:00:00Z' },
    { id: 't2', title: 'Chasing Stars', artistId: '1', duration: 198, genre: 'Pop', isrcCode: 'USRC002', fileFormat: 'WAV', fileName: 'stars.wav', fileUrl: '#', createdBy: 'u1', status: 'VALIDATED', streams: 89234, earnings: 356.94, createdAt: '2024-01-22T11:00:00Z' },
    { id: 't3', title: 'Thunder Road', artistId: '2', duration: 267, genre: 'Rock', isrcCode: 'USRC003', fileFormat: 'FLAC', fileName: 'thunder.flac', fileUrl: '#', createdBy: 'u2', status: 'VALIDATED', streams: 156789, earnings: 627.16, createdAt: '2024-02-25T14:00:00Z' }
  ],
  releases: [
    { id: 'r1', title: 'Midnight Dreams - Single', type: 'SINGLE', releaseDate: '2024-12-15', trackIds: ['t1'], status: 'DISTRIBUTED', artwork: '#', createdBy: 'u1', artistId: '1', distributionPlatforms: ['Spotify', 'Apple Music', 'YouTube Music'], streams: 125430, earnings: 501.72, createdAt: '2024-01-25T10:00:00Z' },
    { id: 'r2', title: 'Thunder & Echo EP', type: 'EP', releaseDate: '2024-12-20', trackIds: ['t3'], status: 'APPROVED', artwork: '#', createdBy: 'u2', artistId: '2', distributionPlatforms: [], streams: 0, earnings: 0, createdAt: '2024-03-01T14:00:00Z' },
    { id: 'r3', title: 'Pop Collection', type: 'ALBUM', releaseDate: '2025-01-10', trackIds: ['t1', 't2'], status: 'DRAFT', artwork: '#', createdBy: 'u1', artistId: '1', distributionPlatforms: [], streams: 0, earnings: 0, createdAt: '2024-03-20T09:00:00Z' }
  ],
  collaborators: [
    { id: 'col1', releaseId: 'r1', userId: 'u3', name: 'Mike Producer', role: 'PRODUCER', status: 'ACCEPTED', invitedAt: '2024-01-26T10:00:00Z' },
    { id: 'col2', releaseId: 'r3', userId: 'u3', name: 'Mike Producer', role: 'PRODUCER', status: 'PENDING', invitedAt: '2024-03-21T09:00:00Z' }
  ],
  notifications: [
    { id: 'n1', userId: 'u1', title: 'Release Distributed', message: 'Midnight Dreams is now live on all platforms', type: 'success', isRead: false, timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'n2', userId: 'u1', title: 'New Milestone', message: 'Your track reached 100K streams!', type: 'achievement', isRead: false, timestamp: new Date(Date.now() - 7200000).toISOString() }
  ],
  ratings: {
    overallRating: 4.6,
    totalRatings: 12456,
    platformRatings: {
      Spotify: 4.7,
      'Apple Music': 4.5,
      YouTube: 4.6,
      Soundcloud: 4.4
    },
    starDistribution: { 5: 8234, 4: 2891, 3: 856, 2: 312, 1: 163 },
    sentimentScore: 0.78,
    criticsScore: 8.2,
    userScore: 4.5
  },
  webPresence: {
    googleSearchVolume: 58900,
    googleTrends: 85,
    socialMetrics: {
      'TikTok Views': 2500000,
      'TikTok Uses': 45678,
      'Instagram Mentions': 12345,
      'Twitter Mentions': 8900,
      'Facebook Shares': 5600
    },
    isViral: true,
    viralityIndex: 82.5,
    influencerReach: 5600000,
    trendingPlatforms: ['TikTok', 'Instagram', 'Spotify']
  }
};

const load = () => {
  if (!existsSync(dbPath)) {
    writeFileSync(dbPath, JSON.stringify(defaultData, null, 2));
  }
  const raw = readFileSync(dbPath, 'utf8');
  return JSON.parse(raw);
};

const save = (data) => {
  writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

export const db = {
  get() {
    return load();
  },
  write(nextData) {
    save(nextData);
    return nextData;
  },
  reset() {
    save(defaultData);
    return defaultData;
  }
};

