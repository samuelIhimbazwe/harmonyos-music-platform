import React, { useEffect, useState } from 'react';
import { Activity, Award, Bell, CheckCircle, DollarSign, Eye, Music, Users, TrendingUp, Heart } from 'lucide-react';
import { tracksApi, releasesApi, notificationsApi } from '../../api/resources.js';
import { QuickActionCard } from '../common/QuickActionCard.jsx';

export const ArtistDashboard = ({ user, onNavigate }) => {
  const [stats, setStats] = useState({
    activeListeners: 0,
    fanBase: 0,
    viralityScore: 0,
    tracks: 0,
    streams: 0,
    earnings: 0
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

      const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
      const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);

      setStats({
        activeListeners: Math.floor(totalStreams * 0.15), // Estimated from streams
        fanBase: Math.floor(totalStreams / 100),
        viralityScore: Math.min(95, Math.floor(totalStreams / 1000)),
        tracks: tracks.length,
        streams: totalStreams,
        earnings: totalEarnings.toFixed(2)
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
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user.name} {user.avatar}</h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">Growth & Fan Engagement</span>
            <span className="text-xs">Metric: Active Listeners</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} title="Active Listeners" value={stats.activeListeners.toLocaleString()} color="from-blue-500 to-blue-600" />
        <StatCard icon={Heart} title="Fan Base" value={stats.fanBase.toLocaleString()} color="from-pink-500 to-pink-600" />
        <StatCard icon={TrendingUp} title="Virality Score" value={`${stats.viralityScore}%`} color="from-green-500 to-green-600" />
        <StatCard icon={DollarSign} title="Total Earnings" value={`$${stats.earnings}`} color="from-orange-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity size={20} className="text-blue-600" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Music size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-gray-600">{item.type} • {(item.track_ids || []).length} tracks</p>
                  </div>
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

        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell size={20} className="text-blue-600" />
            Notifications
          </h3>
          <div className="space-y-3">
            {notifications.length > 0 ? notifications.map((notif) => (
              <div key={notif.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-2">
                  {notif.type === 'achievement' && <Award size={16} className="text-yellow-600 mt-1" />}
                  {notif.type === 'success' && <CheckCircle size={16} className="text-green-600 mt-1" />}
                  {notif.type === 'info' && <Bell size={16} className="text-blue-600 mt-1" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{notif.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-center text-gray-500 py-8">No notifications</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <QuickActionCard icon={Music} title="Upload Track" description="Add new music" color="from-blue-500 to-blue-600" onClick={() => onNavigate('tracks')} />
        <QuickActionCard icon={Music} title="Create Release" description="Launch your music" color="from-purple-500 to-purple-600" onClick={() => onNavigate('releases')} />
        <QuickActionCard icon={TrendingUp} title="View Analytics" description="Check fan engagement" color="from-green-500 to-green-600" onClick={() => onNavigate('analytics')} />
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
