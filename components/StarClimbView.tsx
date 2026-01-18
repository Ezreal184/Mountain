
import React, { useState, useRef } from 'react';
import { validateStarClimbInput, generateStarClimbImage } from '../src/services/legacyAIService';

const StarClimbView: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setAlert(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image || !prompt.trim()) return;

    setLoading(true);
    setAlert(null);
    setResult(null);

    try {
      // 步骤 A & B：验证图片和文本
      const validation = await validateStarClimbInput(image, prompt);
      
      if (!validation.isValid) {
        setAlert({ message: validation.reason, type: 'error' });
        setLoading(false);
        return;
      }

      // 步骤 C：图像生成
      const generatedUrl = await generateStarClimbImage(image, prompt);
      setResult(generatedUrl);
    } catch (err) {
      console.error(err);
      setAlert({ message: "高海拔信号干扰，无法同步您的探险记录。请稍后再试。", type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    link.download = `SUMMIT_REACH_STARY_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="relative py-24 px-6 lg:px-24 max-w-[1400px] mx-auto z-10 min-h-screen flex flex-col items-center">
      {/* 标题区域 */}
      <div className="text-center mb-20 reveal-on-scroll">
        <h2 className="text- accent text-[10px] font-black uppercase tracking-[1em] mb-8">System Module / Star Climb</h2>
        <h1 className="text-6xl lg:text-9xl font-black font-display italic uppercase tracking-tighter leading-none mb-6">
          登星 <span className="text-white/10">MATRIX</span>
        </h1>
        <p className="text-zinc-500 text-xl font-light italic max-w-2xl mx-auto">
          上传您的影像，AI 矩阵将跨越地理局限，带您前往地球任何一处未被征服的巅峰。
        </p>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* 左侧：输入控制 */}
        <div className="space-y-12 reveal-on-scroll">
          <div className="glass-premium p-10 rounded-[3rem] space-y-10">
            {/* 图片上传 */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative aspect-video rounded-[2rem] border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-4
                ${image ? 'border-accent/50' : 'border-white/10 hover:border-accent/30'}`}
            >
              {image ? (
                <img src={image} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <>
                  <span className="material-symbols-outlined text-4xl text-zinc-600">upload_file</span>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">上传探险家影像</p>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
            </div>

            {/* 描述输入 */}
            <div className="space-y-4">
              <label className="block text-[9px] font-black uppercase tracking-[0.5em] text-zinc-500 ml-1">Destination Description</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：珠穆朗玛峰大本营，日照金山下的宁静瞬间..."
                className="w-full bg-transparent border-b border-white/10 py-4 focus:border-accent outline-none transition-all text-xl font-light italic placeholder:text-zinc-800 resize-none h-32"
              />
            </div>

            <button 
              onClick={handleGenerate}
              disabled={loading || !image || !prompt.trim()}
              className="w-full py-6 bg-white text-black text-[11px] font-black uppercase tracking-[0.6em] hover:bg-accent transition-all duration-500 flex items-center justify-center gap-4 disabled:opacity-20 rounded-2xl"
            >
              {loading ? (
                <span className="animate-spin material-symbols-outlined">sync</span>
              ) : (
                <>
                  Engage Generation
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                </>
              )}
            </button>
          </div>

          {alert && (
            <div className={`p-8 rounded-[2rem] animate-in slide-in-from-bottom-4 duration-500 flex gap-6 items-start
              ${alert.type === 'error' ? 'bg-red-500/10 border border-red-500/20' : 'bg-accent/10 border border-accent/20'}`}>
              <span className={`material-symbols-outlined ${alert.type === 'error' ? 'text-red-500' : 'text-accent'}`}>
                {alert.type === 'error' ? 'warning' : 'info'}
              </span>
              <p className="text-zinc-300 text-sm leading-relaxed italic">{alert.message}</p>
            </div>
          )}
        </div>

        {/* 右侧：结果展示 */}
        <div className="reveal-on-scroll h-full">
          <div className="glass-premium p-4 rounded-[3.5rem] h-full min-h-[500px] flex flex-col relative overflow-hidden">
            {loading && (
              <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-md flex flex-col items-center justify-center text-center p-12">
                <div className="w-32 h-px bg-accent/20 relative overflow-hidden mb-8">
                  <div className="absolute inset-0 bg-accent translate-x-[-100%] animate-[slide_1.5s_infinite]" />
                </div>
                <h3 className="text-accent text-[10px] font-black uppercase tracking-[1em] mb-4">Satellite Linking</h3>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest animate-pulse">正在构建您的登山之旅...</p>
              </div>
            )}

            {result ? (
              <div className="flex-1 flex flex-col animate-in zoom-in-95 duration-700">
                <img src={result} className="w-full h-full object-cover rounded-[2.5rem] shadow-2xl" />
                <div className="mt-8 px-6 pb-6 flex justify-between items-center">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Record ID</p>
                      <p className="text-sm font-bold text-white tracking-tighter italic">#STARY-EXP-{(Math.random()*1000).toFixed(0)}</p>
                   </div>
                   <button 
                    onClick={handleDownload}
                    className="size-16 bg-white text-black rounded-full flex items-center justify-center hover:bg-accent transition-all shadow-xl group"
                   >
                     <span className="material-symbols-outlined group-hover:translate-y-1 transition-transform">download</span>
                   </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-800 border border-dashed border-white/5 rounded-[2.5rem]">
                <span className="material-symbols-outlined text-8xl mb-4">landscape</span>
                <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Manifestation</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default StarClimbView;
