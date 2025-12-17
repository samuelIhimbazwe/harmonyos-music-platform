import React from 'react';

export const QuickActionCard = ({ icon: Icon, title, description, color, onClick }) => (
  <button
    onClick={onClick}
    className="bg-white rounded-xl shadow-lg p-6 border hover:shadow-xl transition-all group text-left"
  >
    <div className="flex items-center justify-between mb-3">
      <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-lg flex items-center justify-center shadow-lg`}>
        <Icon size={24} className="text-white" />
      </div>
      <span className="text-gray-400 group-hover:text-blue-600 transition-colors">→</span>
    </div>
    <h3 className="font-semibold text-lg mb-1">{title}</h3>
    <p className="text-sm text-gray-600">{description}</p>
  </button>
);

