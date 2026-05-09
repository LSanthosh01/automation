'use client';
import { useState, useEffect } from 'react';
import { aiService } from '@/services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProcessed: 0,
    urgent: 0,
    automated: 0,
    tasksExtracted: 0
  });

  const [recentEmails, setRecentEmails] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadData = async () => {
    const fetchedStats = await aiService.getStats();
    if (fetchedStats) setStats(fetchedStats);

    const fetchedEmails = await aiService.getEmails();
    if (fetchedEmails) setRecentEmails(fetchedEmails);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await aiService.syncEmails();
      await loadData();
    } catch (error) {
      alert(`Sync failed: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Emails Processed" value={stats.totalProcessed.toLocaleString()} icon="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" color="blue" />
        <StatCard title="Urgent Action Needed" value={stats.urgent} icon="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" color="red" />
        <StatCard title="Auto-Replied" value={stats.automated.toLocaleString()} icon="M13 10V3L4 14h7v7l9-11h-7z" color="green" />
        <StatCard title="Tasks Extracted" value={stats.tasksExtracted} icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-cyan-500/20 overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.1)]">
            <div className="px-6 py-4 border-b border-cyan-500/20 flex justify-between items-center bg-cyan-900/30">
              <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
              <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors">View All</button>
            </div>
            <div className="divide-y divide-cyan-500/10 max-h-[600px] overflow-y-auto">
              {recentEmails.length === 0 ? (
                <div className="p-6 text-center text-slate-400">No emails synced yet. Click "Force Sync Now".</div>
              ) : recentEmails.map(email => (
                <div key={email._id || email.id} className="px-6 py-4 hover:bg-cyan-900/30 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-white group-hover:text-cyan-300 transition-colors truncate pr-4">{email.from}</span>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{new Date(email.receivedAt || email.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div className="text-slate-300 text-sm mb-3 truncate">{email.subject}</div>
                  <div className="flex space-x-2 overflow-hidden">
                    <Badge type={email.category} />
                    <span className="px-2.5 py-0.5 rounded border border-cyan-500/30 bg-cyan-900/50 text-[10px] font-medium text-cyan-200 uppercase tracking-wider truncate shadow-[0_0_5px_rgba(6,182,212,0.2)]">
                      {email.intent || 'Unknown Intent'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-cyan-900/40 to-slate-900/60 backdrop-blur-md rounded-xl border border-cyan-500/30 p-6 relative overflow-hidden group shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-24 h-24 text-cyan-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 relative z-10">AI Agent Status</h3>
            <div className="flex items-center space-x-2 mb-4 relative z-10">
              <span className="flex h-3 w-3 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSyncing ? 'bg-fuchsia-400' : 'bg-cyan-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${isSyncing ? 'bg-fuchsia-500' : 'bg-cyan-500'}`}></span>
              </span>
              <span className={`text-sm font-medium ${isSyncing ? 'text-fuchsia-400' : 'text-cyan-400'}`}>
                {isSyncing ? 'Syncing with Gmail...' : 'Online & Monitoring'}
              </span>
            </div>
            <p className="text-slate-300 text-sm mb-4 relative z-10">The AI is currently analyzing incoming emails and extracting tasks in the background.</p>
            <button 
              onClick={handleSync}
              disabled={isSyncing}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white py-2 rounded-lg text-sm font-medium transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] relative z-10"
            >
              {isSyncing ? 'Syncing...' : 'Force Sync Now'}
            </button>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-cyan-500/20 p-6 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
            <h3 className="text-lg font-semibold text-white mb-4">Pending Approvals</h3>
            <div className="bg-black/40 border border-cyan-500/10 rounded-lg p-4 text-center">
              <div className="w-12 h-12 bg-cyan-900/30 border border-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-3 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <p className="text-slate-200 text-sm font-medium">All caught up!</p>
              <p className="text-slate-400 text-xs mt-1">No pending AI drafts require your approval.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helpers
function StatCard({ title, value, icon, color }) {
  const colorMap = {
    blue: 'bg-cyan-900/40 text-cyan-300 border-cyan-500/30',
    red: 'bg-fuchsia-900/40 text-fuchsia-300 border-fuchsia-500/30',
    green: 'bg-indigo-900/40 text-indigo-300 border-indigo-500/30',
    amber: 'bg-blue-900/40 text-blue-300 border-blue-500/30'
  };
  return (
    <div className="bg-slate-900/50 backdrop-blur-md rounded-xl p-6 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] flex items-center group hover:border-cyan-400/50 transition-colors">
      <div className={`p-4 rounded-xl mr-4 border ${colorMap[color]} shadow-[0_0_10px_rgba(6,182,212,0.2)]`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-cyan-100">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
    </div>
  );
}

function Badge({ type }) {
  const colors = {
    Urgent: 'bg-fuchsia-900/50 text-fuchsia-200 border-fuchsia-500/40',
    Promotions: 'bg-cyan-900/50 text-cyan-200 border-cyan-500/40',
    Support: 'bg-indigo-900/50 text-indigo-200 border-indigo-500/40',
    Work: 'bg-blue-900/50 text-blue-200 border-blue-500/40',
    Personal: 'bg-purple-900/50 text-purple-200 border-purple-500/40',
    default: 'bg-slate-800/80 text-slate-300 border-cyan-500/20'
  };
  const colorClass = colors[type] || colors.default;
  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] font-medium border uppercase tracking-wider ${colorClass} shadow-[0_0_5px_rgba(6,182,212,0.2)]`}>
      {type || 'General'}
    </span>
  );
}
