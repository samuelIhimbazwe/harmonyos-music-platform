// Role definitions and role-based access control utilities

export const ROLES = {
  ARTIST: 'ARTIST',
  PRODUCER: 'PRODUCER',
  LABEL: 'LABEL',
  ADMIN: 'ADMIN'
};

export const ROLE_CONFIG = {
  [ROLES.ARTIST]: {
    name: 'Artist',
    primaryGoal: 'Growth & Fan Engagement',
    keyMetric: 'Active Listeners',
    scope: 'Own Data Only',
    uniqueTab: 'Fan Base / Virality'
  },
  [ROLES.LABEL]: {
    name: 'Label / Manager',
    primaryGoal: 'ROI & Roster Performance',
    keyMetric: 'Recoupment Status',
    scope: 'Multiple Artists (Roster)',
    uniqueTab: 'Financial Statements'
  },
  [ROLES.PRODUCER]: {
    name: 'Producer',
    primaryGoal: 'Credits & Split Payments',
    keyMetric: 'Points / Royalties',
    scope: 'Specific Tracks Only',
    uniqueTab: 'Discography Credits'
  },
  [ROLES.ADMIN]: {
    name: 'Admin',
    primaryGoal: 'Platform Health & Revenue',
    keyMetric: 'Total Platform Gross',
    scope: 'Global Data (All Users)',
    uniqueTab: 'User Management'
  }
};

export const getRoleConfig = (role) => {
  return ROLE_CONFIG[role] || null;
};

export const isAdmin = (userRole) => userRole === ROLES.ADMIN;

export const isArtist = (userRole) => userRole === ROLES.ARTIST;

export const isLabelManager = (userRole) => userRole === ROLES.LABEL;

export const isProducer = (userRole) => userRole === ROLES.PRODUCER;

/**
 * Get filter criteria based on user role
 * Used to filter data in API responses
 */
export const getDataFilterByRole = (user) => {
  switch (user.role) {
    case ROLES.ARTIST:
      // Artists see only their own tracks and releases
      return {
        type: 'artist',
        artistId: user.artistId,
        userId: user.id
      };
    case ROLES.PRODUCER:
      // Producers see only tracks they're credited on
      return {
        type: 'producer',
        userId: user.id
      };
    case ROLES.LABEL:
      // Label managers see all artists in their roster
      return {
        type: 'label',
        userId: user.id
      };
    case ROLES.ADMIN:
      // Admins see everything
      return {
        type: 'admin'
      };
    default:
      return { type: 'artist', artistId: user.artistId };
  }
};
