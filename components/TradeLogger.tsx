
import React, { useState } from 'react';
import { Plus, History, Tag, TrendingUp, TrendingDown, Clock, X, BrainCircuit, ChevronDown } from 'lucide-react';
import { TradeLog, Position } from '../types';

interface TradeLoggerProps {
  logs: TradeLog[];
  positions: Position[];
  onAddLog: (log: TradeLog) => void;
  onReviewTrade: (log: TradeLog) => void;
}

const TradeLogger: React.FC<TradeLoggerProps> = ({ logs, onAddLog, positions, onReviewTrade }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    action: 'BUY' as 'BUY' | 'SELL',
    quantity: '',
    price: '',
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol || !formData.quantity || !formData.price) return;
    onAddLog({
        id: crypto.randomUUID(),
        symbol: formData.symbol.toUpperCase(),
        action: formData.action,
        quantity: parseFloat(formData.quantity),
        price: parseFloat(formData.price),
        timestamp: Date.now(),
        reason: formData.reason
    });
    setFormData({ symbol: '', action: 'BUY', quantity: '', price: '', reason: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-4 md:space-y-6">
        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <History size={20} />
                    </div>
                    <div>
                        <h3 className="text-base font-black text-slate-800">交易动态追踪</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Trade Execution History</p>
                    </div>
                </div>
                <button 
                    onClick={() => setShowAdd(!showAdd)}
                    className={`flex items-center gap-2 text-xs font-black px-5 py-2.5 rounded-xl border-2 transition-all ${showAdd ? 'bg-white border-slate-200 text-slate-400' : 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 active:scale-95'}`}
                >
                    {showAdd ? <X size={16} /> : <Plus size={16} strokeWidth={3} />}
                    {showAdd ? '取消记录' : '记录新交易'}
                </button>
            </div>

            {showAdd && (
                <div className="p-6 md:p-8 border-b border-slate-100 bg-indigo-50/10 animate-in slide-in-from-top duration-300">
                    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">选择交易标的</label>
                                <div className="relative">
                                    <select 
                                        required
                                        value={formData.symbol}
                                        onChange={e => setFormData({...formData, symbol: e.target.value})}
                                        className="w-full appearance-none px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all cursor-pointer"
                                    >
                                        <option value="" className="text-slate-400">请选择代码/名称</option>
                                        {positions.length > 0 ? (
                                            positions.map(p => (
                                                <option key={p.id} value={p.symbol} className="text-slate-900 font-bold">
                                                    {p.name || p.symbol} ({p.symbol})
                                                </option>
                                            ))
                                        ) : (
                                            <option disabled className="text-slate-300">暂无持仓，请先在持仓页面录入</option>
                                        )}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                        <ChevronDown size={16} />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">操作方向</label>
                                <div className="flex bg-slate-100 p-1 rounded-xl h-[46px] border border-slate-200">
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, action: 'BUY'})}
                                        className={`flex-1 text-xs rounded-lg font-black transition-all ${formData.action === 'BUY' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        买入建仓
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, action: 'SELL'})}
                                        className={`flex-1 text-xs rounded-lg font-black transition-all ${formData.action === 'SELL' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        卖出减仓
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">成交均价 ($)</label>
                                <input 
                                    required type="number" step="any"
                                    placeholder="0.00"
                                    value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                                    className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black text-slate-900 focus:border-indigo-500 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">成交数量 (股)</label>
                                <input 
                                    required type="number"
                                    placeholder="0"
                                    value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})}
                                    className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black text-slate-900 focus:border-indigo-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">交易备注 / 初衷</label>
                            <input 
                                placeholder="选填：为何执行此操作？（如：触及支撑位、利好刺激等）" 
                                value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}
                                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black text-slate-900 focus:border-indigo-500 outline-none transition-all"
                            />
                        </div>

                        <button 
                            type="submit"
                            className="w-full bg-slate-900 text-white py-4 rounded-2xl text-sm font-black shadow-xl hover:bg-indigo-600 transition-all active:scale-95"
                        >
                            确认并保存记录
                        </button>
                    </form>
                </div>
            )}

            <div className="divide-y divide-slate-50 overflow-x-auto custom-scrollbar">
                {logs.map((log) => {
                    const price = Number(log.price || 0);
                    const qty = Number(log.quantity || 0);
                    return (
                        <div key={log.id} className="px-6 py-5 flex items-center justify-between hover:bg-slate-50 transition-colors group min-w-[600px] md:min-w-0">
                            <div className="flex items-center gap-5">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${log.action === 'BUY' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                                    {log.action === 'BUY' ? <TrendingUp size={20} strokeWidth={2.5} /> : <TrendingDown size={20} strokeWidth={2.5} />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-slate-800 text-base">{log.symbol || '--'}</span>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-tight ${log.action === 'BUY' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                                            {log.action === 'BUY' ? 'Buy' : 'Sell'}
                                        </span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-bold mt-1 flex items-center gap-1.5 uppercase">
                                        <Clock size={12} /> {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <div className="text-sm font-black text-slate-900">$ {price.toLocaleString(undefined, { minimumFractionDigits: 2 })} × {qty}</div>
                                    <div className="text-[10px] text-slate-400 font-bold mt-1 flex items-center gap-1 justify-end italic tracking-tight">
                                        <Tag size={10} /> {log.reason || '无操作备注'}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => onReviewTrade(log)}
                                    title="AI 复盘"
                                    className="p-3 bg-white text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl shadow-sm border border-slate-100 transition-all active:scale-90"
                                >
                                    <BrainCircuit size={18} />
                                </button>
                            </div>
                        </div>
                    );
                })}
                {logs.length === 0 && (
                    <div className="px-6 py-20 text-center flex flex-col items-center justify-center space-y-4 opacity-30">
                        <History size={48} className="text-slate-300" />
                        <p className="text-sm font-black text-slate-400 italic">尚未产生任何交易记录</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default TradeLogger;