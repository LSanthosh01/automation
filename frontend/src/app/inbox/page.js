'use client';
import { useState, useEffect } from 'react';
import { aiService } from '@/services/api';

export default function Inbox() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    const fetchEmails = async () => {
      try {
        const response = await aiService.getEmails();
        if (response) setEmails(response);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEmails();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-slate-900/50 backdrop-blur-md p-6 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
        <div>
          <h1 className="text-2xl font-bold text-white">Smart Inbox</h1>
          <p className="text-slate-400 text-sm mt-1">Your AI-classified incoming messages</p>
        </div>
        <button className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,0.4)] hover:shadow-[0_0_15px_rgba(6,182,212,0.6)]">
          Filter
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading inbox...</div>
        ) : emails.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-500">
            <svg className="w-16 h-16 mb-4 text-cyan-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
            <p className="text-slate-400 font-medium">Inbox is empty</p>
          </div>
        ) : (
          <div className="divide-y divide-cyan-500/10">
            {emails.map(email => (
              <div 
                key={email._id} 
                onClick={() => setSelectedEmail(email)}
                className="p-4 hover:bg-cyan-900/30 transition-colors cursor-pointer group flex items-center space-x-4"
              >
                <div className="w-10 h-10 rounded-full bg-cyan-900/50 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-semibold flex-shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  {email.from.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-white group-hover:text-cyan-300 transition-colors truncate pr-4">{email.from}</span>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(email.receivedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-slate-200 text-sm font-medium truncate mb-1">{email.subject}</div>
                  <div className="text-slate-400 text-sm truncate">{email.snippet}</div>
                  <div className="mt-2 flex space-x-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800/80 text-slate-300 border border-cyan-500/20 shadow-[0_0_5px_rgba(6,182,212,0.1)]">
                      {email.category}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${email.priority === 'High' ? 'bg-fuchsia-900/50 text-fuchsia-200 border-fuchsia-500/40 shadow-[0_0_5px_rgba(217,70,239,0.3)]' : 'bg-blue-900/50 text-blue-200 border-blue-500/40 shadow-[0_0_5px_rgba(59,130,246,0.3)]'}`}>
                      {email.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Email View Modal */}
      {selectedEmail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900/95 border border-cyan-500/30 rounded-xl w-full max-w-3xl shadow-[0_0_30px_rgba(6,182,212,0.2)] flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-cyan-500/20 flex justify-between items-center bg-slate-800/80">
              <h2 className="text-lg font-semibold text-white line-clamp-1">{selectedEmail.subject}</h2>
              <button onClick={() => setSelectedEmail(null)} className="text-slate-400 hover:text-white transition-colors ml-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-4 border-b border-cyan-500/10 bg-transparent">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-slate-400 mb-1">From: <span className="font-medium text-white">{selectedEmail.from}</span></div>
                  <div className="text-sm text-slate-400">Date: {new Date(selectedEmail.receivedAt).toLocaleString()}</div>
                </div>
                <div className="flex space-x-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-slate-800/80 text-slate-300 border border-cyan-500/20 shadow-[0_0_5px_rgba(6,182,212,0.1)]">
                    {selectedEmail.category}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium border ${selectedEmail.priority === 'High' ? 'bg-fuchsia-900/50 text-fuchsia-200 border-fuchsia-500/40 shadow-[0_0_5px_rgba(217,70,239,0.3)]' : 'bg-blue-900/50 text-blue-200 border-blue-500/40 shadow-[0_0_5px_rgba(59,130,246,0.3)]'}`}>
                    {selectedEmail.priority}
                  </span>
                </div>
              </div>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-wrap text-slate-300 text-sm leading-relaxed">
              {selectedEmail.body || selectedEmail.snippet || "No content available."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
