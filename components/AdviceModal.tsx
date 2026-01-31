
import React from 'react';
import { X, BrainCircuit, Sparkles, TrendingUp, Target, Info } from 'lucide-react';

interface AdviceModalProps {
  title: string;
  content: string;
  loading: boolean;
  onClose: () => void;
}

const AdviceModal: React.FC<AdviceModalProps> = ({ title, content, loading, onClose }) => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <BrainCircuit size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-tight">{title}</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Powered by Gemini AI</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                <Sparkles className="absolute inset-0 m-auto text-amber-400 animate-pulse" size={24} />
              </div>
              <div className="text-center space-y-2">
                <p className="font-black text-slate-700 text-lg">AI 正在深度研判...</p>
                <p className="text-sm text-slate-400 max-w-xs mx-auto">正在检索全球市场资讯并对照您的历史交易逻辑</p>
              </div>
            </div>
          ) : (
            <div className="prose prose-slate max-w-none prose-headings:font-black prose-p:leading-relaxed prose-strong:text-indigo-600">
              <div className="whitespace-pre-wrap text-slate-600 text-sm md:text-base">
                {content}
              </div>
              
              <div className="mt-10 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                <div className="flex items-center gap-2 font-black text-indigo-700 text-sm mb-3">
                    <Target size={16} /> 投顾行动指南
                </div>
                <p className="text-xs text-indigo-600/80 leading-relaxed mb-4">
                    以上建议根据您的风险画像及实时市场动态生成。请结合自身流动性需求进行最终决策。
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-2.5 bg-white border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all">
                        收到，继续监控
                    </button>
                    <button onClick={onClose} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 active:scale-95 transition-all">
                        立即调整仓位
                    </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
            <Info size={14} className="text-slate-400 shrink-0" />
            <span className="text-[10px] text-slate-400 font-medium">
                AI 复盘仅供参考。市场变化莫测，投资须谨慎。本报告不构成买卖依据。
            </span>
        </div>
      </div>
    </div>
  );
};

export default AdviceModal;
