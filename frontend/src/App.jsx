import React, { useEffect, useState } from 'react';
import { BarChart3, Music, Upload, Users, TrendingUp } from 'lucide-react';
import { Header } from './components/layout/Header.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { LoginScreen } from './components/auth/LoginScreen.jsx';
import ResetPassword from './components/auth/ResetPassword.jsx';
import { TracksManagement } from './components/tracks/TracksManagement.jsx';
import { CollaboratorsManagement } from './components/collaborators/CollaboratorsManagement.jsx';
import { AdvancedAnalyticsDashboard } from './components/analytics/AdvancedAnalyticsDashboard.jsx';
import { authApi } from './api/auth.js';
import { getAccessibleNavItems, ROLES } from './utils/roleUtils.js';
import { createDashboardForRole } from './utils/dashboardFactory.js';

export default function HarmonyOSMusicSystem() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = async () => {
    await authApi.logout();
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  if (!currentUser) {
    // If a reset token is present in the URL, render the ResetPassword page
    try {
      const url = new URL(window.location.href);
      const token = url.searchParams.get('token');
      if (token) return <ResetPassword token={token} />;
    } catch (e) {
      // ignore invalid URL in non-browser env
    }
    return <LoginScreen onLogin={setCurrentUser} />;
  }

  // Get accessible nav items based on role
  const accessibleViews = getAccessibleNavItems(currentUser.role);
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'tracks', label: 'Tracks', icon: Music },
    { id: 'releases', label: 'Releases', icon: Upload },
    { id: 'collaborators', label: 'Collaborators', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'financial-statements', label: 'Financial Statements', icon: BarChart3 },
    { id: 'roster', label: 'Roster', icon: Users },
    { id: 'discography-credits', label: 'Credits', icon: Music },
    { id: 'user-management', label: 'User Management', icon: Users },
    { id: 'platform-health', label: 'Platform Health', icon: BarChart3 }
  ];
  
  const navItems = allNavItems.filter(item => accessibleViews.includes(item.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <div className="flex">
        <Sidebar navItems={navItems} currentView={currentView} onNavigate={setCurrentView} />
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
          {currentView === 'dashboard' &&
            createDashboardForRole(currentUser.role, { user: currentUser, onNavigate: setCurrentView })}
          {currentView === 'tracks' && <TracksManagement user={currentUser} />}
          {currentView === 'collaborators' && <CollaboratorsManagement user={currentUser} />}
          {currentView === 'analytics' && <AdvancedAnalyticsDashboard user={currentUser} />}
          {currentView === 'financial-statements' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              Financial Statements view - Showing financial data for all artists in roster.
            </div>
          )}
          {currentView === 'roster' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              Roster Management view - Manage all artists under your label.
            </div>
          )}
          {currentView === 'discography-credits' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              Discography Credits view - Your credits and royalties across all tracks.
            </div>
          )}
          {currentView === 'user-management' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              User Management view - Manage all platform users and roles.
            </div>
          )}
          {currentView === 'platform-health' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              Platform Health view - System-wide metrics and analytics.
            </div>
          )}
          {currentView === 'releases' && (
            <div className="bg-white border rounded-xl p-6 text-gray-600">
              Releases view placeholder. Wire to releases API similarly to tracks.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

