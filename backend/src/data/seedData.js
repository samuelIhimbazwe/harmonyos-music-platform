export const seedData = {
  users: [
    { id: 'u1', email: 'luna@harmonyos.com', password: 'password123', role: 'ARTIST', name: 'Luna Rivers', artist_id: '1', avatar: '👩‍🎤' },
    { id: 'u3', email: 'producer@harmonyos.com', password: 'password123', role: 'PRODUCER', name: 'Mike Producer', artist_id: null, avatar: '🎧' },
    { id: 'u4', email: 'label@harmonyos.com', password: 'password123', role: 'LABEL', name: 'Label Manager', artist_id: null, avatar: '🏢' },
    { id: 'u5', email: 'admin@harmonyos.com', password: 'password123', role: 'ADMIN', name: 'System Admin', artist_id: null, avatar: '👑' }
  ],
  tracks: [
    { id: 't1', title: 'Midnight Dreams', artist_id: '1', duration: 243, genre: 'Pop', isrc_code: 'USRC001', file_format: 'MP3', file_name: 'midnight.mp3', file_url: '#', created_by: 'u1', status: 'VALIDATED', streams: 125430, earnings: 501.72, created_at: '2024-01-20T10:00:00Z', mood: null, tempo: null },
    { id: 't2', title: 'Chasing Stars', artist_id: '1', duration: 198, genre: 'Pop', isrc_code: 'USRC002', file_format: 'WAV', file_name: 'stars.wav', file_url: '#', created_by: 'u1', status: 'VALIDATED', streams: 89234, earnings: 356.94, created_at: '2024-01-22T11:00:00Z', mood: null, tempo: null },
    { id: 't3', title: 'Thunder Road', artist_id: '2', duration: 267, genre: 'Rock', isrc_code: 'USRC003', file_format: 'FLAC', file_name: 'thunder.flac', file_url: '#', created_by: 'u2', status: 'VALIDATED', streams: 156789, earnings: 627.16, created_at: '2024-02-25T14:00:00Z', mood: null, tempo: null }
  ],
  releases: [
    { id: 'r1', title: 'Midnight Dreams - Single', type: 'SINGLE', release_date: '2024-12-15', track_ids: ['t1'], status: 'DISTRIBUTED', artwork: '#', created_by: 'u1', artist_id: '1', distribution_platforms: ['Spotify', 'Apple Music', 'YouTube Music'], streams: 125430, earnings: 501.72, created_at: '2024-01-25T10:00:00Z' },
    { id: 'r2', title: 'Thunder & Echo EP', type: 'EP', release_date: '2024-12-20', track_ids: ['t3'], status: 'APPROVED', artwork: '#', created_by: 'u2', artist_id: '2', distribution_platforms: [], streams: 0, earnings: 0, created_at: '2024-03-01T14:00:00Z' },
    { id: 'r3', title: 'Pop Collection', type: 'ALBUM', release_date: '2025-01-10', track_ids: ['t1', 't2'], status: 'DRAFT', artwork: '#', created_by: 'u1', artist_id: '1', distribution_platforms: [], streams: 0, earnings: 0, created_at: '2024-03-20T09:00:00Z' }
  ],
  collaborators: [
    { id: 'col1', release_id: 'r1', user_id: 'u3', email: 'producer@harmonyos.com', name: 'Mike Producer', role: 'PRODUCER', status: 'ACCEPTED', invited_at: '2024-01-26T10:00:00Z', invited_by: 'u1' },
    { id: 'col2', release_id: 'r3', user_id: 'u3', email: 'producer@harmonyos.com', name: 'Mike Producer', role: 'PRODUCER', status: 'PENDING', invited_at: '2024-03-21T09:00:00Z', invited_by: 'u1' }
  ],
  notifications: [
    { id: 'n1', user_id: 'u1', title: 'Release Distributed', message: 'Midnight Dreams is now live on all platforms', type: 'success', is_read: false, timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'n2', user_id: 'u1', title: 'New Milestone', message: 'Your track reached 100K streams!', type: 'achievement', is_read: false, timestamp: new Date(Date.now() - 7200000).toISOString() }
  ],
  meta: {
    ratings: {
      overallRating: 4.6,
      totalRatings: 12456,
      platformRatings: { Spotify: 4.7, 'Apple Music': 4.5, YouTube: 4.6, Soundcloud: 4.4 },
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
  }
};

