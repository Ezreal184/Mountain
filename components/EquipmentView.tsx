
import React, { useState } from 'react';
import { getGearRecommendations } from '../src/services/legacyAIService';

interface Equipment {
  id: number;
  name: string;
  brand: string;
  price: string;
  category: string;
  image: string;
}

const MOCK_EQUIPMENT: Equipment[] = [
  { id: 1, name: "Apex Pro Ice Axe", brand: "Alpine Forge", price: "¥2,499", category: "Hardware", image: "https://picsum.photos/800/800?random=50" },
  { id: 2, name: "Summit Hardshell V4", brand: "Peak Tech", price: "¥4,120", category: "Apparel", image: "https://picsum.photos/800/800?random=51" },
  { id: 3, name: "Titanium Crampons", brand: "GripMaster", price: "¥1,580", category: "Hardware", image: "https://picsum.photos/800/800?random=52" },
  { id: 4, name: "Oxygen Mini-Flow", brand: "SkyBreath", price: "¥9,800", category: "Safety", image: "https://picsum.photos/800/800?random=53" },
  { id: 5, name: "Solar Expedition Pack", brand: "VoltTrail", price: "¥2,850", category: "Packs", image: "https://picsum.photos/800/800?random=54" },
  { id: 6, name: "Gore-Tex Mittens", brand: "FrostBane", price: "¥940", category: "Apparel", image: "https://picsum.photos/800/800?random=55" }
];

const EquipmentView: React.FC<{ onNavigate: (view: any) => void; onAuthRequired: () => void; isLoggedIn: boolean }> = ({ onNavigate, onAuthRequired, isLoggedIn }) => {
  const [objective, setObjective] = useState('');
  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const handleGetRecs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return onAuthRequired();
    if (!objective) return;
    setLoading(true);
    const recs = await getGearRecommendations(objective);
    setRecommendations(recs);
    setLoading(false);
  };

  const categories = ['All', 'Hardware', 'Apparel', 'Safety', 'Packs'];
  const filteredGear = activeFilter === 'All' ? MOCK_EQUIPMENT : MOCK_EQUIPMENT.filter(item => item.category === activeFilter);

  return (
    <div className="relative py-40 px-6 lg:px-24 max-w-[1800px] mx-auto z-10 space-y-48">
      
      {/* AI 分析区 - 无边界卡片 */}
      <div className="reveal-on-scroll relative group">
        <div className="absolute -inset-20 bg-accent/5 blur-[120px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-[2s]" />
        
        <div className="max-w-4xl">
          <p className="text-accent text-[10px] font-black uppercase tracking-[1em] mb-12">System Intelligence / Gear</p>
          <h2 className="text-7xl lg:text-[10rem] font-black font-display italic uppercase tracking-tighter leading-[0.85] mb-20">
            PRO <br/> <span className="text-white/10">SOLUTIONS</span>
          </h2>
          
          <form onSubmit={handleGetRecs} className="relative flex flex-col md:flex-row gap-6 mb-20">
            <input 
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Describe your next peak objective..."
              className="flex-1 bg-transparent border-b-2 border-white/10 px-0 py-6 focus:border-accent outline-none transition-all text-2xl font-light placeholder:text-zinc-700"
            />
            <button type="submit" disabled={loading} className="magnetic-btn px-16 py-6 bg-white text-black text-[10px] font-black uppercase tracking-widest disabled:opacity-50">
              {loading ? 'Synthesizing...' : 'Generate Plan'}
            </button>
          </form>

          {recommendations && (
            <div className="reveal-on-scroll glass-premium p-12 rounded-[3rem] animate-in slide-in-from-bottom-8 duration-1000">
               <div className="flex items-center gap-4 mb-10">
                 <div className="size-3 bg-accent rounded-full animate-pulse" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-accent">Optimized Loadout Configuration</span>
               </div>
               <p className="text-2xl text-zinc-300 leading-relaxed font-light italic">{recommendations}</p>
            </div>
          )}
        </div>
      </div>

      {/* 目录区域 */}
      <div className="space-y-32">
        <div className="flex flex-col lg:flex-row items-end justify-between reveal-on-scroll">
          <div>
            <h3 className="text-5xl font-black font-display uppercase italic tracking-tighter">The Vault</h3>
            <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.8em] mt-6">Hardware & Protection</p>
          </div>
          <div className="mt-12 lg:mt-0 flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setActiveFilter(cat)} 
                className={`px-10 py-4 rounded-full text-[9px] font-black tracking-widest uppercase transition-all whitespace-nowrap ${activeFilter === cat ? 'bg-white text-black' : 'text-zinc-500 hover:text-white border border-white/5'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24">
          {filteredGear.map((item) => (
            <div 
              key={item.id} 
              className="reveal-on-scroll group cursor-pointer"
            >
              <div className="relative aspect-square overflow-hidden rounded-[3rem] mb-12 shadow-2xl">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110"/>
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-all" />
                <div className="absolute top-8 left-8">
                  <span className="px-6 py-2 glass-premium rounded-full text-[9px] font-black uppercase tracking-widest">{item.category}</span>
                </div>
              </div>
              <div className="px-6">
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] mb-4">{item.brand}</p>
                <h3 className="text-3xl font-black uppercase italic tracking-tight mb-6 group-hover:text-accent transition-colors">{item.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-black font-display italic text-white/20 group-hover:text-white transition-colors">{item.price}</span>
                  <button className="magnetic-btn size-16 bg-white/5 backdrop-blur-3xl flex items-center justify-center rounded-2xl border border-white/10 hover:bg-white hover:text-black transition-all">
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EquipmentView;
