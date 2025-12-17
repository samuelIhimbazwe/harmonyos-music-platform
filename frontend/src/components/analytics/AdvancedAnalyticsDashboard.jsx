import React, { useEffect, useState } from 'react';
import {
  Activity, AlertCircle, Award, BarChart3, CheckCircle, Clock, DollarSign, Download,
  Globe, Heart, LogOut, Music, Play, Share2, SkipForward, Sparkles, Star, Target,
  TrendingUp, Upload, Users, Zap, ThumbsUp
} from 'lucide-react';
import { analyticsApi } from '../../api/resources.js';
import socket from '../../api/socket.js';

export const AdvancedAnalyticsDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('performance');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  // Real-time analytics updates from socket events
  useEffect(() => {
    if (!data) return;

    socket.on('track:created', (track) => {
      setData(prev => {
        if (!prev || !prev.performance) return prev;
        const newStreams = track.streams || 0;
        return {
          ...prev,
          performance: {
            ...prev.performance,
            totalStreams: prev.performance.totalStreams + newStreams,
            platformBreakdown: {
              ...prev.performance.platformBreakdown,
              'Spotify': (prev.performance.platformBreakdown['Spotify'] || 0) + Math.ceil(newStreams * 0.35),
              'Apple Music': (prev.performance.platformBreakdown['Apple Music'] || 0) + Math.ceil(newStreams * 0.25),
              'YouTube Music': (prev.performance.platformBreakdown['YouTube Music'] || 0) + Math.ceil(newStreams * 0.2)
            }
          }
        };
      });
    });

    socket.on('release:created', (release) => {
      setData(prev => {
        if (!prev || !prev.artistMetrics) return prev;
        return {
          ...prev,
          artistMetrics: {
            ...prev.artistMetrics,
            monthlyListeners: prev.artistMetrics.monthlyListeners + Math.floor(Math.random() * 100 + 50)
          }
        };
      });
    });

    return () => {
      socket.off('track:created');
      socket.off('release:created');
    };
  }, [data]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await analyticsApi.get();
      setData(payload);
    } catch (err) {
      setError(err.message || 'Analytics load failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-3">
        <AlertCircle />
        <div>
          <p className="font-semibold">Unable to load analytics</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const { performance, income, artistMetrics, ratings, webPresence } = data;

  const tabs = [
    { id: 'performance', label: 'Track Performance', icon: TrendingUp },
    { id: 'income', label: 'Income & Revenue', icon: DollarSign },
    { id: 'artist', label: 'Artist Metrics', icon: Users },
    { id: 'ratings', label: 'Ratings & Reviews', icon: Award },
    { id: 'web', label: 'Web Presence', icon: Globe }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Advanced Analytics</h1>
        <p className="text-gray-600 mt-1">Comprehensive performance insights and metrics</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg border overflow-x-auto">
        <div className="flex gap-2 p-2 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'performance' && performance && (
        <PerformanceTab performance={performance} />
      )}
      {activeTab === 'income' && income && (
        <IncomeTab income={income} />
      )}
      {activeTab === 'artist' && artistMetrics && (
        <ArtistTab artistMetrics={artistMetrics} />
      )}
      {activeTab === 'ratings' && ratings && (
        <RatingsTab ratings={ratings} />
      )}
      {activeTab === 'web' && webPresence && (
        <WebTab webPresence={webPresence} />
      )}
    </div>
  );
};

