
import React, { useState, useEffect } from 'react';
import { getNotificationSummary } from '../src/services/legacyAIService';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_NOTIFICATIONS = [
  { id: 1, type: 'safety', title: 'Route Advisory', body: 'New avalanche warning issued for Mont Blanc North Face.', time: '2H AGO', icon: 'warning' },
  { id: 2, type: 'community', title: 'New Follower', body: 'Renan Ozturk started following your journal.', time: '5H AGO', icon: 'person_add' },
  { id: 3, type: 'achievement', title: 'Summit Verified', body: 'Matterhorn ascent successfully validated.', time: '1D AGO', icon: 'military_tech' },
];

const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({ isOpen, onClose }) => {
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      getNotificationSummary().then(data => {
        setBriefing(data);
        setLoading(false);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-3xl animate-in fade-in duration-700" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-black h-full shadow-[0_0_100px_rgba(0,0,0,1)] p-12 lg:p-24 flex flex-col animate-in slide-in-from-right duration-700">
        <button onClick={onClose} className="self-end size-16 flex items-center justify-center bg-white/5 rounded-2xl hover:bg-white hover:text-black transition-all mb-20">
          <span className="material-symbols-outlined">close</span>
        </button>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-32">
          {/* AI 晨报区 */}
          <div className="space-y-10">
            <h3 className="text-accent text-[10px] font-black uppercase tracking-[1em]">Morning Brief / AI</h3>
            {loading ? (
              <div className="h-20 bg-white/5 rounded-[2rem] animate-pulse" />
            ) : (
              <p className="text-4xl font-light italic text-zinc-300 leading-tight">
                "{briefing}"
              </p>
            )}
          </div>

          {/* 通知列表 */}
          <div className="space-y-16">
            <h3 className="text-zinc-600 text-[10px] font-black uppercase tracking-[1em]">System Log</h3>
            <div className="space-y-20">
              {INITIAL_NOTIFICATIONS.map(note => (
                <div key={note.id} className="group relative">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex gap-8 items-start">
                      <span className={`material-symbols-outlined text-4xl ${note.type === 'safety' ? 'text-red-500' : 'text-accent'}`}>{note.icon}</span>
                      <div>
                        <h4 className="text-3xl font-black uppercase italic tracking-tighter group-hover:text-accent transition-colors">{note.title}</h4>
                        <p className="text-zinc-500 text-lg font-light mt-2">{note.body}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">{note.time}</span>
                  </div>
                  <div className="h-px w-full bg-white/5 group-hover:bg-accent/20 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button className="magnetic-btn mt-20 w-full py-8 glass-premium rounded-full text-[11px] font-black uppercase tracking-[0.8em] text-zinc-500 hover:text-white transition-all">
          Clear All Logs
        </button>
      </div>
    </div>
  );
};

export default NotificationsDrawer;
