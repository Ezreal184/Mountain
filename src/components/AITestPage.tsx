/**
 * AI Test Page
 * 用于测试所有 AI Hook 功能的测试页面
 */

import React, { useState } from 'react';
import { 
  useClimbAdvice, 
  useExpeditionPlan, 
  useGearRecommendations, 
  useMountainSearch 
} from '../hooks/useAIAdvisor';

const AITestPage: React.FC = () => {
  const [mountain, setMountain] = useState('K2');
  const [objective, setObjective] = useState('8000m peak');
  const [searchQuery, setSearchQuery] = useState('Everest');

  // 初始化所有 Hooks
  const climbAdvice = useClimbAdvice();
  const expeditionPlan = useExpeditionPlan();
  const gearRecs = useGearRecommendations();
  const mountainSearch = useMountainSearch();

  return (
    <div className="min-h-screen bg-black text-white py-20 px-6">
      <div className="max-w-7xl mx-auto space-y-20">
        {/* 页面标题 */}
        <div className="reveal-on-scroll text-center">
          <p className="text-accent text-[10px] font-black uppercase tracking-[1em] mb-8">
            System Diagnostics
          </p>
          <h1 className="text-6xl lg:text-8xl font-black font-display italic uppercase mb-4 tracking-tighter">
            AI SYSTEM <br />
            <span className="text-white/10">TEST</span>
          </h1>
          <p className="text-zinc-500 text-sm uppercase tracking-widest">
            Testing all AI advisor hooks
          </p>
        </div>

        {/* 测试网格 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* 1. Climb Advice Test */}
          <div className="reveal-on-scroll glass-premium p-8 rounded-3xl space-y-6 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-4 mb-6">
              <span className="material-symbols-outlined text-accent text-3xl">terrain</span>
              <h2 className="text-2xl font-black uppercase">Climb Advice</h2>
            </div>
            
            <input
              type="text"
              value={mountain}
              onChange={(e) => setMountain(e.target.value)}
              placeholder="Mountain name..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-accent transition-all"
            />
            
            <button
              onClick={() => climbAdvice.getAdvice(mountain)}
              disabled={climbAdvice.loading}
              className="w-full px-8 py-4 bg-accent hover:bg-white text-black rounded-2xl font-black uppercase tracking-widest transition-all duration-500 disabled:opacity-50 hover:scale-105 active:scale-95"
            >
              {climbAdvice.loading ? 'Loading...' : 'Get Advice'}
            </button>

            {climbAdvice.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <p className="text-red-500 text-sm">{climbAdvice.error}</p>
              </div>
            )}

            {climbAdvice.advice && (
              <div className="glass-premium bg-white/5 rounded-2xl p-6">
                <p className="text-zinc-300 text-sm leading-relaxed">
                  {climbAdvice.advice}
                </p>
              </div>
            )}
          </div>

          {/* 2. Expedition Plan Test */}
          <div className="reveal-on-scroll glass-premium p-8 rounded-3xl space-y-6 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-4 mb-6">
              <span className="material-symbols-outlined text-accent text-3xl">map</span>
              <h2 className="text-2xl font-black uppercase">Expedition Plan</h2>
            </div>
            
            <input
              type="text"
              value={mountain}
              onChange={(e) => setMountain(e.target.value)}
              placeholder="Mountain name..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-accent transition-all"
            />
            
            <button
              onClick={() => expeditionPlan.generatePlan(mountain)}
              disabled={expeditionPlan.loading}
              className="w-full px-8 py-4 bg-accent hover:bg-white text-black rounded-2xl font-black uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {expeditionPlan.loading ? 'Generating...' : 'Generate Plan'}
            </button>

            {expeditionPlan.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <p className="text-red-500 text-sm">{expeditionPlan.error}</p>
              </div>
            )}

            {expeditionPlan.plan && (
              <div className="bg-white/5 rounded-2xl p-6 space-y-4">
                {expeditionPlan.plan.split('\n').filter(p => p.trim()).map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="text-accent font-bold">{i + 1}.</span>
                    <p className="text-zinc-300 text-sm">{step}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Gear Recommendations Test */}
          <div className="reveal-on-scroll glass-premium p-8 rounded-3xl space-y-6 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-4 mb-6">
              <span className="material-symbols-outlined text-accent text-3xl">backpack</span>
              <h2 className="text-2xl font-black uppercase">Gear Guide</h2>
            </div>
            
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Climbing objective..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-accent transition-all"
            />
            
            <button
              onClick={() => gearRecs.getRecommendations(objective)}
              disabled={gearRecs.loading}
              className="w-full px-8 py-4 bg-accent hover:bg-white text-black rounded-2xl font-black uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {gearRecs.loading ? 'Loading...' : 'Get Recommendations'}
            </button>

            {gearRecs.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <p className="text-red-500 text-sm">{gearRecs.error}</p>
              </div>
            )}

            {gearRecs.recommendations && (
              <div className="bg-white/5 rounded-2xl p-6">
                <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {gearRecs.recommendations}
                </p>
              </div>
            )}
          </div>

          {/* 4. Mountain Search Test */}
          <div className="reveal-on-scroll glass-premium p-8 rounded-3xl space-y-6 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-4 mb-6">
              <span className="material-symbols-outlined text-accent text-3xl">search</span>
              <h2 className="text-2xl font-black uppercase">Mountain Intel</h2>
            </div>
            
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search query..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-accent transition-all"
            />
            
            <button
              onClick={() => mountainSearch.search(searchQuery)}
              disabled={mountainSearch.loading}
              className="w-full px-8 py-4 bg-accent hover:bg-white text-black rounded-2xl font-black uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {mountainSearch.loading ? 'Searching...' : 'Search'}
            </button>

            {mountainSearch.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <p className="text-red-500 text-sm">{mountainSearch.error}</p>
              </div>
            )}

            {mountainSearch.result && (
              <div className="space-y-4">
                <div className="bg-white/5 rounded-2xl p-6">
                  <p className="text-zinc-300 text-sm leading-relaxed">
                    {mountainSearch.result}
                  </p>
                </div>

                {mountainSearch.sources.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-600 uppercase tracking-widest">Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {mountainSearch.sources.map((source, i) => (
                        <a
                          key={i}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-white/5 hover:bg-accent hover:text-black rounded-full text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2"
                        >
                          {source.title}
                          <span className="material-symbols-outlined text-xs">open_in_new</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 重置所有按钮 */}
        <div className="reveal-on-scroll text-center">
          <button
            onClick={() => {
              climbAdvice.reset();
              expeditionPlan.reset();
              gearRecs.reset();
              mountainSearch.reset();
            }}
            className="magnetic-btn px-12 py-4 bg-white/5 hover:bg-white hover:text-black rounded-2xl text-sm font-black uppercase"
          >
            Reset All Tests
          </button>
        </div>
      </div>
    </div>
  );
};

export default AITestPage;
