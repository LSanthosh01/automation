'use client';
import { useState, useEffect } from 'react';
import { aiService } from '@/services/api';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await aiService.getTasks();
        setTasks(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-slate-900/50 backdrop-blur-md p-6 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
        <div>
          <h1 className="text-2xl font-bold text-white">Extracted Tasks</h1>
          <p className="text-slate-400 text-sm mt-1">AI-generated action items from your connected inbox</p>
        </div>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-500">
            <svg className="w-16 h-16 mb-4 text-cyan-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
            <p className="text-slate-400 font-medium">No tasks found</p>
            <p className="text-sm mt-1">Sync your emails to let the AI extract tasks automatically.</p>
          </div>
        ) : (
          <div className="divide-y divide-cyan-500/10">
            {tasks.map(task => (
              <div key={task._id} className="p-6 hover:bg-cyan-900/30 transition-colors flex items-start space-x-4">
                <div className="mt-1">
                  <input type="checkbox" className="w-5 h-5 rounded border-cyan-500/40 text-cyan-500 focus:ring-cyan-400 bg-transparent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-medium text-white">{task.title}</h3>
                  <p className="text-sm text-slate-300 mt-1">{task.description}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-900/50 text-cyan-300 border border-cyan-500/40 shadow-[0_0_5px_rgba(6,182,212,0.2)]">
                      {task.status}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center">
                      <svg className="w-3.5 h-3.5 mr-1 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
