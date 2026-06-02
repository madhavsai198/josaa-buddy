import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquareText } from 'lucide-react';

const FloatingCounsellor = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Don't show if not logged in, or if already on the counsellor page, landing, or auth pages
  if (!user || location.pathname === '/counsellor' || location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/') {
    return null;
  }

  return (
    <Link
      to="/counsellor"
      className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-xl hover:shadow-brand-500/30 transition-all duration-300 z-50 flex items-center justify-center group focus:outline-none"
      title="Chat with AI Counsellor"
    >
      <MessageSquareText size={24} className="group-hover:scale-110 transition-transform duration-200" />
      
      {/* Tooltip on hover */}
      <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
        Chat with AI Agent
      </span>
    </Link>
  );
};

export default FloatingCounsellor;
