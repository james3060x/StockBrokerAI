
import React from 'react';
import { BrainCircuit, Sparkles, AlertCircle, TrendingUp, Info, CheckCircle2 } from 'lucide-react';

interface AIInsightsProps {
  analysis: string;
  onAnalyze: () => void;
  logsCount: number;
  positionsCount: number;
}

const AIInsights: React.FC<AIInsightsProps> = ({ analysis, onAnalyze, logsCount, positionsCount }) => {
  return (
    <div className="space-y-4 md:space-y-6 pb-12">
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 rounded-3xl p-6 md:p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-[10px] font-black backdrop-blur-md mb-6 border border-white/20 uppercase tracking-[0.2em]">
                <Sparkles size={12} className="text-amber-300" />
                Portfolio Intelligence Engine
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-4 leading-tight tracking-tight">智能投顾复盘</h2>
            <p className="text-indigo-100/80 max-w-xl text-base md:text-lg leading-relaxed mb-8 font-medium">
                点击下方按钮，AI 将为您深度研判当前持仓，并基于实时市场动态给出明确的 <span className="text-white font-black underline decoration-amber-400 decoration-2 underline-offset-4">加仓 / 减仓 / 持仓</span> 建议。
            </p>
            <button 
                onClick={onAnalyze}
                disabled={positionsCount === 0}
                className="w-full md:w-auto px-10 py-4 bg-white text-indigo-700 rounded-2xl font-black shadow-2xl hover:bg-indigo-50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3 text-lg"
            >
                <BrainCircuit size={22} />
                生成深度投顾报告
            </button>
            {positionsCount === 0 && (
                <p className="mt-6 text-xs md:text-sm text-indigo-200/70 flex items-center gap-2 justify-center md:justify-start bg-black/10 w-fit px-4 py-2 rounded-lg">
                    <AlertCircle size={16} /> 请先在“我的持仓”中录入标的资产
                </p>
            )}
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-indigo-500/20 pointer-events-none"></div>
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px]"></div>
      </div>

      {analysis && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <h3 className="font-black text-slate-800 text-lg">AI 深度体检报告</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Analysis complete • Real-time Data Sync</p>
                    </div>
                </div>
                <div className="hidden md:block">
                    <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                        DECISION READY
                    </span>
                </div>
            </div>
            
            <div className="p-6 md:p-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50/30 via-white to-white">
                {analysis === '思考中...' ? (
                    <div className="flex flex-col items-center justify-center py-20 md:py-32 gap-8">
                        <div className="relative">
                            <div className="w-20 h-20 md:w-28 md:h-28 border-[6px] border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <BrainCircuit className="text-indigo-600 animate-pulse" size={32} />
                            </div>
                        </div>
                        <div className="text-center space-y-3">
                            <p className="font-black text-slate-800 text-xl md:text-2xl tracking-tight">正在进行全维深度研判...</p>
                            <div className="flex flex-col gap-1 items-center">
                                <p className="text-xs md:text-sm text-slate-500 font-medium">正在接入全球宏观数据 & 搜索最新市场资讯</p>
                                <p className="text-[10px] text-slate-400 italic">这可能需要 15-30 秒，顶级智慧值得等待</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="prose prose-indigo prose-sm md:prose-base max-w-none prose-headings:font-black prose-headings:text-slate-800 prose-p:text-slate-600 prose-p:leading-relaxed prose-strong:text-indigo-600 prose-table:border prose-table:rounded-xl overflow-x-auto">
                            <div className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
                                {analysis}
                            </div>
                        </div>
                        
                        <div className="mt-12 p-6 bg-slate-900 rounded-3xl text-white flex flex-col md:flex-row gap-6 items-center border border-slate-800 shadow-2xl">
                            <div className="shrink-0 p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                                <TrendingUp size={32} className="text-amber-400" />
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <h4 className="font-black text-lg mb-1">执行建议 (Action Plan)</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    请根据报告中的具体建议分批次操作。重点关注标记为 <span className="text-rose-400 font-bold">【建议减仓】</span> 且已触及止损位的标的，以及标记为 <span className="text-emerald-400 font-bold">【建议加仓】</span> 且处于历史估值低位的核心资产。
                                </p>
                            </div>
                            <button 
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black transition-all active:scale-95"
                            >
                                回到顶部
                            </button>
                        </div>

                        <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100 text-[10px] md:text-xs text-amber-800 flex gap-3">
                            <Info size={16} className="shrink-0 mt-0.5" />
                            <span>免责声明：本报告由 Gemini AI 模型基于公开市场数据及用户输入的历史记录自动生成。AI 分析结果仅供参考，不代表任何形式的保本承诺或投资决策，投资有风险，入市须谨慎。</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
      )}

      {!analysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mb-5">
                    <TrendingUp size={20} className="rotate-180" />
                </div>
                <h4 className="font-black text-slate-800 mb-3 text-sm">止损纪律检查</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    AI 将自动识别哪些标的已经触发心理止损，并督促您执行减仓，避免更大损失。
                </p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-5">
                    <TrendingUp size={20} />
                </div>
                <h4 className="font-black text-slate-800 mb-3 text-sm">核心价值挖掘</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    通过大数据分析行业赛道与财报质量，为您找出被市场错杀、值得“建议加仓”的优质筹码。
                </p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-5">
                    <Sparkles size={20} />
                </div>
                <h4 className="font-black text-slate-800 mb-3 text-sm">调仓频率优化</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    评估历史交易日志（Logs），防止用户因情绪性追涨导致持仓成本过高。
                </p>
            </div>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