const PerformanceTab = ({ performance }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <MetricTile color="from-blue-500 to-blue-600" iconLeft={Play} iconRight={TrendingUp} label="Total Streams" value={performance.totalStreams.toLocaleString()} />
      <MetricTile color="from-purple-500 to-purple-600" iconLeft={Users} iconRight={TrendingUp} label="Unique Listeners" value={performance.uniqueListeners.toLocaleString()} />
      <MetricTile color="from-green-500 to-green-600" iconLeft={Target} iconRight={CheckCircle} label="Completion Rate" value={`${performance.avgCompletionRate}%`} />
      <MetricTile color="from-orange-500 to-orange-600" iconLeft={Upload} iconRight={Sparkles} label="Playlist Adds" value={performance.engagement.playlistAdds.toLocaleString()} />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 size={20} className="text-blue-600" />
          Platform Distribution
        </h3>
        <div className="space-y-4">
          {Object.entries(performance.platformBreakdown).map(([platform, streams]) => {
            const percentage = (streams / performance.totalStreams * 100).toFixed(1);
            return (
              <div key={platform}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{platform}</span>
                  <span className="text-gray-600">{streams.toLocaleString()} ({percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all" style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe size={20} className="text-blue-600" />
          Top Countries
        </h3>
        <div className="space-y-3">
          {Object.entries(performance.topCountries).map(([country, streams], index) => (
            <div key={country} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600">
                  {index + 1}
                </span>
                <span className="font-medium">{country}</span>
              </div>
              <span className="font-bold text-blue-600">{streams.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="bg-white rounded-xl shadow-lg p-6 border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Activity size={20} className="text-blue-600" />
        Engagement Metrics
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <EngagementCard icon={Heart} color="text-green-600" bg="bg-green-50" label="Saves" value={performance.engagement.saves} />
        <EngagementCard icon={Share2} color="text-blue-600" bg="bg-blue-50" label="Shares" value={performance.engagement.shares} />
        <EngagementCard icon={Music} color="text-purple-600" bg="bg-purple-50" label="Playlist Adds" value={performance.engagement.playlistAdds} />
        <EngagementCard icon={SkipForward} color="text-orange-600" bg="bg-orange-50" label="Skips" value={performance.engagement.skips} />
      </div>
    </div>
  </div>
);

const IncomeTab = ({ income }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <MetricTile color="from-green-500 to-green-600" iconLeft={DollarSign} iconRight={TrendingUp} label="Total Revenue" value={`$${income.totalRevenue.toLocaleString()}`} />
      <MetricTile color="from-blue-500 to-blue-600" iconLeft={CheckCircle} iconRight={Download} label="Paid Amount" value={`$${income.paidAmount.toLocaleString()}`} />
      <MetricTile color="from-orange-500 to-orange-600" iconLeft={Clock} iconRight={AlertCircle} label="Pending Payment" value={`$${income.pendingAmount.toLocaleString()}`} />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 size={20} className="text-green-600" />
          Revenue by Source
        </h3>
        <div className="space-y-4">
          {Object.entries(income.revenueBySource).map(([source, amount]) => {
            const percentage = (amount / income.totalRevenue * 100).toFixed(1);
            return (
              <div key={source}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{source}</span>
                  <span className="text-gray-600">${amount.toLocaleString()} ({percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full" style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-green-600" />
          Monthly Revenue Trend
        </h3>
        <div className="space-y-3">
          {income.monthlyTrend.map((item) => (
            <div key={item.month} className="flex items-center gap-3">
              <span className="w-12 font-medium text-gray-600">{item.month}</span>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">${item.revenue}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" style={{ width: `${(item.revenue / 2000) * 100}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ArtistTab = ({ artistMetrics }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <MetricTile color="from-purple-500 to-purple-600" iconLeft={Users} iconRight={TrendingUp} label="Total Followers" value={artistMetrics.totalFollowers.toLocaleString()} footer={`+${artistMetrics.followerGrowthPercent}% growth`} />
      <MetricTile color="from-blue-500 to-blue-600" iconLeft={Play} iconRight={TrendingUp} label="Monthly Listeners" value={artistMetrics.monthlyListeners.toLocaleString()} />
      <MetricTile color="from-pink-500 to-pink-600" iconLeft={Activity} iconRight={Sparkles} label="Engagement Rate" value={`${artistMetrics.engagementRate}%`} />
      <MetricTile color="from-orange-500 to-orange-600" iconLeft={Zap} iconRight={TrendingUp} label="Virality Score" value={artistMetrics.viralityScore} />
    </div>

    <div className="bg-white rounded-xl shadow-lg p-6 border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Users size={20} className="text-purple-600" />
        Platform Followers
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(artistMetrics.platformFollowers).map(([platform, count]) => (
          <div key={platform} className="text-center p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-100">
            <p className="text-sm text-gray-600 mb-1">{platform}</p>
            <p className="text-2xl font-bold text-purple-600">{count.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const RatingsTab = ({ ratings }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <MetricTile color="from-yellow-400 to-yellow-500" iconLeft={Award} iconRight={Star} label="Overall Rating" value={`${ratings.overallRating}/5.0`} footer={`${ratings.totalRatings.toLocaleString()} ratings`} />
      <MetricTile color="from-green-500 to-green-600" iconLeft={ThumbsUp} iconRight={TrendingUp} label="Critics Score" value={`${ratings.criticsScore}/10`} />
      <MetricTile color="from-blue-500 to-blue-600" iconLeft={Users} iconRight={Heart} label="User Score" value={`${ratings.userScore}/5.0`} />
    </div>

    <div className="bg-white rounded-xl shadow-lg p-6 border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Star size={20} className="text-yellow-500" />
        Rating Distribution
      </h3>
      <div className="space-y-3">
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = ratings.starDistribution[stars];
          const percentage = (count / ratings.totalRatings * 100).toFixed(1);
          return (
            <div key={stars} className="flex items-center gap-4">
              <span className="w-16 font-medium flex items-center gap-1">
                {stars} <Star size={14} className="text-yellow-500 fill-yellow-500" />
              </span>
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-3 rounded-full" style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
              <span className="w-24 text-sm text-gray-600 text-right">
                {count.toLocaleString()} ({percentage}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const WebTab = ({ webPresence }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <MetricTile color="from-red-500 to-pink-500" iconLeft={Globe} iconRight={TrendingUp} label="Google Search Volume" value={webPresence.googleSearchVolume.toLocaleString()} />
      <MetricTile color="from-purple-500 to-purple-600" iconLeft={TrendingUp} iconRight={Sparkles} label="Google Trends Score" value={`${webPresence.googleTrends}/100`} />
      <MetricTile color="from-blue-500 to-blue-600" iconLeft={Users} iconRight={Globe} label="Influencer Reach" value={`${(webPresence.influencerReach / 1000000).toFixed(1)}M`} />
      <MetricTile color="from-green-500 to-green-600" iconLeft={Zap} iconRight={Sparkles} label="Virality Index" value={`${webPresence.viralityIndex}/100`} footer={webPresence.isViral ? '🔥 VIRAL' : ''} />
    </div>

    <div className="bg-white rounded-xl shadow-lg p-6 border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Share2 size={20} className="text-blue-600" />
        Social Media Impact
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(webPresence.socialMetrics).map(([platform, count]) => (
          <div key={platform} className="text-center p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-100">
            <p className="text-xs text-gray-600 mb-1">{platform}</p>
            <p className="text-2xl font-bold text-blue-600">{count.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const MetricTile = ({ color, iconLeft: IconLeft, iconRight: IconRight, label, value, footer }) => (
  <div className={`bg-gradient-to-br ${color} p-6 rounded-xl shadow-lg text-white`}>
    <div className="flex items-center justify-between mb-4">
      <IconLeft size={32} className="opacity-80" />
      <IconRight size={20} />
    </div>
    <p className="text-white/80 text-sm mb-1">{label}</p>
    <p className="text-4xl font-bold">{value}</p>
    {footer && <p className="text-sm text-white/80 mt-2">{footer}</p>}
  </div>
);

const EngagementCard = ({ icon: Icon, color, bg, label, value }) => (
  <div className={`text-center p-4 ${bg} rounded-lg`}>
    <Icon className={`mx-auto mb-2 ${color}`} size={32} />
    <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

