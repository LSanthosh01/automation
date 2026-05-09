'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import ComposeModal from './ComposeModal';
import { aiService } from '@/services/api';

export default function Sidebar() {
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    window.location.href = '/login';
  };

  useEffect(() => {
    async function fetchUser() {
      const userData = await aiService.getUser();
      if (userData) {
        setUser(userData);
      }
    }
    fetchUser();
  }, []);

  return (
    <>
      <aside className="w-64 bg-black/40 backdrop-blur-xl border-r border-cyan-500/20 flex flex-col h-full shadow-lg">
        <div className="h-16 flex items-center px-6 border-b border-cyan-500/20">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center mr-3 shadow-lg shadow-cyan-500/40">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-white tracking-wide">Xenos AI</span>
        </div>
        
        <div className="px-4 py-6">
          <button 
            onClick={() => setIsComposeOpen(true)}
            className="w-full flex items-center justify-center space-x-2 bg-cyan-600 hover:bg-cyan-500 text-white py-2.5 px-4 rounded-lg font-medium transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            <span>Compose with AI</span>
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <NavItem href="/" icon={
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          } label="Dashboard" active />
          
          <NavItem href="/inbox" icon={
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          } label="Smart Inbox" badge="12" />
          
          <NavItem href="/tasks" icon={
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          } label="Extracted Tasks" />
          
          <NavItem href="/rules" icon={
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          } label="Auto-Rules" />
          
          <NavItem href="/calendar" icon={
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          } label="Calendar" />
        </nav>

        <div className="p-4 border-t border-cyan-500/20 relative">
          {showProfileMenu && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-slate-900 border border-cyan-500/30 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.2)] overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2">
              <div className="px-4 py-3 border-b border-cyan-500/20 bg-slate-800/50">
                <p className="text-sm text-white font-medium truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email || 'Loading...'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                Sign Out
              </button>
            </div>
          )}

          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="w-full flex items-center space-x-3 bg-black/50 border border-cyan-500/20 hover:border-cyan-500/40 hover:bg-black/70 py-2 px-3 rounded-lg shadow-sm transition-all duration-200 focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-cyan-900/50 flex items-center justify-center text-cyan-300 font-bold shrink-0 border border-cyan-500/30">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col min-w-0 flex-1 text-left">
              <span className="text-sm font-semibold text-white truncate">
                {user?.name || 'User'}
              </span>
              <span className="text-xs text-slate-400 truncate">
                {user?.email || 'Loading...'}
              </span>
            </div>
            <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
          </button>
        </div>
      </aside>

      <ComposeModal isOpen={isComposeOpen} onClose={() => setIsComposeOpen(false)} />
    </>
  );
}

function NavItem({ href, icon, label, active, badge }) {
  return (
    <Link href={href} className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${active ? 'bg-cyan-500/20 text-cyan-300 font-medium border border-cyan-500/30 shadow-[inset_0_0_10px_rgba(6,182,212,0.2)]' : 'text-slate-400 hover:bg-cyan-500/10 hover:text-white'}`}>
      <div className="flex items-center space-x-3">
        <svg className={`w-5 h-5 ${active ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          {icon}
        </svg>
        <span className="font-medium text-sm">{label}</span>
      </div>
      {badge && (
        <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-2 py-0.5 rounded-full border border-cyan-500/30 shadow-[0_0_5px_rgba(6,182,212,0.3)]">
          {badge}
        </span>
      )}
    </Link>
  );
}
