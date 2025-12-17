import React from 'react';
import { ArtistDashboard } from '../components/dashboard/ArtistDashboard.jsx';
import { LabelManagerDashboard } from '../components/dashboard/LabelManagerDashboard.jsx';
import { ProducerDashboard } from '../components/dashboard/ProducerDashboard.jsx';
import { AdminDashboard } from '../components/dashboard/AdminDashboard.jsx';
import { Dashboard } from '../components/dashboard/Dashboard.jsx';
import { ROLES } from './roleUtils.js';

/**
 * DashboardFactory
 * ----------------
 * Simple Factory pattern that returns the appropriate
 * dashboard component for a given user role.
 */
export const createDashboardForRole = (role, { user, onNavigate }) => {
  switch (role) {
    case ROLES.ARTIST:
      return <ArtistDashboard user={user} onNavigate={onNavigate} />;
    case ROLES.LABEL:
      return <LabelManagerDashboard user={user} onNavigate={onNavigate} />;
    case ROLES.PRODUCER:
      return <ProducerDashboard user={user} onNavigate={onNavigate} />;
    case ROLES.ADMIN:
      return <AdminDashboard user={user} onNavigate={onNavigate} />;
    default:
      return <Dashboard user={user} onNavigate={onNavigate} />;
  }
};


