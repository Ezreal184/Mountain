
import React from 'react';
import { UserProfile } from '../types';

interface ProfileDetailModalProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

const BADGES = [
  { icon: "verified", label: "Elite Explorer", color: "text-blue-500", desc: "K2 Certified" },
  { icon: "ac_unit", label: "Absolute Zero", color: "text-cyan-400", desc: "Survival at -40°C" },
  { icon: "military_tech", label: "Speed Master", color: "text-amber-500", desc: "FKT Record Holder" },
  { icon: "photo_camera", label: "Visionary", color: "text-purple-500", desc: "NatGeo Contributor" },
];

const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({ user, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-3xl animate-in fade-in duration-700" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl h-[85vh] bg-black rounded-[4rem] shadow-[0_0_150px_rgba(0,0,0,1)] overflow-hidden flex flex-col animate-in zoom-in-95 duration-700">
        
        <div className="relative h-[30vh] shrink-0">
          <div className="absolute inset-0 bg-cover bg-center grayscale opacity-50" style={{ backgroundImage: `url(${user.bannerUrl})` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
          <button onClick={onClose} className="absolute top-12 right-12 size-16 flex items-center justify-center glass-premium rounded-2xl hover:bg-white hover:text-black transition-all text-white">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-16 lg:p-24 -mt-32 relative z-10">
          <div className="flex flex-col lg:flex-row gap-24">
            <div className="flex-1 space-y-24">
              <div className="flex items-end gap-12">
                <div className="size-48 rounded-[3rem] shadow-2xl bg-cover bg-center border-none" style={{ backgroundImage: `url(${user.avatarUrl})` }} />
                <div className="pb-4">
                  <h2 className="text-7xl font-black font-display text-white uppercase italic tracking-tighter leading-none">{user.name}</h2>
                  <p className="text-accent font-black text-[11px] uppercase tracking-[0.8em] mt-6">{user.title}</p>
                </div>
              </div>

              <section className="space-y-12">
                <h3 className="text-zinc-600 text-[10px] font-black uppercase tracking-[1em]">Distinctions</h3>
                <div className="grid grid-cols-2 gap-8">
                  {BADGES.map((badge, i) => (
                    <div key={i} className="glass-premium p-10 rounded-[2.5rem] group hover:-translate-y-2 transition-all">
                      <span className={`material-symbols-outlined text-5xl mb-6 ${badge.color}`}>{badge.icon}</span>
                      <p className="text-xl font-black text-white uppercase italic tracking-tighter">{badge.label}</p>
                      <p className="text-[10px] font-bold text-zinc-600 mt-2 uppercase tracking-widest">{badge.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="w-full lg:w-[450px] space-y-24">
              <section className="glass-premium p-12 rounded-[3rem] space-y-10">
                <h3 className="text-accent text-[10px] font-black uppercase tracking-[0.8em]">Technical Proficiency</h3>
                <div className="space-y-10">
                  {[
                    { label: 'Mixed Climbing', val: '92%' },
                    { label: 'Ice Endurance', val: '88%' },
                    { label: 'Navigation', val: '95%' }
                  ].map(stat => (
                    <div key={stat.label}>
                      <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.4em] text-zinc-400 mb-4">
                        <span>{stat.label}</span>
                        <span className="text-white">{stat.val}</span>
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-accent shadow-[0_0_10px_#22d3ee]" style={{ width: stat.val }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-12 glass-premium rounded-[3rem]">
                <h3 className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.8em] mb-10">Digital Identity</h3>
                <div className="space-y-6">
                   <p className="text-zinc-400 text-lg leading-relaxed font-light italic">"Verified Mountaineer ID: #8829-SC. Data synced across 4 global expedition nodes."</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetailModal;
