import React, { useEffect, useState } from 'react';
import { CheckCircle, Music, Play, RefreshCw, Search, Upload, X, Eye } from 'lucide-react';
import { tracksApi } from '../../api/resources.js';

export const TracksManagement = ({ user }) => {
  const [tracks, setTracks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [filterGenre, setFilterGenre] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    artistId: user.artistId || '',
    duration: '',
    genre: '',
    isrcCode: '',
    file: null,
    mood: '',
    tempo: ''
  });

  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    try {
      const result = await tracksApi.list();
      setTracks(result.data || []);
    } catch (error) {
      console.error('Load tracks error:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData({ ...formData, file });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      // demo upload progress
      let progress = 0;
      const timer = setInterval(() => {
        progress += 15;
        setUploadProgress(Math.min(progress, 100));
        if (progress >= 100) clearInterval(timer);
      }, 200);

      const trackData = {
        title: formData.title,
        artistId: formData.artistId,
        duration: parseInt(formData.duration, 10),
        genre: formData.genre,
        isrcCode: formData.isrcCode || `USRC${Date.now()}`,
        mood: formData.mood,
        tempo: formData.tempo,
        fileUrl: '#',
        fileName: formData.file?.name,
        fileFormat: formData.file?.name?.split('.')?.pop()?.toUpperCase(),
        createdBy: user.id,
        status: 'VALIDATED',
        streams: 0,
        earnings: 0
      };

      await tracksApi.create(trackData);
      await loadTracks();

      setShowForm(false);
      setFormData({ title: '', artistId: user.artistId || '', duration: '', genre: '', isrcCode: '', file: null, mood: '', tempo: '' });
      setUploadProgress(0);
    } catch (error) {
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const filteredTracks = tracks
    .filter((t) => t.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter((t) => filterGenre === 'all' || t.genre === filterGenre)
    .sort((a, b) => {
      if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'popular') return (b.streams || 0) - (a.streams || 0);
      if (sortBy === 'earnings') return (b.earnings || 0) - (a.earnings || 0);
      return 0;
    });

  const genres = [...new Set(tracks.map((t) => t.genre))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Tracks</h1>
          <p className="text-gray-600 mt-1">Upload and manage your music</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 shadow-lg">
          <Upload size={20} />
          Upload Track
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-4 border flex items-center gap-4 flex-wrap">
        <div className="flex-1 relative min-w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input type="text" placeholder="Search tracks..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)} className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          <option value="all">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          <option value="recent">Most Recent</option>
          <option value="popular">Most Popular</option>
          <option value="earnings">Highest Earnings</option>
        </select>
        <button onClick={loadTracks} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Refresh">
          <RefreshCw size={20} />
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Upload New Track</h2>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <Upload className="mx-auto text-gray-400 mb-3" size={48} />
              <label className="cursor-pointer">
                <span className="text-blue-600 hover:text-blue-700 font-semibold text-lg">Choose audio file</span>
                <input type="file" accept="audio/*,.mp3,.wav,.flac" onChange={handleFileChange} className="hidden" required />
              </label>
              <p className="text-sm text-gray-500 mt-2">MP3, WAV, or FLAC (max 100MB)</p>
              {formData.file && (
                <div className="mt-3 flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle size={20} />
                  <span className="font-medium">{formData.file.name}</span>
                </div>
              )}
            </div>

            {uploading && (
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900">Uploading...</span>
                  <span className="text-sm font-medium text-blue-900">{Math.round(uploadProgress)}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Track Title *" value={formData.title} onChange={(v) => setFormData({ ...formData, title: v })} required disabled={uploading} />
              <Input label="Duration (seconds) *" type="number" value={formData.duration} onChange={(v) => setFormData({ ...formData, duration: v })} required disabled={uploading} />
              <Select label="Genre *" value={formData.genre} onChange={(v) => setFormData({ ...formData, genre: v })} options={['Pop', 'Rock', 'Hip Hop', 'Electronic', 'R&B', 'Jazz', 'Classical']} required disabled={uploading} />
              <Input label="ISRC Code" value={formData.isrcCode} onChange={(v) => setFormData({ ...formData, isrcCode: v })} placeholder="US-XXX-XX-XXXXX" disabled={uploading} />
              <Select label="Mood" value={formData.mood} onChange={(v) => setFormData({ ...formData, mood: v })} options={['Happy', 'Sad', 'Energetic', 'Calm', 'Aggressive']} disabled={uploading} />
              <Input label="Tempo (BPM)" type="number" value={formData.tempo} onChange={(v) => setFormData({ ...formData, tempo: v })} placeholder="120" disabled={uploading} />
            </div>

            <button type="submit" disabled={uploading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold disabled:opacity-50 shadow-lg">
              {uploading ? 'Uploading...' : 'Upload & Validate Track'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Track</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Genre</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Duration</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Streams</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Earnings</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredTracks.map((track) => (
              <tr key={track.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg">
                      <Play size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="font-medium">{track.title}</p>
                      <p className="text-xs text-gray-500">{track.fileName}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                    {track.genre}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-700">{track.duration}s</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <Eye size={14} className="text-gray-400" />
                    <span className="font-medium">{(track.streams || 0).toLocaleString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="font-medium text-green-600">${(track.earnings || 0).toFixed(2)}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1 w-fit">
                    <CheckCircle size={14} />
                    {track.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredTracks.length === 0 && (
          <div className="text-center py-12">
            <Music className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No tracks found</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Input = ({ label, value, onChange, type = 'text', ...rest }) => (
  <div>
    <label className="block text-sm font-semibold mb-2">{label}</label>
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" {...rest} />
  </div>
);

const Select = ({ label, value, onChange, options = [], ...rest }) => (
  <div>
    <label className="block text-sm font-semibold mb-2">{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" {...rest}>
      <option value="">Select</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

