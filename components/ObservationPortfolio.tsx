
import React, { useState, useMemo } from 'react';
import { Eye, BrainCircuit, Trash2, ArrowRightCircle, DollarSign, Sparkles, Loader2, Info, Check, Square, CheckSquare, ListChecks, ArrowLeft, TrendingUp, PieChart, Coins, ShieldCheck, Zap, Activity, Target, BarChart3, ClipboardList, Layers, AlertTriangle, ArrowUpRight, X, FileText } from 'lucide-react';
import { Position } from '../types';
import { planObservationEntry } from '../services/geminiService';

interface ObservationPortfolioProps {
  positions: Position[];
  onRemove: (id: string) => void;
  onConvert: (p: Position, cost: number, qty: number) => void;
  onSaveStrategy: (ids: string[], report: string) => void;
}

type ViewState = 'list' | 'input' | 'result';

const ObservationPortfolio: React.FC<ObservationPortfolioProps> = ({ positions, onRemove, onConvert, onSaveStrategy }) => {
  const [view, setView] = useState<ViewState>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [targetAmount, setTargetAmount] = useState('50000');
  const [isPlanning, setIsPlanning] = useState(false);
  const [planResult, setPlanResult] = useState<string | null>(null);
  const [planningTargets, setPlanningTargets] = useState<Position[]>([]);
  const [viewingSavedStrategy, setViewingSavedStrategy] = useState<string | null>(null);

  // Parse the AI output into structured sections
  const parseReport = (report: string) => {
    if (!report) return null;
    const sections = report.split('#').filter(s => s.trim().length > 0);
    
    return {
      summary: sections.find(s => s.toLowerCase().includes('摘要'))?.split('\n').slice(1).join('\n').trim(),
      allocation: sections.find(s => s.toLowerCase().includes('分配'))?.split('\n').slice(1).join('\n').trim(),
      blueprint: sections.find(s => s.toLowerCase().includes('蓝图') || s.toLowerCase().includes('执行'))?.split('\n').slice(1).join('\n').trim(),
      risk: sections.find(s => s.toLowerCase().includes('风控') || s.toLowerCase().includes('逻辑'))?.split('\n').slice(1).join('\n').trim(),
    };
  };

  const structuredReport = useMemo(() => parseReport(planResult || ''), [planResult]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === positions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(positions.map(p => p.id));
    }
  };

  const startPlanning = (targets: Position[]) => {
    setPlanningTargets(targets);
    setView('input');
  };

  const handleGeneratePlan = async () => {
    if (planningTargets.length === 0) return;
    
    setIsPlanning(true);
    try {
      const res = await planObservationEntry(Number(targetAmount), planningTargets);
      setPlanResult(res || '规划生成失败');
      setView('result');
    } catch (err) {
      alert("AI 规划生成过程中出现错误，请稍后重试。");
    } finally {
      setIsPlanning(false);
    }
  };

  const handleAcceptStrategy = () => {
    if (planResult && planningTargets.length > 0) {
      onSaveStrategy(planningTargets.map(t => t.id), planResult);
      reset();
    }
  };

  const reset = () => {
    setView('list');
    setPlanResult(null);
    setPlanningTargets([]);
    setSelectedIds([]);
  };

  // --- 内部组件: 报告详情展示 ---
  const ReportDisplay = ({ report, titleOverride }: { report: string, titleOverride?: string }) => {
    const data = parseReport(report);
    if (!data) return null;
    
    return (
      <div className="max-w-4xl mx-auto space-y-12 pb-12">
        {data.summary && (
          <div className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Zap size={20} />
              </div>
              <h3 className="text-xl font-black text-slate-900">核心决策摘要</h3>
            </div>
            <div className="text-slate-600 leading-relaxed italic border-l-4 border-amber-200 pl-6 text-lg font-medium">
              {data.summary}
            </div>
          </div>
        )}

        {data.allocation && (
          <div className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BarChart3 size={20} />
              </div>
              <h3 className="text-xl font-black text-slate-900">资产权重分配</h3>
            </div>
            <div className="prose prose-slate max-w-none">
              <div dangerouslySetInnerHTML={{ __html: data.allocation.replace(/\n/g, '<br/>') }} className="whitespace-pre-wrap font-sans text-slate-700" />
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div className="flex items-center gap-3 px-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ClipboardList size={20} />
            </div>
            <h3 className="text-xl font-black text-slate-900">分步执行蓝图</h3>
          </div>
          <div className="bg-white rounded-[40px] p-10 shadow-sm border border-slate-100">
            <div className="prose prose-indigo max-w-none">
              <div className="whitespace-pre-wrap font-sans text-slate-700 text-base leading-loose">
                {data.blueprint}
              </div>
            </div>
          </div>
        </div>

        {data.risk && (
          <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-white/10 text-rose-400 flex items-center justify-center backdrop-blur-md">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="text-xl font-black">风控逻辑与应急预案</h3>
              </div>
              <div className="text-slate-300 leading-relaxed text-sm md:text-base font-medium whitespace-pre-wrap">
                {data.risk}
              </div>
            </div>
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-rose-500/10 rounded-full blur-[80px]"></div>
          </div>
        )}
      </div>
    );
  };

  // --- 视图 1: 列表视图 ---
  if (view === 'list') {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Eye size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800">观察仓列表</h3>
              <p className="text-xs text-slate-400 font-medium">勾选目标标的，一键生成 AI 建仓方案</p>
            </div>
          </div>
          
          {selectedIds.length > 0 && (
            <button 
              onClick={() => startPlanning(positions.filter(p => selectedIds.includes(p.id)))}
              className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              <BrainCircuit size={18} />
              批量建仓 ({selectedIds.length})
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-2">
          <button 
            onClick={handleSelectAll}
            className="text-xs font-black text-slate-500 flex items-center gap-2 hover:text-indigo-600 transition-colors"
          >
            {selectedIds.length === positions.length && positions.length > 0 ? <CheckSquare size={16} className="text-indigo-600" /> : <Square size={16} />}
            全选所有
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {positions.map(p => {
            const isSelected = selectedIds.includes(p.id);
            const hasStrategy = !!p.strategyReport;
            return (
              <div 
                key={p.id} 
                className={`bg-white rounded-3xl p-5 border-2 transition-all relative ${
                  isSelected ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-slate-100'
                }`}
              >
                <div 
                  onClick={() => toggleSelect(p.id)}
                  className={`absolute top-4 right-4 w-6 h-6 rounded-lg flex items-center justify-center border-2 cursor-pointer transition-all ${
                    isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-transparent hover:border-indigo-300'
                  }`}
                >
                  <Check size={14} strokeWidth={4} />
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center font-black text-slate-400">
                    {p.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-black text-slate-800 text-sm leading-tight flex items-center gap-2">
                      {p.name}
                      {hasStrategy && <span className="text-[8px] bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter">Roadmap Saved</span>}
                    </h4>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{p.symbol}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-6">
                    <div className="bg-slate-50 p-3 rounded-2xl text-center">
                        <p className="text-[9px] text-slate-400 font-black uppercase mb-1">参考价</p>
                        <p className="text-sm font-black text-slate-800">$ {p.currentPrice.toFixed(2)}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl flex flex-col justify-center text-center">
                        <p className="text-[9px] text-slate-400 font-black uppercase mb-1">今日变动</p>
                        <p className={`text-xs font-black ${p.dailyChangePercent! >= 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                            {p.dailyChangePercent! >= 0 ? '+' : ''}{p.dailyChangePercent}%
                        </p>
                    </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => hasStrategy ? setViewingSavedStrategy(p.strategyReport!) : startPlanning([p])}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${
                      hasStrategy 
                      ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white' 
                      : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'
                    }`}
                  >
                    {hasStrategy ? <FileText size={14} /> : <ArrowRightCircle size={14} />}
                    {hasStrategy ? '查看已存方案' : '计划建仓'}
                  </button>
                  <button 
                    onClick={() => onRemove(p.id)}
                    className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}

          {positions.length === 0 && (
            <div className="col-span-full py-24 bg-white rounded-[40px] border-2 border-dashed border-slate-100 text-center flex flex-col items-center justify-center">
              <Eye size={48} className="text-slate-200 mb-4" />
              <p className="text-slate-500 font-black">暂无观察标的</p>
              <p className="text-xs text-slate-300 mt-1">在“录入”页面选择【观察标的】即可出现在此</p>
            </div>
          )}
        </div>

        {/* Saved Strategy Modal */}
        {viewingSavedStrategy && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-5xl rounded-[48px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">已保存的建仓研报</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Saved AI Strategy Roadmap</p>
                  </div>
                </div>
                <button onClick={() => setViewingSavedStrategy(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
                <ReportDisplay report={viewingSavedStrategy} />
              </div>
              <div className="p-6 bg-white border-t border-slate-100 text-center shrink-0">
                <button onClick={() => setViewingSavedStrategy(null)} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs hover:bg-slate-800 transition-all">
                  确认关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- 视图 2: 输入金额 ---
  if (view === 'input') {
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-300">
        <style>{`
          input[type=number]::-webkit-inner-spin-button, 
          input[type=number]::-webkit-outer-spin-button { 
            -webkit-appearance: none; 
            margin: 0; 
          }
          input[type=number] {
            -moz-appearance: textfield;
          }
        `}</style>
        <button onClick={() => setView('list')} className="flex items-center gap-2 text-slate-400 font-bold hover:text-slate-600 transition-colors">
            <ArrowLeft size={18} /> 返回列表
        </button>

        <div className="bg-white rounded-[40px] p-8 md:p-12 shadow-xl border border-slate-100 text-center">
            <div className="w-20 h-20 bg-indigo-600 text-white rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-100">
                <Coins size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">设置建仓目标金额</h3>
            <p className="text-slate-400 text-sm mb-10">AI 将根据此预算为选中的 {planningTargets.length} 个标的分配最优比例</p>

            <div className="space-y-6 text-left">
                <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">拟投入总资金 (USD)</label>
                    <div className="relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">$</span>
                        <input 
                            autoFocus
                            type="number"
                            value={targetAmount}
                            onChange={e => setTargetAmount(e.target.value)}
                            className="w-full pl-12 pr-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-3xl text-3xl font-black text-slate-900 focus:border-indigo-600 focus:bg-white outline-none transition-all"
                            placeholder="如: 50,000"
                        />
                    </div>
                </div>

                <div className="bg-indigo-50/50 rounded-2xl p-4 flex gap-3">
                    <Info size={18} className="text-indigo-600 shrink-0" />
                    <div className="text-[11px] text-indigo-700 leading-relaxed font-medium">
                        建仓标的：{planningTargets.map(t => t.name).join('、')}。
                        AI 会根据标的波动率与近期趋势动态分配资金，建议预算应不低于每个标的操作一手（100股）所需的最低金额。
                    </div>
                </div>

                <button 
                    onClick={handleGeneratePlan}
                    disabled={isPlanning || !targetAmount || Number(targetAmount) <= 0}
                    className="w-full py-6 bg-indigo-600 text-white rounded-[28px] font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 disabled:bg-slate-200 transition-all flex items-center justify-center gap-3"
                >
                    {isPlanning ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={24} />}
                    {isPlanning ? '正在通过大数据研判...' : '生成 AI 智能策略'}
                </button>
            </div>
        </div>
      </div>
    );
  }

  // --- 视图 3: 策略结果展示 ---
  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex justify-between items-center px-4">
                <button onClick={() => setView('input')} className="flex items-center gap-2 text-slate-400 font-bold hover:text-slate-600 transition-colors">
                    <ArrowLeft size={18} /> 修改预算
                </button>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100">
                    Portfolio Analysis Verified
                  </span>
                  <button onClick={reset} className="text-xs font-black text-slate-500 hover:text-indigo-600">
                      退出报告
                  </button>
                </div>
            </div>

            <div className="bg-white rounded-[48px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row min-h-[800px]">
                
                {/* 左侧侧边栏 */}
                <div className="lg:w-80 bg-slate-900 p-10 text-white flex flex-col shrink-0">
                    <div className="mb-12">
                      <div className="w-14 h-14 bg-indigo-600 rounded-[22px] flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/20">
                        <Target size={28} className="text-white" />
                      </div>
                      <h2 className="text-3xl font-black leading-tight tracking-tight">建仓路线图<br/><span className="text-indigo-400">智能研报</span></h2>
                      <p className="text-slate-500 text-[10px] mt-3 font-bold uppercase tracking-[0.2em]">Strategy Insight • {new Date().toLocaleDateString()}</p>
                    </div>

                    <div className="space-y-10 flex-1">
                      <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                        <p className="text-slate-500 text-[10px] font-black uppercase mb-2 tracking-widest">规划总金额</p>
                        <p className="text-3xl font-black text-emerald-400 tracking-tighter">$ {Number(targetAmount).toLocaleString()}</p>
                      </div>
                      
                      <div>
                        <p className="text-slate-500 text-[10px] font-black uppercase mb-4 tracking-widest">分析目标</p>
                        <div className="space-y-4">
                          {planningTargets.map(t => (
                            <div key={t.id} className="flex items-center gap-4 group">
                              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black group-hover:bg-indigo-600 group-hover:border-indigo-600 transition-all">
                                {t.symbol.charAt(0)}
                              </div>
                              <div className="overflow-hidden">
                                <p className="text-sm font-black truncate">{t.name}</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{t.symbol}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-10 border-t border-slate-800">
                      <div className="flex items-center gap-3 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                        <Activity size={14} className="animate-pulse" /> Live Market Sync
                      </div>
                    </div>
                </div>

                {/* 右侧主内容区 */}
                <div className="flex-1 bg-slate-50/50 p-6 md:p-12 lg:p-14 overflow-y-auto">
                    <ReportDisplay report={planResult || ''} />

                    <div className="max-w-4xl mx-auto mt-12">
                        {/* 底部按钮 */}
                        <div className="flex flex-col md:flex-row gap-6">
                          <div className="flex-1 p-6 bg-white rounded-3xl border border-slate-200 flex items-start gap-4 shadow-sm">
                            <AlertTriangle size={24} className="text-amber-500 shrink-0" />
                            <p className="text-xs text-slate-500 leading-relaxed">
                              本研报基于大数据与实时行情分析。市场波动具有不确定性，建议严格遵守上述<strong>止损与分批</strong>建议。
                            </p>
                          </div>
                          <button 
                            onClick={handleAcceptStrategy} 
                            className="flex-[0.6] bg-indigo-600 text-white rounded-[32px] font-black py-6 shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-3"
                          >
                            保存策略并执行 <ArrowUpRight size={20} />
                          </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default ObservationPortfolio;
