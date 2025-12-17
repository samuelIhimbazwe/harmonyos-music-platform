import React, { useEffect, useState } from 'react';
import { Bell, LogOut, Music } from 'lucide-react';
import { getRoleConfig } from '../../utils/roleUtils.js';
import socket, { connectSocket, disconnectSocket } from '../../api/socket.js';

export const Header = ({ currentUser, onLogout }) => {
  const roleConfig = getRoleConfig(currentUser.role);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    // connect socket and join user room
    connectSocket(currentUser.id || currentUser.userId || currentUser.email);
    const handleNotif = (n) => setNotifCount((c) => c + 1);
    socket.on('notification', handleNotif);
    socket.on('collaborator:invited', handleNotif);
    // cleanup
    return () => {
      socket.off('notification', handleNotif);
      socket.off('collaborator:invited', handleNotif);
      disconnectSocket();
    };
  }, [currentUser]);
  
  return (
    <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
              <Music className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HarmonyOS
              </h1>
              <p className="text-xs text-gray-600">{roleConfig?.name} Portal</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell size={20} className="text-gray-600" />
              {notifCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{notifCount}</span>}
            </button>
            
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                {currentUser.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{currentUser.name}</p>
                <p className="text-xs text-gray-600">{roleConfig?.primaryGoal}</p>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

