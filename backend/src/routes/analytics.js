import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../data/pg.js';
import { ROLES, getDataFilterByRole } from '../utils/roleUtils.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const filter = getDataFilterByRole(req.user);
  
  // Build WHERE clause based on role
  let whereClause = '';
  const params = [];
  
  if (filter.type === 'artist') {
    whereClause = 'WHERE artist_id = $1';
    params.push(filter.artistId);
  } else if (filter.type === 'producer') {
    whereClause = 'WHERE created_by = $1';
    params.push(filter.userId);
  }
  
  const tracksQuery = `SELECT * FROM tracks ${whereClause}`;
  const tracksRes = await query(tracksQuery, params.length ? params : undefined);
  const tracks = tracksRes.rows;

  const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const uniqueListeners = Math.round(totalStreams * 0.48);
  const avgCompletionRate = 87.5;

  const platformBreakdown = {
    Spotify: Math.round(totalStreams * 0.49),
    'Apple Music': Math.round(totalStreams * 0.27),
    'YouTube Music': Math.round(totalStreams * 0.17),
    'Amazon Music': Math.round(totalStreams * 0.06),
    Tidal: Math.round(totalStreams * 0.01),
    Deezer: Math.round(totalStreams * 0.01)
  };

  const topCountries = {
    USA: Math.round(totalStreams * 0.33),
    UK: Math.round(totalStreams * 0.12),
    Canada: Math.round(totalStreams * 0.08),
    Germany: Math.round(totalStreams * 0.06),
    Australia: Math.round(totalStreams * 0.04)
  };

  const performance = {
    totalStreams,
    uniqueListeners,
    avgCompletionRate,
    platformBreakdown,
    topCountries,
    engagement: {
      saves: 45678,
      shares: 12345,
      playlistAdds: 23456,
      skips: 8900
    }
  };

  const earnings = tracks.reduce((sum, t) => sum + Number(t.earnings || 0), 0);
  
  // Role-based earnings calculation
  let userEarnings = earnings;
  if (filter.type === 'producer') {
    // Producers get 15% royalty share
    userEarnings = earnings * 0.15;
  } else if (filter.type === 'label') {
    // Label managers see total roster earnings
    userEarnings = earnings;
  }
  
  const income = {
    totalRevenue: parseFloat(userEarnings.toFixed(2)),
    paidAmount: parseFloat((userEarnings * 0.77).toFixed(2)),
    pendingAmount: parseFloat((userEarnings * 0.23).toFixed(2)),
    revenueBySource: {
      Streaming: parseFloat((userEarnings * 0.8).toFixed(2)),
      Downloads: parseFloat((userEarnings * 0.12).toFixed(2)),
      'Physical Sales': parseFloat((userEarnings * 0.05).toFixed(2)),
      'Sync Licensing': parseFloat((userEarnings * 0.02).toFixed(2)),
      'Performance Royalties': parseFloat((userEarnings * 0.01).toFixed(2))
    },
    monthlyTrend: [
      { month: 'Jan', revenue: 850 },
      { month: 'Feb', revenue: 920 },
      { month: 'Mar', revenue: 1150 },
      { month: 'Apr', revenue: 1380 },
      { month: 'May', revenue: 1620 },
      { month: 'Jun', revenue: 1890 }
    ]
  };

  const artistMetrics = {
    totalFollowers: 456789,
    monthlyListeners: 1245678,
    followerGrowth: 12345,
    followerGrowthPercent: 2.78,
    engagementRate: 4.5,
    platformFollowers: {
      Spotify: 180000,
      'Apple Music': 95000,
      YouTube: 125000,
      Instagram: 45000,
      TikTok: 8000,
      Twitter: 3789
    },
    viralityScore: 78.5,
    playlistPlacements: 234
  };

  // Only fetch meta data for admin and artists
  let ratings = null;
  let webPresence = null;
  
  if (req.user.role === ROLES.ARTIST || req.user.role === ROLES.ADMIN) {
    const ratingsData = (await query("SELECT value FROM meta WHERE key = 'ratings'")).rows[0]?.value;
    const webPresenceData = (await query("SELECT value FROM meta WHERE key = 'webPresence'")).rows[0]?.value;
    ratings = ratingsData;
    webPresence = webPresenceData;
  }

  return res.json({ 
    performance, 
    income, 
    artistMetrics, 
    ratings, 
    webPresence,
    userRole: req.user.role
  });
});

export default router;
