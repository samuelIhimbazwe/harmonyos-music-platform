import React, { useEffect, useState } from 'react';
import { Activity, Award, Bell, CheckCircle, DollarSign, Users, TrendingUp, Shield, BarChart3 } from 'lucide-react';
import { tracksApi, releasesApi, notificationsApi } from '../../api/resources.js';
import { QuickActionCard } from '../common/QuickActionCard.jsx';

export const AdminDashboard = ({ user, onNavigate }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPlatformGross: 0,
    activeArtists: 0,
    totalTracks: 0,
    platformHealth: 95,
    monthlyRevenue: 0,
    totalReleases: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [tracksRes, releasesRes, notifsRes] = await Promise.all([
        tracksApi.list(),
        releasesApi.list(),
        notificationsApi.list()
      ]);
      const tracks = tracksRes.data || [];
      const releases = releasesRes.data || [];
      const notifs = notifsRes.data || [];

      const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
      const platformGross = totalEarnings * 1.3; // Platform takes 30% commission
      
      setStats({
        totalUsers: 4, // Demo users
        totalPlatformGross: platformGross.toFixed(2),
        activeArtists: 2,
        totalTracks: tracks.length,
        platformHealth: 98, // High health
        monthlyRevenue: (platformGross * 0.3).toFixed(2),
        totalReleases: releases.length
      });
      setRecentActivity(releases.slice(0, 5));
      setNotifications(notifs.slice(0, 5));
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Platform Administration {user.avatar}</h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">Platform Health & Revenue</span>
            <span className="text-xs">Metric: Total Platform Gross</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} title="Total Users" value={stats.totalUsers} color="from-orange-500 to-orange-600" />
        <StatCard icon={DollarSign} title="Platform Gross" value={`$${stats.totalPlatformGross}`} color="from-red-500 to-red-600" />
        <StatCard icon={TrendingUp} title="Monthly Revenue" value={`$${stats.monthlyRevenue}`} color="from-green-500 to-green-600" />
        <StatCard icon={Shield} title="Platform Health" value={`${stats.platformHealth}%`} color="from-blue-500 to-blue-600" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4">System Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-orange-700">Active Artists</span>
              <span className="font-bold text-orange-600">{stats.activeArtists}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-700">Total Tracks</span>
              <span className="font-bold text-blue-600">{stats.totalTracks}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-700">Total Releases</span>
              <span className="font-bold text-green-600">{stats.totalReleases}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-red-700">API Status</span>
              <span className="font-bold text-green-600">Operational</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell size={20} className="text-orange-600" />
            System Notifications
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {notifications.length > 0 ? notifications.map((notif) => (
              <div key={notif.id} className="p-2 bg-orange-50 border border-orange-200 rounded text-sm">
                <p className="font-medium text-orange-900">{notif.title}</p>
                <p className="text-xs text-orange-700">{notif.message}</p>
              </div>
            )) : (
              <p className="text-center text-gray-500 py-4">No alerts</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Activity size={20} className="text-orange-600" />
          Recent Releases (All Users)
        </h3>
        <div className="space-y-3">
          {recentActivity.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-gray-600">{item.type} • Artist ID: {item.artist_id}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                item.status === 'DISTRIBUTED' ? 'bg-green-100 text-green-800' :
                item.status === 'APPROVED' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QuickActionCard icon={Users} title="User Management" description="Manage all users & roles" color="from-orange-500 to-orange-600" onClick={() => onNavigate('user-management')} />
        <QuickActionCard icon={BarChart3} title="Platform Analytics" description="View system-wide metrics" color="from-red-500 to-red-600" onClick={() => onNavigate('platform-health')} />
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, color }) => (
  <div className={`bg-gradient-to-br ${color} p-6 rounded-xl shadow-lg text-white`}>
    <div className="flex items-center justify-between mb-4">
      <Icon size={32} className="opacity-80" />
    </div>
    <p className="text-white/80 text-sm mb-1">{title}</p>
    <p className="text-4xl font-bold">{value}</p>
  </div>
);
