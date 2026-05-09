'use client';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import AuthGuard from './AuthGuard';
import { aiService } from '@/services/api';
import Link from 'next/link';

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const isPublicPath = ['/login', '/auth/callback'].includes(pathname);
  const [unreadReminders, setUnreadReminders] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (!isPublicPath) {
      const fetchReminders = async () => {
        const reminders = await aiService.getReminders();
        const unread = reminders.filter(r => r.isSent && !r.isNotified);
        setUnreadReminders(unread);
      };
      fetchReminders();
      // Poll every minute
      const interval = setInterval(fetchReminders, 60000);
      return () => clearInterval(interval);
    }
  }, [isPublicPath]);

  const handleMarkAsRead = async (id) => {
    await aiService.markReminderAsRead(id);
    setUnreadReminders(prev => prev.filter(r => r._id !== id));
  };

  if (isPublicPath) {
    return <AuthGuard>{children}</AuthGuard>;
  }

  return (
    <AuthGuard>
      <div className="flex h-screen w-full antialiased bg-transparent text-white relative">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden relative z-10">
          <header className="bg-black/30 backdrop-blur-md border-b border-cyan-500/20 h-16 flex items-center justify-between px-6 shadow-sm relative">
            <h1 className="text-xl font-semibold text-white">
              {pathname === '/' ? 'Dashboard' : pathname.substring(1).charAt(0).toUpperCase() + pathname.substring(2)}
            </h1>
            <div className="flex items-center space-x-4">
              
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-slate-300 hover:text-white hover:bg-cyan-500/20 rounded-full transition-colors relative"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadReminders.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 rounded-lg shadow-[0_0_20px_rgba(6,182,212,0.3)] z-50 overflow-hidden">
                    <div className="p-3 border-b border-cyan-500/20 bg-slate-800/80">
                      <h3 className="font-semibold text-white">Notifications</h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {unreadReminders.length === 0 ? (
                        <div className="p-4 text-center text-sm text-slate-400">No new notifications</div>
                      ) : (
                        unreadReminders.map(reminder => (
                          <div key={reminder._id} className="p-3 border-b border-cyan-500/10 hover:bg-slate-800/80 transition-colors">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-sm font-medium text-white">{reminder.title}</p>
                                <p className="text-xs text-slate-400 mt-1">Reminder sent at {new Date(reminder.date).toLocaleTimeString()}</p>
                              </div>
                              <button 
                                onClick={() => handleMarkAsRead(reminder._id)}
                                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
                              >
                                Dismiss
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full text-sm font-medium border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                Connected: Gmail
              </span>
              <div className="w-8 h-8 rounded-full bg-cyan-900/50 border border-cyan-500/40 flex items-center justify-center">
                <span className="text-sm font-bold text-cyan-300">U</span>
              </div>
            </div>
          </header>
          <div className="flex-1 overflow-auto p-6 bg-transparent">
            {children}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
