
import React from 'react';
import { Trash2, ShieldCheck, Target, BrainCircuit, Edit3, TrendingUp, TrendingDown, PieChart } from 'lucide-react';
import { Position, PositionType } from '../types';

interface PositionListProps {
  positions: Position[];
  totalNetAssets: number;
  onRemove: (id: string) => void;
  onEdit: (p: Position) => void;
  onAnalyzePosition: (p: Position) => void;
}

const DynamicPositionTag: React.FC<{ type: PositionType, weight: number }> = ({ type, weight }) => {
  if (type === PositionType.OBSERVATION) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider shadow-sm bg-slate-800 text-white">
        观察仓
      </span>
    );
  }

  const isCore = weight > 0.3;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider shadow-sm ${
      isCore ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-white'
    }`}>
      {isCore ? <ShieldCheck size={10} /> : <Target size={10} />}
      {isCore ? '核心仓' : '卫星仓'}
      <span className="ml-1 opacity-70">{(weight * 100).toFixed(0)}%</span>
    </span>
  );
};

const PositionList: React.FC<PositionListProps> = ({ positions, totalNetAssets, onRemove, onEdit, onAnalyzePosition }) => {
  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">标的名称/代码</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">持有数量</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">现价/成本</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">止损/止盈</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">今日盈亏</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">累计盈亏</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {positions.map((p) => {
                const curPrice = Number(p.currentPrice || 0);
                const avgCost = Number(p.avgCost || 1);
                const qty = Number(p.quantity || 0);
                const marketVal = curPrice * qty;
                const weight = totalNetAssets > 0 ? (marketVal / totalNetAssets) : 0;
                
                const dailyChange = Number(p.dailyChange || 0);
                const dailyProfit = dailyChange * qty;
                const dailyPct = Number(p.dailyChangePercent || 0);
                const isDailyGain = dailyChange >= 0;

                const totalCost = avgCost * qty;
                const totalValue = curPrice * qty;
                const totalProfit = totalValue - totalCost;
                const totalPct = ((curPrice - avgCost) / avgCost) * 100;
                const isTotalGain = totalProfit >= 0;
                
                return (
                  <tr key={p.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="font-black text-slate-800">{p.name || '--'}</div>
                        <DynamicPositionTag type={p.type} weight={weight} />
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{p.symbol || '--'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-black text-slate-900">{qty} <span className="text-[10px] text-slate-400 font-normal">股</span></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-black text-slate-900">$ {curPrice > 0 ? curPrice.toFixed(2) : '--'}</div>
                      <div className="text-[10px] text-slate-400 font-bold">成本 $ {avgCost.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[10px] text-rose-500 font-bold">止损: {p.stopLoss !== null ? Number(p.stopLoss).toFixed(2) : '--'}</div>
                      <div className="text-[10px] text-emerald-500 font-bold">止盈: {p.takeProfit !== null ? Number(p.takeProfit).toFixed(2) : '--'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1 text-sm font-black ${isDailyGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {isDailyGain ? '+' : ''}{dailyProfit.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      </div>
                      <div className={`text-[10px] font-black ${isDailyGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {isDailyGain ? '+' : ''}{dailyPct.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1 text-sm font-black ${isTotalGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {isTotalGain ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {isTotalGain ? '+' : ''}{totalProfit.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      </div>
                      <div className={`text-[10px] font-black ${isTotalGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {isTotalGain ? '+' : ''}{totalPct.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button 
                            onClick={() => onAnalyzePosition(p)}
                            title="AI 投顾"
                            className="p-2 text-indigo-600 hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-indigo-100 transition-all"
                        >
                            <BrainCircuit size={16} />
                        </button>
                        <button 
                            onClick={() => onEdit(p)}
                            className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                            <Edit3 size={16} />
                        </button>
                        <button onClick={() => onRemove(p.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                            <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {positions.map((p) => {
          const curPrice = Number(p.currentPrice || 0);
          const avgCost = Number(p.avgCost || 1);
          const qty = Number(p.quantity || 0);
          const marketVal = curPrice * qty;
          const weight = totalNetAssets > 0 ? (marketVal / totalNetAssets) : 0;
          
          const dailyProfit = (p.dailyChange || 0) * qty;
          const dailyPct = p.dailyChangePercent || 0;
          const isDailyGain = dailyProfit >= 0;

          const totalProfit = (curPrice - avgCost) * qty;
          const totalPct = ((curPrice - avgCost) / avgCost) * 100;
          const isTotalGain = totalProfit >= 0;
          
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-1.5 h-full ${isTotalGain ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              
              <div className="flex justify-between items-start mb-4 pr-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-md ${weight > 0.3 ? 'bg-indigo-600' : 'bg-amber-500'}`}>
                    {(p.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <div className="font-black text-slate-800 leading-none">{p.name || '--'}</div>
                      <DynamicPositionTag type={p.type} weight={weight} />
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{p.symbol || '--'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-black ${isTotalGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {isTotalGain ? '+' : ''}{totalProfit.toFixed(1)}
                  </div>
                  <div className={`text-[10px] font-black ${isTotalGain ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {isTotalGain ? '+' : ''}{totalPct.toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 pr-2">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <div className="text-[9px] text-slate-400 font-black uppercase mb-1">现价 / 成本</div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-black text-slate-800">$ {curPrice > 0 ? curPrice.toFixed(2) : '--'}</span>
                    <span className="text-[9px] text-slate-400">/ $ {avgCost.toFixed(1)}</span>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <div className="text-[9px] text-slate-400 font-black uppercase mb-1">持仓数量</div>
                  <div className="text-xs font-black text-slate-800">{qty} <span className="text-[10px] font-normal">股</span></div>
                </div>
              </div>

              <div className="flex justify-between items-center pr-2">
                <div className="flex gap-2">
                    <button onClick={() => onAnalyzePosition(p)} className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black shadow-sm active:scale-95">
                        <BrainCircuit size={12} /> AI 投顾
                    </button>
                    <button onClick={() => onEdit(p)} className="p-2 bg-slate-50 text-slate-400 rounded-lg active:scale-95">
                        <Edit3 size={14} />
                    </button>
                </div>
                <div className="flex gap-2 text-[9px] font-bold">
                    <span className="text-rose-500">SL {p.stopLoss || '--'}</span>
                    <span className="text-emerald-500">TP {p.takeProfit || '--'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {positions.length === 0 && (
        <div className="bg-white rounded-3xl p-16 text-center border-2 border-dashed border-slate-100">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
            <PieChart size={32} />
          </div>
          <p className="text-slate-400 font-bold text-sm">暂无持仓资产</p>
          <p className="text-xs text-slate-300 mt-1">开始录入您的第一笔投资，让 AI 协助管理。</p>
        </div>
      )}
    </div>
  );
};

export default PositionList;
