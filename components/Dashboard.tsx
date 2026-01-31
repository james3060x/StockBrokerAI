
import React, { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Target, ChevronRight, Wallet, Settings2, ArrowUpRight, ArrowDownLeft, ShieldCheck, Zap, Layers, AlertTriangle, BrainCircuit, X, Check, Clock, History, Plus, Minus, ArrowRightLeft, Edit2 } from 'lucide-react';
import { Position, PositionType, TradeLog, UserCapital, CapitalLog } from '../types';

interface DashboardProps {
  positions: Position[];
  logs: TradeLog[];
  capital: UserCapital;
  capitalLogs: CapitalLog[];
  totalNetAssets: number;
  setCapital: (c: UserCapital) => void;
  setCapitalLogs: React.Dispatch<React.SetStateAction<CapitalLog[]>>;
  onSwitchTab: (tab: any) => void;
  onAnalyzeCapital: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  positions, 
  logs, 
  capital, 
  capitalLogs,
  totalNetAssets, 
  setCapital, 
  setCapitalLogs,
  onSwitchTab, 
  onAnalyzeCapital 
}) => {
  const [transferType, setTransferType] = useState<'in' | 'out' | null>(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [isEditingMargin, setIsEditingMargin] = useState(false);

  const summary = useMemo(() => {
    let investedValue = 0;
    let totalCost = 0;
    let coreValue = 0;
    let satelliteValue = 0;

    const filtered = positions.filter(p => p.type !== PositionType.OBSERVATION);
    filtered.forEach(p => {
      const currentVal = p.currentPrice * p.quantity;
      const costVal = p.avgCost * p.quantity;
      investedValue += currentVal;
      totalCost += costVal;
      
      const weight = totalNetAssets > 0 ? (currentVal / totalNetAssets) : 0;
      if (weight > 0.3) {
        coreValue += currentVal;
      } else {
        satelliteValue += currentVal;
      }
    });

    const profit = investedValue - totalCost;
    const profitPercent = totalCost > 0 ? (profit / totalCost) * 100 : 0;
    
    // Ratios for Chart
    const denom = totalNetAssets || 1;
    const corePct = (coreValue / denom) * 100;
    const satPct = (satelliteValue / denom) * 100;
    const cashPct = (capital.availableCash / denom) * 100;

    return { 
      investedValue, 
      profit, 
      profitPercent, 
      coreValue, 
      satelliteValue, 
      corePct,
      satPct,
      cashPct,
      positionCount: filtered.length 
    };
  }, [positions, capital, totalNetAssets]);

  const handleTransfer = () => {
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) return;

    if (transferType === 'in') {
      setCapital({ ...capital, availableCash: capital.availableCash + amount });
      setCapitalLogs(prev => [{
        id: crypto.randomUUID(),
        type: 'IN',
        amount: amount,
        timestamp: Date.now()
      }, ...prev]);
    } else if (transferType === 'out') {
      if (amount > capital.availableCash) {
        alert("可用现金不足");
        return;
      }
      setCapital({ ...capital, availableCash: capital.availableCash - amount });
      setCapitalLogs(prev => [{
        id: crypto.randomUUID(),
        type: 'OUT',
        amount: amount,
        timestamp: Date.now()
      }, ...prev]);
    }
    setTransferAmount('');
    setTransferType(null);
  };

  const handleMarginUpdate = (field: 'marginAvailable' | 'marginUsed' | 'availableCash', value: string) => {
    const num = parseFloat(value) || 0;
    setCapital({ ...capital, [field]: num });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <style>{`
        .donut-chart {
          background: conic-gradient(
            #4f46e5 0% ${summary.corePct}%, 
            #f59e0b ${summary.corePct}% ${summary.corePct + summary.satPct}%, 
            #10b981 ${summary.corePct + summary.satPct}% 100%
          );
        }
      `}</style>

      {/* --- Tier 1: 核心资产总览 --- */}
      <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden group">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <Wallet size={14} /> Total Net Worth
            </div>
            <div className="flex items-baseline gap-4">
              <h3 className="text-6xl font-black tracking-tighter">$ {totalNetAssets.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
              <div className={`flex items-center gap-1 text-sm font-bold px-3 py-1 rounded-full bg-white/5 border border-white/10 ${summary.profit >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {summary.profit >= 0 ? '+' : ''}{summary.profitPercent.toFixed(2)}%
              </div>
            </div>
            <p className="text-slate-500 text-xs font-medium">包含持仓市值、现金及融资净额</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase mb-1">现金比例</p>
              <p className={`text-2xl font-black ${summary.cashPct < 15 ? 'text-rose-400' : 'text-emerald-400'}`}>{summary.cashPct.toFixed(1)}%</p>
            </div>
            <div className="w-px h-12 bg-white/10"></div>
            <button onClick={onAnalyzeCapital} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl shadow-indigo-600/20 transition-all flex items-center gap-2">
              <BrainCircuit size={18} /> 深度策略研判
            </button>
          </div>
        </div>
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      </div>

      {/* --- Tier 2: 资产比例扇形图与核心指标 --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 扇形图 Donut Chart */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col items-center">
          <h4 className="w-full text-xs font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <PieChart size={16} className="text-indigo-600" /> 资产配置结构
          </h4>
          
          <div className="relative w-48 h-48 mb-8">
             <div className="donut-chart w-full h-full rounded-full shadow-inner transform hover:rotate-6 transition-transform duration-700"></div>
             <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center shadow-lg">
                <span className="text-[10px] font-black text-slate-400 uppercase">持仓比例</span>
                <span className="text-2xl font-black text-slate-800">{(summary.corePct + summary.satPct).toFixed(0)}%</span>
             </div>
          </div>

          <div className="w-full space-y-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 bg-indigo-600 rounded-full"></div>
                   <span className="text-xs font-bold text-slate-600">核心仓位</span>
                </div>
                <span className="text-xs font-black text-slate-900">{summary.corePct.toFixed(1)}%</span>
             </div>
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                   <span className="text-xs font-bold text-slate-600">卫星仓位</span>
                </div>
                <span className="text-xs font-black text-slate-900">{summary.satPct.toFixed(1)}%</span>
             </div>
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                   <span className="text-xs font-bold text-slate-600">闲置现金</span>
                </div>
                <span className="text-xs font-black text-slate-900">{summary.cashPct.toFixed(1)}%</span>
             </div>
          </div>
        </div>

        {/* 核心指标数据 */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col justify-between group hover:border-indigo-500 transition-colors cursor-pointer" onClick={() => onSwitchTab('positions')}>
              <div className="flex items-center justify-between mb-6">
                 <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <Layers size={24} />
                 </div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Market Value</span>
              </div>
              <div>
                 <p className="text-4xl font-black text-slate-900 tracking-tight">$ {summary.investedValue.toLocaleString()}</p>
                 <div className={`text-xs font-bold mt-2 flex items-center gap-1 ${summary.profit >= 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {summary.profit >= 0 ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
                    累计盈亏: {summary.profit >= 0 ? '+' : ''}{summary.profit.toLocaleString()}
                 </div>
              </div>
           </div>

           <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-6">
                 <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                    <AlertTriangle size={24} />
                 </div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leverage Status</span>
              </div>
              <div>
                 <p className="text-4xl font-black text-slate-900 tracking-tight">$ {capital.marginUsed.toLocaleString()}</p>
                 <div className="text-xs font-bold text-slate-400 mt-2 flex justify-between items-center">
                    <span>融资额占用率</span>
                    <span className="font-black text-rose-600">{(capital.marginUsed / (capital.marginAvailable + capital.marginUsed || 1) * 100).toFixed(1)}%</span>
                 </div>
              </div>
           </div>

           <div className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-xl flex flex-col md:flex-row items-center gap-8 md:col-span-2">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                 <Zap size={32} className="text-amber-400" />
              </div>
              <div>
                 <h5 className="text-xl font-black mb-1">AI 投顾实时建议</h5>
                 <p className="text-sm text-indigo-100 font-medium leading-relaxed">
                   {summary.cashPct < 15 
                     ? "当前流动性偏紧。建议优先执行已触及止盈位的卫星仓位操作，补充现金流至 20% 以上以应对潜在波动。" 
                     : "资金储备充沛。建议关注【观察仓】中被市场低估的核心标的，目前处于较好的分批入场窗口期。"}
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* --- Tier 3: 资金与融资管理中心 (Secondary Module) --- */}
      <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <DollarSign size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800">资金与融资中心</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Cash & Margin Management</p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            {!transferType ? (
              <div className="flex items-center gap-3 w-full md:w-auto">
                <button 
                  onClick={() => setTransferType('in')}
                  className="flex-1 md:flex-none flex items-center justify-center gap-3 px-10 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
                >
                  <Plus size={16} strokeWidth={4} /> 转入资金
                </button>
                <button 
                  onClick={() => setTransferType('out')}
                  className="flex-1 md:flex-none flex items-center justify-center gap-3 px-10 py-4 bg-white text-rose-600 border-2 border-rose-100 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-50 transition-all active:scale-95"
                >
                  <Minus size={16} strokeWidth={4} /> 提取资金
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-2 border-2 border-indigo-200 flex items-center gap-3 animate-in slide-in-from-right-4 shadow-xl w-full md:w-[400px]">
                <div className="flex-1 relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-400">$</span>
                  <input 
                    autoFocus
                    type="number" 
                    value={transferAmount} 
                    onChange={e => setTransferAmount(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleTransfer()}
                    className="w-full bg-slate-50 border-none rounded-xl py-4 pl-9 pr-4 text-base font-black outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder={`输入${transferType === 'in' ? '转入' : '提取'}金额`}
                  />
                </div>
                <button 
                  onClick={handleTransfer}
                  className="bg-slate-900 text-white p-4 rounded-xl shadow-lg hover:bg-indigo-600 transition-all active:scale-95"
                >
                  <Check size={20} strokeWidth={4} />
                </button>
                <button 
                  onClick={() => { setTransferType(null); setTransferAmount(''); }}
                  className="p-4 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* 账户余额与融资详情 (Editable) */}
          <div className="p-10 space-y-8 lg:border-r border-slate-100">
             <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">账户实时概况</h4>
                <button 
                  onClick={() => setIsEditingMargin(!isEditingMargin)}
                  className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter transition-colors ${isEditingMargin ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                   {isEditingMargin ? <Check size={14}/> : <Edit2 size={12}/>}
                   {isEditingMargin ? '保存更改' : '编辑融资数据'}
                </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase">可用现金余额</p>
                   <div className="relative group">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">$</span>
                      <input 
                        type="number"
                        value={capital.availableCash}
                        onChange={(e) => handleMarginUpdate('availableCash', e.target.value)}
                        className={`w-full pl-6 text-3xl font-black bg-transparent border-none focus:ring-0 outline-none transition-all ${isEditingMargin ? 'text-indigo-600 border-b-2 border-indigo-100' : 'text-slate-900'}`}
                        readOnly={!isEditingMargin}
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase">可用融资限额</p>
                   <div className="relative group">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">$</span>
                      <input 
                        type="number"
                        value={capital.marginAvailable}
                        onChange={(e) => handleMarginUpdate('marginAvailable', e.target.value)}
                        className={`w-full pl-6 text-3xl font-black bg-transparent border-none focus:ring-0 outline-none transition-all ${isEditingMargin ? 'text-indigo-600 border-b-2 border-indigo-100' : 'text-slate-900'}`}
                        readOnly={!isEditingMargin}
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase">已用融资额度</p>
                   <div className="relative group">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">$</span>
                      <input 
                        type="number"
                        value={capital.marginUsed}
                        onChange={(e) => handleMarginUpdate('marginUsed', e.target.value)}
                        className={`w-full pl-6 text-3xl font-black bg-transparent border-none focus:ring-0 outline-none transition-all ${isEditingMargin ? 'text-rose-600 border-b-2 border-rose-100' : 'text-slate-900'}`}
                        readOnly={!isEditingMargin}
                      />
                   </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-4">
                   <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600">
                      <ShieldCheck size={20} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">安全状态</p>
                      <p className="text-sm font-black text-emerald-600">保证金充足</p>
                   </div>
                </div>
             </div>
          </div>

          {/* 资金流水记录 (Secondary Module Content) */}
          <div className="p-10 bg-slate-50/30">
            <div className="flex items-center justify-between mb-8">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <History size={14} /> 资金变更日志
              </h4>
              <span className="text-[10px] font-bold text-slate-400">最近 5 条记录</span>
            </div>
            
            <div className="space-y-3">
              {capitalLogs.slice(0, 5).map(log => (
                <div key={log.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${log.type === 'IN' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {log.type === 'IN' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800">{log.type === 'IN' ? '存入现金' : '提取现金'}</p>
                      <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5">
                        <Clock size={10} /> {new Date(log.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className={`text-base font-black ${log.type === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {log.type === 'IN' ? '+' : '-'}$ {log.amount.toLocaleString()}
                  </div>
                </div>
              ))}
              
              {capitalLogs.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 opacity-30 text-center space-y-4">
                  <ArrowRightLeft size={48} className="text-slate-300" />
                  <p className="text-sm font-black text-slate-400 italic">尚未产生任何资金往来</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
