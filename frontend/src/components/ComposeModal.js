'use client';
import { useState } from 'react';
import { aiService } from '@/services/api';

export default function ComposeModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1); // 1: Input, 2: Review/Edit
  const [formData, setFormData] = useState({ recipient: '', purpose: '', tone: 'professional' });
  const [draft, setDraft] = useState({ subject: '', body: '' });
  const [attachments, setAttachments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const result = await aiService.composeEmail(formData.recipient, formData.purpose, formData.tone);
      setDraft({
        ...result,
        body: result.body ? result.body.replace(/\\n/g, '\n') : ''
      });
      setStep(2);
    } catch (err) {
      setError('Failed to generate draft. Please check your backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await aiService.sendEmail(formData.recipient, draft.subject, draft.body, attachments);
      alert('Email sent successfully!');
      handleClose();
    } catch (err) {
      setError('Failed to send email. Make sure you are authenticated with Gmail.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = [];
    
    for (let file of files) {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
      });
      
      newAttachments.push({
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        data: base64
      });
    }
    
    setAttachments([...attachments, ...newAttachments]);
  };

  const handleClose = () => {
    setStep(1);
    setFormData({ recipient: '', purpose: '', tone: 'professional' });
    setDraft({ subject: '', body: '' });
    setAttachments([]);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-stone-200 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center bg-stone-50/80">
          <h2 className="text-lg font-semibold text-stone-800 flex items-center space-x-2">
            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
            <span>{step === 1 ? 'AI Composer' : 'Review Draft'}</span>
          </h2>
          <button onClick={handleClose} className="text-stone-400 hover:text-stone-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Recipient Email</label>
                <input 
                  type="email" 
                  required
                  value={formData.recipient}
                  onChange={e => setFormData({...formData, recipient: e.target.value})}
                  className="w-full bg-white border border-stone-300 rounded-lg px-4 py-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all shadow-sm"
                  placeholder="e.g. client@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Purpose of Email</label>
                <textarea 
                  required
                  rows="4"
                  value={formData.purpose}
                  onChange={e => setFormData({...formData, purpose: e.target.value})}
                  className="w-full bg-white border border-stone-300 rounded-lg px-4 py-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none shadow-sm"
                  placeholder="e.g. Follow up on the marketing proposal and request a meeting for next week."
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Tone</label>
                <select 
                  value={formData.tone}
                  onChange={e => setFormData({...formData, tone: e.target.value})}
                  className="w-full bg-white border border-stone-300 rounded-lg px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all shadow-sm"
                >
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly & Casual</option>
                  <option value="concise">Direct & Concise</option>
                  <option value="persuasive">Persuasive</option>
                </select>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={draft.subject}
                  onChange={e => setDraft({...draft, subject: e.target.value})}
                  className="w-full bg-white border border-stone-300 rounded-lg px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-semibold shadow-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Body</label>
                <textarea 
                  rows="10"
                  value={draft.body}
                  onChange={e => setDraft({...draft, body: e.target.value})}
                  className="w-full bg-white border border-stone-300 rounded-lg px-4 py-2.5 text-stone-800 text-justify whitespace-pre-wrap focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all resize-y shadow-sm"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Attachments</label>
                <input 
                  type="file" 
                  multiple
                  onChange={handleFileChange}
                  className="w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100 transition-all cursor-pointer"
                />
                {attachments.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {attachments.map((att, idx) => (
                      <li key={idx} className="text-xs text-amber-600 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                        {att.filename}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex justify-end space-x-3">
          {step === 1 ? (
            <>
              <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors">Cancel</button>
              <button 
                onClick={handleGenerate}
                disabled={isLoading || !formData.recipient || !formData.purpose}
                className="px-5 py-2 bg-stone-800 hover:bg-stone-900 disabled:bg-stone-300 disabled:text-stone-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center shadow-md shadow-stone-800/10"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Generating...
                  </>
                ) : 'Generate Draft'}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setStep(1)} className="px-4 py-2 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors mr-auto">← Back</button>
              <button 
                onClick={handleGenerate}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors"
              >
                {isLoading ? 'Regenerating...' : 'Regenerate'}
              </button>
              <button 
                onClick={handleSend}
                disabled={isLoading || !draft.subject || !draft.body}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-stone-300 disabled:text-stone-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center shadow-md shadow-emerald-600/20"
              >
                {isLoading ? 'Sending...' : 'Send Email'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
