/**
 * AI Planner Component
 * 一个漂亮的 AI 顾问界面，用于获取登山建议和探险计划
 */

import React, { useState } from 'react';
import { useAIAdvisor, type AIAction } from '../hooks/useAIAdvisor';

interface AIPlannerProps {
  onAuthRequired?: () => void;
  isLoggedIn?: boolean;
}

const AIPlanner: React.FC<AIPlannerProps> = ({ 
  onAuthRequired, 
  isLoggedIn = true 
}) => {
  const [input, setInput] = useState('');
  const [selectedAction, setSelectedAction] = useState<AIAction>('climb-advice');
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) return;
    
    // 检查登录状态
    if (!isLoggedIn && onAuthRequired) {
      onAuthRequired();
      return;
    }

    // 根据选择的 action 调用 AI
    const params: any = { action: selectedAction };
    
    switch (selectedAction) {
      case 'climb-advice':
      case 'expedition-plan':
        params.mountain = input;
        break;
      case 'gear-recommendations':
        params.objective = input;
        break;
      case 'mountain-search':
        params.prompt = input;
        break;
    }

    await askAI(params);
  };

  const handleReset = () => {
    reset();
    setInput('');
  };

  const actionOptions = [
    { value: 'climb-advice', label: 'Climb Advice', icon: 'terrain', placeholder: 'Enter mountain name (e.g., K2, Everest)...' },
    { value: 'expedition-plan', label: 'Expedition Plan', icon: 'map', placeholder: 'Enter mountain for tactical plan...' },
    { value: 'gear-recommendations', label: 'Gear Guide', icon: 'backpack', placeholder: 'Describe your objective (e.g., 8000m peak)...' },
    { value: 'mountain-search', label: 'Mountain Intel', icon: 'search', placeholder: 'Search for mountain information...' },
  ];

  const currentOption = actionOptions.find(opt => opt.value === selectedAction);

  return (
    <div className="relative py-32 px-6 lg:px-24 max-w-[1800px] mx-auto z-10 space-y-48" data-testid="ai-planner">
      {/* 标题区 */}
      <div className="reveal-on-scroll max-w-4xl">
        <p className="text-accent text-[10px] font-black uppercase tracking-[1em] mb-12">
          AI / Guide System
        </p>
        <h2 className="text-7xl lg:text-[10rem] font-black font-display italic uppercase tracking-tighter leading-[0.85] mb-12">
          ALPINE <br /> 
          <span className="text-white/10">ADVISOR</span>
        </h2>
        <p className="text-xl text-zinc-500 font-light max-w-2xl">
          Advanced intelligence system powered by Gemini AI. 
          Get professional climbing advice, tactical plans, and gear recommendations.
        </p>
      </div>

      {/* 主交互区 */}
      <div className="reveal-on-scroll">
        <div className="glass-premium p-12 lg:p-20 rounded-[4rem] relative overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.3)]">
          {/* 扫描线效果 */}
          <div className="absolute top-0 left-0 w-full h-px bg-accent/20 animate-[scan_4s_linear_infinite]" />
          
          {/* Action 选择器 */}
          <div className="mb-16" data-testid="action-selector">
            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-8">
              Select Mission Type
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {actionOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSelectedAction(option.value as AIAction);
                    reset();
                  }}
                  data-testid={`action-${option.value}`}
                  className={`p-6 rounded-2xl transition-all duration-500 text-left group ${
                    selectedAction === option.value
                      ? 'bg-accent text-black shadow-[0_0_30px_rgba(34,211,238,0.3)] scale-105'
                      : 'glass-premium bg-white/5 hover:bg-white/10 text-zinc-400 hover:scale-105'
                  }`}
                >
                  <span className={`material-symbols-outlined text-3xl mb-4 block transition-transform duration-300 ${
                    selectedAction === option.value ? 'text-black' : 'text-zinc-600 group-hover:text-accent group-hover:scale-110'
                  }`}>
                    {option.icon}
                  </span>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    selectedAction === option.value ? 'text-black' : 'text-zinc-500'
                  }`}>
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 输入表单 */}
          <form onSubmit={handleSubmit} className="relative group mb-12" data-testid="ai-form">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={currentOption?.placeholder}
                rows={3}
                disabled={loading}
                data-testid="ai-input"
                className="w-full bg-transparent border-2 border-white/10 focus:border-accent rounded-3xl px-8 py-6 outline-none transition-all duration-500 text-xl font-light placeholder:text-zinc-800 resize-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                data-testid="ai-submit"
                className="absolute right-6 bottom-6 size-14 flex items-center justify-center bg-accent hover:bg-white text-black rounded-2xl transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed group/btn hover:scale-110 active:scale-95"
              >
                {loading ? (
                  <span className="material-symbols-outlined animate-spin">sync</span>
                ) : (
                  <span className="material-symbols-outlined group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300">
                    north_east
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* 快速示例 */}
          {!response && !loading && !error && (
            <div className="flex flex-wrap gap-3" data-testid="quick-examples">
              <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">
                Quick Examples:
              </span>
              {selectedAction === 'climb-advice' && ['K2', 'Everest', 'Matterhorn'].map(example => (
                <button
                  key={example}
                  onClick={() => setInput(example)}
                  data-testid={`example-${example.toLowerCase()}`}
                  className="px-6 py-3 glass-premium bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-all duration-300 hover:scale-105"
                >
                  {example}
                </button>
              ))}
              {selectedAction === 'gear-recommendations' && ['8000m Peak', 'Ice Climbing', 'Alpine Route'].map(example => (
                <button
                  key={example}
                  onClick={() => setInput(example)}
                  data-testid={`example-${example.toLowerCase().replace(/\s+/g, '-')}`}
                  className="px-6 py-3 glass-premium bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-all duration-300 hover:scale-105"
                >
                  {example}
                </button>
              ))}
            </div>
          )}

          {/* 加载状态 */}
          {loading && (
            <div className="py-20 flex flex-col items-center justify-center" data-testid="loading-state">
              <div className="size-20 border-4 border-accent/20 border-t-accent rounded-full animate-spin mb-8" />
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">
                Analyzing Data Stream...
              </p>
            </div>
          )}

          {/* 错误状态 */}
          {error && (
            <div className="glass-premium bg-red-500/10 border-2 border-red-500/20 rounded-3xl p-8" data-testid="error-state">
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined text-red-500 text-3xl">error</span>
                <div>
                  <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2">
                    System Error
                  </p>
                  <p className="text-zinc-400" data-testid="error-message">{error}</p>
                </div>
              </div>
              <button
                onClick={handleReset}
                data-testid="retry-button"
                className="mt-6 px-8 py-4 bg-red-500/20 hover:bg-red-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Retry Mission
              </button>
            </div>
          )}

          {/* 响应显示 */}
          {response && (
            <div className="space-y-8" data-testid="response-container">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-accent text-[10px] font-black uppercase tracking-[0.8em] mb-2">
                    Intelligence Report
                  </p>
                  <p className="text-[9px] text-zinc-600 uppercase tracking-widest">
                    Generated by Gemini AI • Verified Data
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  data-testid="new-query-button"
                  className="magnetic-btn px-8 py-4 bg-white/5 hover:bg-white hover:text-black rounded-2xl text-[10px] font-black uppercase"
                >
                  New Query
                </button>
              </div>

              {/* 文本响应 */}
              {response.text && (
                <div className="glass-premium bg-white/5 p-10 rounded-3xl" data-testid="response-text">
                  <div className="prose prose-invert prose-lg max-w-none">
                    {response.text.split('\n').map((paragraph, index) => (
                      paragraph.trim() && (
                        <p key={index} className="text-zinc-300 leading-relaxed mb-6 last:mb-0">
                          {paragraph}
                        </p>
                      )
                    ))}
                  </div>
                </div>
              )}

              {/* 来源链接 */}
              {response.sources && response.sources.length > 0 && (
                <div className="pt-8 border-t border-white/5" data-testid="response-sources">
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-6">
                    Verification Sources
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {response.sources.map((source, index) => (
                      <a
                        key={index}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`source-${index}`}
                        className="px-6 py-3 glass-premium bg-white/5 hover:bg-accent hover:text-black rounded-full text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2"
                      >
                        {source.title}
                        <span className="material-symbols-outlined text-sm">open_in_new</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 扫描线动画 */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default AIPlanner;
