import React, { useEffect, useState } from 'react';
import { Activity, Award, Bell, CheckCircle, DollarSign, Music, TrendingUp, Headphones } from 'lucide-react';
import { tracksApi, notificationsApi } from '../../api/resources.js';
import { QuickActionCard } from '../common/QuickActionCard.jsx';

export const ProducerDashboard = ({ user, onNavigate }) => {
  const [stats, setStats] = useState({
    tracksInvolved: 0,
    totalRoyalties: 0,
    splitPayments: 0,
    credits: 0,
    pendingPayments: 0,
    totalEarnings: 0
  });
  const [recentCredits, setRecentCredits] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [tracksRes, notifsRes] = await Promise.all([
        tracksApi.list(),
        notificationsApi.list()
      ]);
      const tracks = tracksRes.data || [];
      const notifs = notifsRes.data || [];

      const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
      const royaltyShare = totalEarnings * 0.15; // 15% royalty share for producers

      setStats({
        tracksInvolved: tracks.length,
        totalRoyalties: royaltyShare.toFixed(2),
        splitPayments: (royaltyShare * 0.8).toFixed(2),
        credits: tracks.length * 2, // Estimated credits
        pendingPayments: Math.floor(tracks.length * 0.3),
        totalEarnings: totalEarnings.toFixed(2)
      });
      
      // Mock credits data
      setRecentCredits(tracks.slice(0, 4).map(t => ({
        id: t.id,
        track: t.title,
        artist: 'Various Artists',
        role: 'Production',
        status: 'Credited',
        earnedPoints: Math.floor(Math.random() * 500) + 100
      })));
      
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
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Producer Credits & Royalties {user.avatar}</h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Credits & Split Payments</span>
            <span className="text-xs">Metric: Points / Royalties</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Music} title="Tracks Involved" value={stats.tracksInvolved} color="from-green-500 to-green-600" />
        <StatCard icon={TrendingUp} title="Total Royalties" value={`$${stats.totalRoyalties}`} color="from-blue-500 to-blue-600" />
        <StatCard icon={DollarSign} title="Split Payments" value={`$${stats.splitPayments}`} color="from-purple-500 to-purple-600" />
        <StatCard icon={Award} title="Credits Earned" value={stats.credits} color="from-orange-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Headphones size={20} className="text-green-600" />
            Discography Credits
          </h3>
          <div className="space-y-3">
            {recentCredits.map((credit) => (
              <div key={credit.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div>
                  <p className="font-medium">{credit.track}</p>
                  <p className="text-sm text-gray-600">{credit.role} • {credit.artist}</p>
                  <p className="text-xs text-green-600 mt-1">+{credit.earnedPoints} points</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                  {credit.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <h3 className="text-lg font-semibold mb-4">Payment Status</h3>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-green-700 text-sm font-medium mb-2">Received</p>
              <p className="text-3xl font-bold text-green-600">${stats.splitPayments}</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-yellow-700 text-sm font-medium mb-2">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pendingPayments} payments</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell size={20} className="text-green-600" />
          Notifications
        </h3>
        <div className="space-y-3">
          {notifications.length > 0 ? notifications.map((notif) => (
            <div key={notif.id} className="p-3 bg-green-50 border border-green-200 rounded-lg">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QuickActionCard icon={Music} title="View Your Credits" description="Browse discography" color="from-green-500 to-green-600" onClick={() => onNavigate('discography-credits')} />
        <QuickActionCard icon={TrendingUp} title="Royalty Analytics" description="Track earning trends" color="from-blue-500 to-blue-600" onClick={() => onNavigate('analytics')} />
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
