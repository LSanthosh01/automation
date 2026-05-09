'use client';

import { useState, useEffect } from 'react';
import { aiService } from '@/services/api';

export default function CalendarPage() {
  const [reminders, setReminders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    const data = await aiService.getReminders();
    setReminders(data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title || !date || !time) return;
    setLoading(true);
    try {
      const dateTime = new Date(`${date}T${time}`).toISOString();
      await aiService.createReminder(title, description, dateTime, mobileNumber);
      setShowModal(false);
      setTitle('');
      setDescription('');
      setMobileNumber('');
      setDate('');
      setTime('');
      await fetchReminders();
    } catch (error) {
      console.error(error);
      alert('Failed to create reminder');
    } finally {
      setLoading(false);
    }
  };

  const upcomingReminders = reminders.filter(r => !r.isSent).sort((a, b) => new Date(a.date) - new Date(b.date));
  const pastReminders = reminders.filter(r => r.isSent).sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Calendar & Reminders</h2>
          <p className="text-slate-400 mt-1">Schedule important events and get notified via email.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all duration-300"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span className="font-medium">New Reminder</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.1)] border border-cyan-500/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-cyan-500/20 bg-cyan-900/30">
            <h3 className="font-semibold text-cyan-300 flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Upcoming Reminders</span>
            </h3>
          </div>
          <div className="p-6">
            {upcomingReminders.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p>No upcoming reminders.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingReminders.map(reminder => (
                  <div key={reminder._id} className="p-4 rounded-lg border border-cyan-500/20 hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all bg-cyan-900/20 relative overflow-hidden group">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 rounded-l-lg shadow-[0_0_10px_rgba(6,182,212,0.5)]"></div>
                    <h4 className="font-semibold text-white text-lg">{reminder.title}</h4>
                    <p className="text-slate-300 mt-1 text-sm">{reminder.description}</p>
                    <div className="mt-3 flex items-center text-sm font-medium text-cyan-400 space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{new Date(reminder.date).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.1)] border border-cyan-500/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-cyan-500/20 bg-slate-800/80">
            <h3 className="font-semibold text-white flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Past Reminders</span>
            </h3>
          </div>
          <div className="p-6">
            {pastReminders.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p>No past reminders.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {pastReminders.map(reminder => (
                  <div key={reminder._id} className="p-4 rounded-lg border border-cyan-500/10 bg-black/40 opacity-70">
                    <h4 className="font-medium text-slate-400 line-through">{reminder.title}</h4>
                    <p className="text-slate-500 mt-1 text-xs">{reminder.description}</p>
                    <div className="mt-2 text-xs font-medium text-slate-600">
                      Sent on: {new Date(reminder.date).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.2)] w-full max-w-md overflow-hidden transform transition-all">
            <div className="px-6 py-4 border-b border-cyan-500/20 bg-slate-800/80 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Set New Reminder</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800/50 border border-cyan-500/30 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all placeholder-slate-500"
                  placeholder="e.g., Team Meeting"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Mobile Number (Optional)</label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={e => setMobileNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800/50 border border-cyan-500/30 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all placeholder-slate-500"
                  placeholder="e.g., +1234567890 (for SMS/Call alerts)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800/50 border border-cyan-500/30 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all resize-none placeholder-slate-500"
                  rows="3"
                  placeholder="Additional details..."
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800/50 border border-cyan-500/30 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800/50 border border-cyan-500/30 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-300 hover:text-white font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
