import React, { useEffect, useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import { collaboratorsApi, releasesApi } from '../../api/resources.js';

export const CollaboratorsManagement = ({ user }) => {
  const [collaborators, setCollaborators] = useState([]);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('PRODUCER');
  const [selectedRelease, setSelectedRelease] = useState('');
  const [releases, setReleases] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [collabsRes, releasesRes] = await Promise.all([
      collaboratorsApi.list(),
      releasesApi.list()
    ]);
    setCollaborators(collabsRes.data || []);
    setReleases(releasesRes.data || []);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    const inviteData = {
      releaseId: selectedRelease,
      email: inviteEmail,
      role: inviteRole,
      invitedBy: user.id,
      status: 'PENDING',
      invitedAt: new Date().toISOString()
    };
    await collaboratorsApi.invite(inviteData);
    await loadData();
    setShowInviteForm(false);
    setInviteEmail('');
    setSelectedRelease('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Collaborators</h1>
          <p className="text-gray-600 mt-1">Invite and manage team members</p>
        </div>
        <button onClick={() => setShowInviteForm(true)} className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-green-800 shadow-lg">
          <Plus size={20} />
          Invite Collaborator
        </button>
      </div>

      {showInviteForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Invite Collaborator</h2>
            <button onClick={() => setShowInviteForm(false)}>
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleInvite} className="space-y-4">
            <Input label="Email Address *" type="email" value={inviteEmail} onChange={setInviteEmail} placeholder="collaborator@email.com" required />
            <div>
              <label className="block text-sm font-semibold mb-2">Select Release *</label>
              <select value={selectedRelease} onChange={(e) => setSelectedRelease(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500" required>
                <option value="">Choose a release</option>
                {releases.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Role *</label>
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500" required>
                <option value="PRODUCER">Producer</option>
                <option value="MIXER">Mixer</option>
                <option value="FEATURED_ARTIST">Featured Artist</option>
                <option value="SONGWRITER">Songwriter</option>
              </select>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-lg hover:from-green-700 hover:to-green-800 font-semibold shadow-lg">
              <Send className="inline mr-2" size={18} />
              Send Invitation
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collaborators.map((collab) => {
          const release = releases.find((r) => r.id === collab.releaseId);
          return (
            <div key={collab.id} className="bg-white rounded-xl shadow-lg p-6 border">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    {collab.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h3 className="font-semibold">{collab.name}</h3>
                    <p className="text-sm text-gray-600">{collab.role}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  collab.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {collab.status}
                </span>
              </div>
              {release && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">Working on:</p>
                  <p className="font-medium text-sm">{release.title}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Input = ({ label, value, onChange, ...rest }) => (
  <div>
    <label className="block text-sm font-semibold mb-2">{label}</label>
    <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500" {...rest} />
  </div>
);

