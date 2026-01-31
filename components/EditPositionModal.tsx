
import React, { useState } from 'react';
import { X, Save, ShieldCheck, Target, Check, Trash2, Edit3, Eye, Wallet } from 'lucide-react';
import { Position, PositionType } from '../types';

interface EditPositionModalProps {
  position: Position;
  onClose: () => void;
  onSave: (updated: Position) => void;
}

const EditPositionModal: React.FC<EditPositionModalProps> = ({ position, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    symbol: position.symbol,
    name: position.name,
    avgCost: position.avgCost.toString(),
    quantity: position.quantity.toString(),
    type: position.type,
    stopLoss: position.stopLoss?.toString() || '',
    takeProfit: position.takeProfit?.toString() || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol) return;

    onSave({
      ...position,
      symbol: formData.symbol.toUpperCase(),
      name: formData.name || formData.symbol,
      avgCost: parseFloat(formData.avgCost || '0'),
      quantity: parseFloat(formData.quantity || '0'),
      type: formData.type,
      stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : null,
      takeProfit: formData.takeProfit ? parseFloat(formData.takeProfit) : null,
      lastUpdated: Date.now()
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg bg-indigo-600 shadow-indigo-100`}>
              <Edit3 size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-tight">编辑资产详情</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{position.symbol}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">股票代码</label>
                    <input 
                        required
                        value={formData.symbol}
                        onChange={e => setFormData({...formData, symbol: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">标的名称</label>
                    <input 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">持仓均价</label>
                    <input 
                        required={formData.type !== PositionType.OBSERVATION}
                        type="number"
                        step="any"
                        value={formData.avgCost}
                        onChange={e => setFormData({...formData, avgCost: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">当前数量</label>
                    <input 
                        required={formData.type !== PositionType.OBSERVATION}
                        type="number"
                        value={formData.quantity}
                        onChange={e => setFormData({...formData, quantity: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">资产分类</label>
                <div className="grid grid-cols-2 gap-3">
                    <button 
                        type="button"
                        onClick={() => setFormData({...formData, type: PositionType.SATELLITE})}
                        className={`py-3 text-[10px] font-black rounded-xl border transition-all flex items-center justify-center gap-2 ${formData.type !== PositionType.OBSERVATION ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
                    >
                        <Wallet size={14} /> 正式持仓
                    </button>
                    <button 
                        type="button"
                        onClick={() => setFormData({...formData, type: PositionType.OBSERVATION})}
                        className={`py-3 text-[10px] font-black rounded-xl border transition-all flex items-center justify-center gap-2 ${formData.type === PositionType.OBSERVATION ? 'bg-slate-800 text-white border-slate-800 shadow-lg' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
                    >
                        <Eye size={14} /> 观察标的
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-rose-500 uppercase">止损价格</label>
                    <input 
                        type="number"
                        step="any"
                        placeholder="0.00"
                        value={formData.stopLoss}
                        onChange={e => setFormData({...formData, stopLoss: e.target.value})}
                        className="w-full px-4 py-3 bg-rose-50/30 border border-rose-100 rounded-xl text-sm font-bold text-rose-700 outline-none focus:ring-2 focus:ring-rose-200"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-emerald-500 uppercase">止盈价格</label>
                    <input 
                        type="number"
                        step="any"
                        placeholder="0.00"
                        value={formData.takeProfit}
                        onChange={e => setFormData({...formData, takeProfit: e.target.value})}
                        className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 rounded-xl text-sm font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                </div>
            </div>

            <div className="pt-4 flex gap-3">
                <button 
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all active:scale-95"
                >
                    取消
                </button>
                <button 
                    type="submit"
                    className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    <Save size={18} /> 保存更改
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default EditPositionModal;
