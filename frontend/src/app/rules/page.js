'use client';
import { useState } from 'react';

export default function Rules() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rules, setRules] = useState([]);
  
  const [newRule, setNewRule] = useState({
    name: '',
    condition: 'subject_contains',
    conditionValue: '',
    action: 'auto_reply',
    actionValue: ''
  });

  const handleSaveRule = () => {
    if (!newRule.name || !newRule.conditionValue) return;
    
    setRules([...rules, { ...newRule, id: Date.now(), active: true }]);
    setNewRule({
      name: '',
      condition: 'subject_contains',
      conditionValue: '',
      action: 'auto_reply',
      actionValue: ''
    });
    setIsModalOpen(false);
  };

  const toggleRule = (id) => {
    setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const deleteRule = (id) => {
    setRules(rules.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-slate-900/50 backdrop-blur-md p-6 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
        <div>
          <h1 className="text-2xl font-bold text-white">Auto-Responder Rules</h1>
          <p className="text-slate-400 text-sm mt-1">Configure automated AI responses</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] flex items-center"
        >
          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Rule
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] overflow-hidden min-h-[400px]">
        {rules.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-cyan-900/30 rounded-full flex items-center justify-center mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
              <svg className="w-8 h-8 text-cyan-500/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
            </div>
            <p className="text-white font-medium mb-1">No rules configured</p>
            <p className="text-slate-400 text-sm max-w-sm text-center">Set up conditional rules to let the AI automatically reply or categorize specific types of inquiries.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-6 text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
            >
              Create your first rule &rarr;
            </button>
          </div>
        ) : (
          <div className="divide-y divide-cyan-500/10">
            {rules.map(rule => (
              <div key={rule.id} className="p-5 flex items-center justify-between hover:bg-cyan-900/30 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="font-semibold text-white">{rule.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${rule.active ? 'bg-cyan-900/50 text-cyan-300 border-cyan-500/40 shadow-[0_0_5px_rgba(6,182,212,0.2)]' : 'bg-slate-800/80 text-slate-400 border-cyan-500/20'}`}>
                      {rule.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-slate-400">If</span>
                    <span className="px-2 py-0.5 bg-slate-800/80 text-slate-300 rounded border border-cyan-500/20 text-xs font-medium">
                      {rule.condition.replace('_', ' ')}
                    </span>
                    <span className="font-medium text-white">"{rule.conditionValue}"</span>
                    <span className="text-slate-400">then</span>
                    <span className="px-2 py-0.5 bg-slate-800/80 text-slate-300 rounded border border-cyan-500/20 text-xs font-medium">
                      {rule.action.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => toggleRule(rule.id)}
                    className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${rule.active ? 'bg-cyan-500 shadow-[0_0_5px_rgba(6,182,212,0.5)]' : 'bg-slate-700'}`}
                  >
                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${rule.active ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                  <button onClick={() => deleteRule(rule.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Rule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900/95 border border-cyan-500/30 rounded-xl w-full max-w-lg shadow-[0_0_30px_rgba(6,182,212,0.2)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-cyan-500/20 flex justify-between items-center bg-slate-800/80">
              <h2 className="text-lg font-semibold text-white">Create Auto-Rule</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Rule Name</label>
                <input 
                  type="text" 
                  value={newRule.name}
                  onChange={e => setNewRule({...newRule, name: e.target.value})}
                  className="w-full bg-slate-800/50 border border-cyan-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm placeholder-slate-500"
                  placeholder="e.g. Forward Invoices"
                />
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-cyan-500/20 space-y-4 shadow-[0_0_10px_rgba(6,182,212,0.05)]">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-slate-300 w-12">IF</span>
                  <select 
                    value={newRule.condition}
                    onChange={e => setNewRule({...newRule, condition: e.target.value})}
                    className="bg-slate-800/50 border border-cyan-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm"
                  >
                    <option value="subject_contains">Subject contains</option>
                    <option value="body_contains">Body contains</option>
                    <option value="sender_is">Sender is</option>
                    <option value="intent_is">AI Intent is</option>
                  </select>
                  <input 
                    type="text" 
                    value={newRule.conditionValue}
                    onChange={e => setNewRule({...newRule, conditionValue: e.target.value})}
                    className="flex-1 bg-slate-800/50 border border-cyan-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm placeholder-slate-500"
                    placeholder="e.g. invoice"
                  />
                </div>

                <div className="flex items-start space-x-2">
                  <span className="text-sm font-medium text-slate-300 w-12 pt-1.5">THEN</span>
                  <div className="flex-1 space-y-2">
                    <select 
                      value={newRule.action}
                      onChange={e => setNewRule({...newRule, action: e.target.value})}
                      className="w-full bg-slate-800/50 border border-cyan-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 shadow-sm"
                    >
                      <option value="auto_reply">Generate AI Reply</option>
                      <option value="mark_urgent">Mark as Urgent</option>
                      <option value="forward_to">Forward to</option>
                      <option value="extract_tasks">Extract Tasks</option>
                    </select>
                    {['auto_reply', 'forward_to'].includes(newRule.action) && (
                      <textarea 
                        rows="2"
                        value={newRule.actionValue}
                        onChange={e => setNewRule({...newRule, actionValue: e.target.value})}
                        className="w-full bg-slate-800/50 border border-cyan-500/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 resize-none shadow-sm placeholder-slate-500"
                        placeholder={newRule.action === 'auto_reply' ? "Instructions for AI..." : "Email address..."}
                      ></textarea>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-cyan-500/20 bg-slate-800/80 flex justify-end space-x-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">Cancel</button>
              <button 
                onClick={handleSaveRule}
                disabled={!newRule.name || !newRule.conditionValue}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,0.4)]"
              >
                Save Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
