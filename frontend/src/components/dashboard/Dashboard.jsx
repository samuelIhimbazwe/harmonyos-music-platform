import React, { useEffect, useState } from 'react';
import { Activity, Award, Bell, CheckCircle, DollarSign, Eye, Music, Settings, Upload } from 'lucide-react';
import { tracksApi, releasesApi, notificationsApi } from '../../api/resources.js';
import { QuickActionCard } from '../common/QuickActionCard.jsx';
import socket from '../../api/socket.js';

export const Dashboard = ({ user, onNavigate }) => {
  const [stats, setStats] = useState({ tracks: 0, releases: 0, streams: 0, earnings: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Real-time updates from socket events
  useEffect(() => {
    socket.on('track:created', (track) => {
      setStats(prev => ({
        ...prev,
        tracks: prev.tracks + 1,
        streams: prev.streams + (track.streams || 0),
        earnings: (parseFloat(prev.earnings) + (track.earnings || 0)).toFixed(2)
      }));
    });

    socket.on('release:created', (release) => {
      setStats(prev => ({ ...prev, releases: prev.releases + 1 }));
      setRecentActivity(prev => [release, ...prev.slice(0, 4)]);
    });

    socket.on('notification', (notif) => {
      setNotifications(prev => [notif, ...prev.slice(0, 4)]);
    });

    socket.on('collaborator:invited', (collab) => {
      const notif = {
        id: collab.id,
        type: 'info',
        title: 'Collaborator Invited',
        message: `${collab.name || collab.email} has been invited`
      };
      setNotifications(prev => [notif, ...prev.slice(0, 4)]);
    });

    return () => {
      socket.off('track:created');
      socket.off('release:created');
      socket.off('notification');
      socket.off('collaborator:invited');
    };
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
        tracks: tracks.length,
        releases: releases.length,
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
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{user.role}</span>
          </p>
        </div>
        <button onClick={() => onNavigate('settings')} className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
          <Settings size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Music} title="Total Tracks" value={stats.tracks} color="from-blue-500 to-blue-600" />
        <StatCard icon={Upload} title="Total Releases" value={stats.releases} color="from-purple-500 to-purple-600" />
        <StatCard icon={Eye} title="Total Streams" value={stats.streams.toLocaleString()} color="from-green-500 to-green-600" />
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
                    <p className="text-sm text-gray-600">{item.type} • {item.trackIds.length} tracks</p>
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
        <QuickActionCard icon={Upload} title="Upload Track" description="Add new music" color="from-blue-500 to-blue-600" onClick={() => onNavigate('tracks')} />
        <QuickActionCard icon={Music} title="Create Release" description="Launch your music" color="from-purple-500 to-purple-600" onClick={() => onNavigate('releases')} />
        <QuickActionCard icon={Activity} title="Collaborators" description="Invite team members" color="from-green-500 to-green-600" onClick={() => onNavigate('collaborators')} />
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, color }) => (
  <div className={`bg-gradient-to-br ${color} p-6 rounded-xl shadow-lg text-white`}>
    <div className="flex items-center justify-between mb-4">
      <Icon size={32} className="opacity-80" />
      <Activity size={20} />
    </div>
    <p className="text-white/80 text-sm mb-1">{title}</p>
    <p className="text-4xl font-bold">{value}</p>
  </div>
);

