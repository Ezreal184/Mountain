
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSave: (data: Partial<UserProfile>) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user, onSave }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    title: user.title,
    bio: user.bio,
    avatarUrl: user.avatarUrl
  });

  // 当外部 user 改变时（例如通过 AI 润色），同步内部状态
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: user.name,
        title: user.title,
        bio: user.bio,
        avatarUrl: user.avatarUrl
      });
    }
  }, [isOpen, user]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, avatarUrl: imageUrl }));
    }
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300 dark:bg-zinc-900">
        <div className="p-8 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
          <h2 className="text-2xl font-black font-display tracking-tight dark:text-white">编辑资料</h2>
          <button onClick={onClose} className="size-10 rounded-full flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors">
            <span className="material-symbols-outlined text-zinc-500">close</span>
          </button>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="flex justify-center mb-8">
            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
              
              <div 
                className="size-24 lg:size-28 rounded-full bg-cover bg-center border-4 border-white dark:border-zinc-800 shadow-lg transition-transform duration-300 group-hover:scale-105" 
                style={{ backgroundImage: `url(${formData.avatarUrl})` }}
              />
              
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
                <span className="material-symbols-outlined text-2xl">photo_camera</span>
                <span className="text-[8px] font-bold uppercase tracking-widest">更换照片</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 ml-1">姓名</label>
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl px-5 py-4 text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-primary dark:focus:ring-white transition-all font-medium"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 ml-1">专业头衔</label>
              <input 
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl px-5 py-4 text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-primary dark:focus:ring-white transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 ml-1">个人简介</label>
              <textarea 
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl px-5 py-4 text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-primary dark:focus:ring-white transition-all font-medium resize-none"
              />
            </div>
          </div>
        </div>

        <div className="p-8 bg-zinc-50/50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 text-zinc-500 font-bold hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 bg-primary dark:bg-white dark:text-black text-white py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            保存修改
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
