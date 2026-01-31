
import React, { useState, useEffect } from 'react';
import { X, Database, ExternalLink, Save, Trash2 } from 'lucide-react';
import { getStoredConfig, clearSupabaseConfig } from '../services/supabase';

interface SupabaseConfigModalProps {
  onClose: () => void;
  onSave: (url: string, key: string) => void;
}

const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ onClose, onSave }) => {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [hasExistingConfig, setHasExistingConfig] = useState(false);

  useEffect(() => {
    const config = getStoredConfig();
    if (config) {
      setUrl(config.url || '');
      setKey(config.key || '');
      setHasExistingConfig(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url && key) {
      onSave(url, key);
    }
  };

  const handleClear = () => {
    if (confirm('确定要清除云端配置并断开连接吗？本地数据将保留，但不再同步。')) {
      clearSupabaseConfig();
      setUrl('');
      setKey('');
      setHasExistingConfig(false);
      window.location.reload(); // 刷新以重置全局状态
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Database size={18} className="text-emerald-500" />
            {hasExistingConfig ? '云端数据库配置' : '连接云端数据库'}
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            {hasExistingConfig 
              ? '当前已保存配置。如果需要更换数据库，请修改下方信息或点击清除。' 
              : '填入 Supabase 项目参数。配置将持久保存在您的浏览器中，无需重复输入。'}
          </p>
          
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Project URL</label>
            <input 
              required
              type="url"
              placeholder="https://xyz.supabase.co"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Anon Key</label>
            <input 
              required
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR..."
              value={key}
              onChange={e => setKey(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="pt-2">
            <a 
              href="https://supabase.com/dashboard" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] text-indigo-600 flex items-center gap-1 hover:underline font-medium"
            >
              去 Supabase 控制台获取参数 <ExternalLink size={10} />
            </a>
          </div>

          <div className="flex gap-3 pt-2">
            {hasExistingConfig && (
              <button 
                type="button"
                onClick={handleClear}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center justify-center gap-2"
              >
                <Trash2 size={18} /> 清除
              </button>
            )}
            <button 
              type="submit"
              className="flex-[2] py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
            >
              <Save size={18} /> {hasExistingConfig ? '保存并重连' : '保存并连接'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SupabaseConfigModal;
