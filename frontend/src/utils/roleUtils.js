// Role-based access control utilities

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
    uniqueTab: 'Fan Base / Virality',
    color: 'from-blue-500 to-blue-600',
    navItems: ['dashboard', 'tracks', 'releases', 'collaborators', 'analytics'],
    dashboardMetrics: ['activeListeners', 'fanBase', 'viralityScore', 'streams']
  },
  [ROLES.LABEL]: {
    name: 'Label / Manager',
    primaryGoal: 'ROI & Roster Performance',
    keyMetric: 'Recoupment Status',
    scope: 'Multiple Artists (Roster)',
    uniqueTab: 'Financial Statements',
    color: 'from-purple-500 to-purple-600',
    navItems: ['dashboard', 'financial-statements', 'roster', 'analytics'],
    dashboardMetrics: ['recoupmentStatus', 'rosterPerformance', 'roi', 'artistEarnings']
  },
  [ROLES.PRODUCER]: {
    name: 'Producer',
    primaryGoal: 'Credits & Split Payments',
    keyMetric: 'Points / Royalties',
    scope: 'Specific Tracks Only',
    uniqueTab: 'Discography Credits',
    color: 'from-green-500 to-green-600',
    navItems: ['dashboard', 'discography-credits', 'tracks', 'analytics'],
    dashboardMetrics: ['royalties', 'credits', 'tracksInvolvedIn', 'splitPayments']
  },
  [ROLES.ADMIN]: {
    name: 'Admin',
    primaryGoal: 'Platform Health & Revenue',
    keyMetric: 'Total Platform Gross',
    scope: 'Global Data (All Users)',
    uniqueTab: 'User Management',
    color: 'from-orange-500 to-orange-600',
    navItems: ['dashboard', 'user-management', 'analytics', 'platform-health'],
    dashboardMetrics: ['totalPlatformGross', 'userCount', 'platformHealth', 'revenue']
  }
};

export const getRoleConfig = (role) => {
  return ROLE_CONFIG[role] || null;
};

export const canAccessView = (userRole, viewId) => {
  const config = getRoleConfig(userRole);
  return config ? config.navItems.includes(viewId) : false;
};

export const getAccessibleNavItems = (userRole) => {
  const config = getRoleConfig(userRole);
  return config ? config.navItems : [];
};

export const isAdmin = (userRole) => userRole === ROLES.ADMIN;

export const isArtist = (userRole) => userRole === ROLES.ARTIST;

export const isLabelManager = (userRole) => userRole === ROLES.LABEL;

export const isProducer = (userRole) => userRole === ROLES.PRODUCER;
