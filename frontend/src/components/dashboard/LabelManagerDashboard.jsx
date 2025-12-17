import React, { useEffect, useState } from 'react';
import { Activity, Award, Bell, CheckCircle, DollarSign, TrendingUp, BarChart3, PieChart } from 'lucide-react';
import { tracksApi, releasesApi, notificationsApi } from '../../api/resources.js';
import { QuickActionCard } from '../common/QuickActionCard.jsx';

export const LabelManagerDashboard = ({ user, onNavigate }) => {
  const [stats, setStats] = useState({
    rosterSize: 0,
    recoupmentStatus: '0%',
    totalROI: 0,
    artistEarnings: 0,
    distributedReleases: 0,
    pendingApprovals: 0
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
      const distributedReleases = releases.filter(r => r.status === 'DISTRIBUTED').length;
      const pendingApprovals = releases.filter(r => r.status === 'DRAFT' || r.status === 'PENDING').length;

      // Estimate recoupment and ROI
      const estimatedRecoupment = Math.min(100, Math.floor((totalEarnings / 5000) * 100));

      setStats({
        rosterSize: 4, // Multiple artists
        recoupmentStatus: `${estimatedRecoupment}%`,
        totalROI: (totalEarnings * 0.25).toFixed(2), // 25% ROI on earnings
        artistEarnings: totalEarnings.toFixed(2),
        distributedReleases,
        pendingApprovals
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
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Roster Management {user.avatar}</h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">ROI & Roster Performance</span>
            <span className="text-xs">Metric: Recoupment Status</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={BarChart3} title="Roster Size" value={stats.rosterSize} color="from-purple-500 to-purple-600" />
        <StatCard icon={TrendingUp} title="Recoupment Status" value={stats.recoupmentStatus} color="from-blue-500 to-blue-600" />
        <StatCard icon={DollarSign} title="Artist Earnings" value={`$${stats.artistEarnings}`} color="from-green-500 to-green-600" />
        <StatCard icon={PieChart} title="Total ROI" value={`$${stats.totalROI}`} color="from-orange-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4">Release Distribution Status</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-green-700 text-sm font-medium">Distributed</p>
              <p className="text-3xl font-bold text-green-600">{stats.distributedReleases}</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-yellow-700 text-sm font-medium">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingApprovals}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell size={20} className="text-purple-600" />
            Notifications
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {notifications.length > 0 ? notifications.map((notif) => (
              <div key={notif.id} className="p-2 bg-purple-50 border border-purple-200 rounded text-sm">
                <p className="font-medium text-purple-900">{notif.title}</p>
                <p className="text-xs text-purple-700">{notif.message}</p>
              </div>
            )) : (
              <p className="text-center text-gray-500 py-4">No notifications</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Activity size={20} className="text-purple-600" />
          Recent Releases
        </h3>
        <div className="space-y-3">
          {recentActivity.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-gray-600">{item.type} • {item.artist_id}</p>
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
        <QuickActionCard icon={BarChart3} title="Financial Statements" description="View detailed financials" color="from-purple-500 to-purple-600" onClick={() => onNavigate('financial-statements')} />
        <QuickActionCard icon={TrendingUp} title="Roster Analytics" description="Track artist performance" color="from-blue-500 to-blue-600" onClick={() => onNavigate('analytics')} />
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
