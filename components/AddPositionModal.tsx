
import React, { useState, useRef } from 'react';
import { X, Upload, Check, Trash2, Loader2, Sparkles, AlertCircle, Edit3, Plus, Camera, Eye, Wallet } from 'lucide-react';
import { Position, PositionType } from '../types';
import { extractPositionsFromImage } from '../services/geminiService';

interface AddPositionModalProps {
  onClose: () => void;
  onAdd: (p: Position) => void;
}

const AddPositionModal: React.FC<AddPositionModalProps> = ({ onClose, onAdd }) => {
  const [method, setMethod] = useState<'manual' | 'ocr'>('manual');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingPositions, setPendingPositions] = useState<Partial<Position>[]>([]);

  const [formData, setFormData] = useState({
    symbol: '',
    name: '',
    avgCost: '',
    quantity: '',
    type: PositionType.SATELLITE, // Will be CORE if weight > 30%
    stopLoss: '',
    takeProfit: ''
  });

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol) return;
    
    const isObs = formData.type === PositionType.OBSERVATION;
    const avg = isObs ? 0 : parseFloat(formData.avgCost || '0');
    const qty = isObs ? 0 : parseFloat(formData.quantity || '0');

    onAdd({
      id: crypto.randomUUID(),
      symbol: formData.symbol.toUpperCase(),
      name: formData.name || formData.symbol,
      avgCost: avg,
      quantity: qty,
      currentPrice: avg || 0,
      type: formData.type,
      stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : null,
      takeProfit: formData.takeProfit ? parseFloat(formData.takeProfit) : null,
      lastUpdated: Date.now()
    });
    onClose();
  };

  const handleBatchSubmit = () => {
    pendingPositions.forEach(p => {
      if (p.symbol) {
        onAdd({
          id: crypto.randomUUID(),
          symbol: p.symbol.toUpperCase(),
          name: p.name || p.symbol,
          avgCost: Number(p.avgCost || 0),
          quantity: Number(p.quantity || 0),
          currentPrice: Number(p.avgCost || 0),
          type: PositionType.SATELLITE,
          stopLoss: null,
          takeProfit: null,
          lastUpdated: Date.now()
        });
      }
    });
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const results = await extractPositionsFromImage(base64);
        if (results && results.length > 0) setPendingPositions(results);
        else setError("AI 未能识别到持仓数据。");
      };
      reader.readAsDataURL(file);
    } catch (err) { setError("识别服务异常。"); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center px-6 py-4 border-b bg-white shrink-0">
          <div>
            <h3 className="text-lg font-bold text-slate-800">录入资产/标的</h3>
            <p className="text-[10px] text-slate-400 font-medium">支持录入实盘持仓或观察仓位</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
        </div>

        {pendingPositions.length === 0 && (
          <div className="flex border-b shrink-0">
              <button onClick={() => setMethod('manual')} className={`flex-1 py-3 text-sm font-bold transition-colors ${method === 'manual' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-400 hover:text-slate-600'}`}>手动填表</button>
              <button onClick={() => setMethod('ocr')} className={`flex-1 py-3 text-sm font-bold transition-colors ${method === 'ocr' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-400 hover:text-slate-600'}`}>AI 识别截图</button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
            {pendingPositions.length > 0 ? (
                <div className="space-y-6">
                    <div className="space-y-3">
                      {pendingPositions.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 border rounded-xl p-4">
                          <div className="grid grid-cols-4 gap-4">
                            <div className="space-y-1"><label className="text-[9px] font-black text-slate-400">代码</label><input value={item.symbol || ''} className="w-full bg-transparent border-none text-sm font-bold p-0 focus:ring-0 text-indigo-600" readOnly /></div>
                            <div className="space-y-1"><label className="text-[9px] font-black text-slate-400">名称</label><input value={item.name || ''} className="w-full bg-transparent border-none text-sm font-bold p-0 focus:ring-0" readOnly /></div>
                            <div className="space-y-1"><label className="text-[9px] font-black text-slate-400">均价</label><input value={item.avgCost || ''} className="w-full bg-transparent border-none text-sm font-bold p-0 focus:ring-0" readOnly /></div>
                            <div className="space-y-1"><label className="text-[9px] font-black text-slate-400">数量</label><input value={item.quantity || ''} className="w-full bg-transparent border-none text-sm font-bold p-0 focus:ring-0" readOnly /></div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={handleBatchSubmit} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl">确认导入</button>
                </div>
            ) : method === 'ocr' ? (
                <div className="text-center space-y-4 py-12">
                    <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6"><Upload size={40} /></div>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                    <button onClick={() => fileInputRef.current?.click()} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black flex items-center gap-3 mx-auto">
                        <Camera size={20} /> 立即上传
                    </button>
                    {error && <p className="text-rose-500 text-xs font-bold">{error}</p>}
                </div>
            ) : (
                <form onSubmit={handleManualSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase">标的代码</label><input required value={formData.symbol} onChange={e => setFormData({...formData, symbol: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold outline-none" placeholder="00700" /></div>
                        <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase">标的名称</label><input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold outline-none" placeholder="腾讯控股" /></div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">持仓类型</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button type="button" onClick={() => setFormData({...formData, type: PositionType.SATELLITE})} className={`py-3 text-[10px] font-black rounded-xl border transition-all ${formData.type !== PositionType.OBSERVATION ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-slate-50 text-slate-500'}`}>
                              <span className="flex items-center justify-center gap-1"><Wallet size={12} /> 正式持仓</span>
                            </button>
                            <button type="button" onClick={() => setFormData({...formData, type: PositionType.OBSERVATION})} className={`py-3 text-[10px] font-black rounded-xl border transition-all ${formData.type === PositionType.OBSERVATION ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-slate-50 text-slate-500'}`}>
                                <span className="flex items-center justify-center gap-1"><Eye size={12} /> 观察标的</span>
                            </button>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-2 px-1">
                          系统提示：若单笔持仓市值超过总净资产的30%，将自动被定义为【核心仓】。
                        </p>
                    </div>

                    {formData.type !== PositionType.OBSERVATION && (
                      <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase">持仓均价</label><input required type="number" step="any" value={formData.avgCost} onChange={e => setFormData({...formData, avgCost: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold" /></div>
                          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase">持仓数量</label><input required type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold" /></div>
                      </div>
                    )}

                    <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl mt-4">确认录入</button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};

export default AddPositionModal;
