
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LayoutGrid, PieChart, History, PlusCircle, BrainCircuit, RefreshCw, Database, Plus, Eye, Wallet } from 'lucide-react';
import { Position, TradeLog, CapitalLog, PositionType, UserCapital } from './types';
import { fetchLatestPrices, analyzeTradeBehavior, analyzeSinglePosition, reviewSingleTrade, analyzeCapitalAllocation } from './services/geminiService';
import { supabase, isSupabaseEnabled, updateSupabaseConfig } from './services/supabase';
import Dashboard from './components/Dashboard';
import PositionList from './components/PositionList';
import AddPositionModal from './components/AddPositionModal';
import EditPositionModal from './components/EditPositionModal';
import TradeLogger from './components/TradeLogger';
import AIInsights from './components/AIInsights';
import SupabaseConfigModal from './components/SupabaseConfigModal';
import AdviceModal from './components/AdviceModal';
import ObservationPortfolio from './components/ObservationPortfolio';

const DEFAULT_POSITIONS: Position[] = [
  { id: 'mock-1', symbol: '00700', name: '腾讯控股', type: PositionType.CORE, avgCost: 385.50, quantity: 150, currentPrice: 412.40, dailyChange: 4.2, dailyChangePercent: 1.03, stopLoss: 350, takeProfit: 450, lastUpdated: Date.now() },
  { id: 'mock-2', symbol: 'TSLA', name: '特斯拉', type: PositionType.SATELLITE, avgCost: 210.00, quantity: 20, currentPrice: 198.50, dailyChange: -2.3, dailyChangePercent: -1.15, stopLoss: 180, takeProfit: 280, lastUpdated: Date.now() },
  { id: 'mock-obs-1', symbol: 'NVDA', name: '英伟达', type: PositionType.OBSERVATION, avgCost: 0, quantity: 0, currentPrice: 135.20, dailyChange: 2.1, dailyChangePercent: 1.5, stopLoss: null, takeProfit: null, lastUpdated: Date.now() }
];

const DEFAULT_LOGS: TradeLog[] = [
  { id: 'log-1', symbol: '00700', action: 'BUY', quantity: 150, price: 385.50, timestamp: Date.now() - 86400000 * 5, reason: '核心仓位建立' }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'positions' | 'history' | 'ai' | 'observation'>('dashboard');
  const [positions, setPositions] = useState<Position[]>(DEFAULT_POSITIONS);
  const [logs, setLogs] = useState<TradeLog[]>(DEFAULT_LOGS);
  const [capitalLogs, setCapitalLogs] = useState<CapitalLog[]>([]);
  const [capital, setCapital] = useState<UserCapital>({ 
    totalCapital: 200000, 
    availableCash: 85000,
    marginAvailable: 100000,
    marginUsed: 0
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isUpdatingPrices, setIsUpdatingPrices] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');

  const [adviceModal, setAdviceModal] = useState<{ open: boolean; title: string; content: string; loading: boolean }>({
    open: false, title: '', content: '', loading: false
  });

  const investedValue = useMemo(() => {
    return positions
      .filter(p => p.type !== PositionType.OBSERVATION)
      .reduce((sum, p) => sum + (p.currentPrice * p.quantity), 0);
  }, [positions]);

  const totalNetAssets = useMemo(() => 
    investedValue + capital.availableCash - capital.marginUsed, 
  [investedValue, capital.availableCash, capital.marginUsed]);

  const updateAllPrices = useCallback(async (targetPositions?: Position[]) => {
    const list = targetPositions || positions;
    if (list.length === 0) return;
    setIsUpdatingPrices(true);
    try {
      const symbols = list.map(p => p.symbol);
      const priceData = await fetchLatestPrices(symbols);
      setPositions(prev => prev.map(p => {
        const info = priceData[p.symbol.toUpperCase()];
        if (info && info.price > 0) {
          return { ...p, currentPrice: info.price, dailyChange: info.change, dailyChangePercent: info.changePercent, lastUpdated: Date.now() };
        }
        return p;
      }));
    } catch (err) { console.error(err); } finally { setIsUpdatingPrices(false); }
  }, [positions]);

  useEffect(() => {
    const savedCap = localStorage.getItem('sb_capital');
    if (savedCap) setCapital(JSON.parse(savedCap));
    const savedCapLogs = localStorage.getItem('sb_capital_logs');
    if (savedCapLogs) setCapitalLogs(JSON.parse(savedCapLogs));
    updateAllPrices(positions);
  }, []);

  useEffect(() => {
    localStorage.setItem('sb_positions', JSON.stringify(positions));
    localStorage.setItem('sb_logs', JSON.stringify(logs));
    localStorage.setItem('sb_capital', JSON.stringify(capital));
    localStorage.setItem('sb_capital_logs', JSON.stringify(capitalLogs));
  }, [positions, logs, capital, capitalLogs]);

  const addPosition = (p: Position) => {
    setPositions(prev => [...prev, p]);
    if (p.type !== PositionType.OBSERVATION) {
      setLogs(prev => [{ id: crypto.randomUUID(), symbol: p.symbol, action: 'BUY', quantity: p.quantity, price: p.avgCost, timestamp: Date.now(), reason: '建仓' }, ...prev]);
    }
    setTimeout(() => updateAllPrices(), 1000);
  };

  const handleSaveStrategy = (ids: string[], report: string) => {
    setPositions(prev => prev.map(p => 
      ids.includes(p.id) ? { ...p, strategyReport: report } : p
    ));
  };

  const handleAnalyzeCapital = async () => {
    setAdviceModal({ open: true, title: '资产配置健康度分析', content: '', loading: true });
    const result = await analyzeCapitalAllocation(capital, investedValue);
    setAdviceModal(prev => ({ ...prev, content: result || '分析失败', loading: false }));
  };

  const NavItem = ({ id, icon: Icon, label }: { id: any, icon: any, label: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 px-3 py-2 md:px-4 md:py-3 rounded-xl transition-all ${
        activeTab === id ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-400 md:text-slate-500 hover:bg-slate-50'
      }`}
    >
      <Icon size={20} />
      <span className="text-[10px] md:text-sm">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 pb-20 md:pb-0">
      <nav className="hidden md:flex w-64 bg-white border-r p-4 fixed h-full z-10 flex-col">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><BrainCircuit size={24} /></div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">股票经纪人</h1>
        </div>
        <div className="space-y-1 flex-1">
          <NavItem id="dashboard" icon={LayoutGrid} label="控制面板" />
          <NavItem id="positions" icon={PieChart} label="我的持仓" />
          <NavItem id="observation" icon={Eye} label="观察仓位" />
          <NavItem id="history" icon={History} label="交易记录" />
          <NavItem id="ai" icon={BrainCircuit} label="AI 投顾" />
        </div>
        <div className="mt-auto space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-400 font-bold">可用现金</span>
                <button onClick={handleAnalyzeCapital} className="text-[10px] text-indigo-600 hover:underline">健康度</button>
              </div>
              <div className="text-sm font-black">$ {capital.availableCash.toLocaleString()}</div>
            </div>
            <button onClick={() => setIsAddModalOpen(true)} className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-medium shadow-md hover:bg-indigo-700 transition-colors">
                <PlusCircle size={20} /> 录入持仓
            </button>
        </div>
      </nav>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t px-2 py-2 flex justify-around items-center z-40">
        <NavItem id="dashboard" icon={LayoutGrid} label="首页" />
        <NavItem id="positions" icon={PieChart} label="持仓" />
        <NavItem id="observation" icon={Eye} label="观察" />
        <NavItem id="history" icon={History} label="动态" />
        <NavItem id="ai" icon={BrainCircuit} label="AI" />
      </nav>

      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <header className="hidden md:flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {activeTab === 'dashboard' ? '控制面板' : 
               activeTab === 'observation' ? '观察仓规划' : 
               activeTab === 'positions' ? '我的持仓' :
               activeTab === 'history' ? '交易动态' : 'AI 投顾'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              实时监控资产动态与 AI 决策支持
            </p>
          </div>
          <button onClick={() => updateAllPrices()} disabled={isUpdatingPrices} className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-sm font-medium text-slate-600 shadow-sm">
            <RefreshCw size={16} className={isUpdatingPrices ? 'animate-spin' : ''} /> 刷新
          </button>
        </header>

        <div className="max-w-6xl mx-auto space-y-6">
            {activeTab === 'dashboard' && (
              <Dashboard 
                positions={positions} 
                logs={logs} 
                capital={capital} 
                capitalLogs={capitalLogs}
                totalNetAssets={totalNetAssets} 
                setCapital={setCapital} 
                setCapitalLogs={setCapitalLogs}
                onSwitchTab={setActiveTab} 
                onAnalyzeCapital={handleAnalyzeCapital} 
              />
            )}
            {activeTab === 'positions' && (
              <PositionList 
                positions={positions.filter(p => p.type !== PositionType.OBSERVATION)} 
                totalNetAssets={totalNetAssets}
                onRemove={id => setPositions(prev => prev.filter(x => x.id !== id))} 
                onEdit={setEditingPosition} 
                onAnalyzePosition={async p => {
                  setAdviceModal({ open: true, title: `诊股: ${p.name}`, content: '', loading: true });
                  const res = await analyzeSinglePosition(p);
                  setAdviceModal(prev => ({ ...prev, content: res || '', loading: false }));
                }} 
              />
            )}
            {activeTab === 'observation' && (
              <ObservationPortfolio 
                positions={positions.filter(p => p.type === PositionType.OBSERVATION)} 
                onRemove={id => setPositions(prev => prev.filter(x => x.id !== id))}
                onConvert={(p, cost, qty) => {
                  setPositions(prev => prev.map(x => x.id === p.id ? { ...x, type: PositionType.SATELLITE, avgCost: cost, quantity: qty } : x));
                  setLogs(prev => [{ id: crypto.randomUUID(), symbol: p.symbol, action: 'BUY', quantity: qty, price: cost, timestamp: Date.now(), reason: '观察仓转持仓' }, ...prev]);
                }}
                onSaveStrategy={handleSaveStrategy}
              />
            )}
            {activeTab === 'history' && <TradeLogger logs={logs} positions={positions} onAddLog={l => setLogs(prev => [l, ...prev])} onReviewTrade={async l => {
                setAdviceModal({ open: true, title: `复盘: ${l.symbol}`, content: '', loading: true });
                const res = await reviewSingleTrade(l);
                setAdviceModal(prev => ({ ...prev, content: res || '', loading: false }));
            }} />}
            {activeTab === 'ai' && <AIInsights analysis={aiAnalysis} onAnalyze={async () => {
              setAiAnalysis('思考中...');
              const res = await analyzeTradeBehavior(logs, positions);
              setAiAnalysis(res || '');
            }} logsCount={logs.length} positionsCount={positions.length} />}
        </div>
      </main>

      {isAddModalOpen && <AddPositionModal onClose={() => setIsAddModalOpen(false)} onAdd={addPosition} />}
      {editingPosition && <EditPositionModal position={editingPosition} onClose={() => setEditingPosition(null)} onSave={u => setPositions(prev => prev.map(x => x.id === u.id ? u : x))} />}
      {isConfigModalOpen && <SupabaseConfigModal onClose={() => setIsConfigModalOpen(false)} onSave={(u, k) => { updateSupabaseConfig(u, k); setIsConfigModalOpen(false); }} />}
      {adviceModal.open && <AdviceModal title={adviceModal.title} content={adviceModal.content} loading={adviceModal.loading} onClose={() => setAdviceModal({ ...adviceModal, open: false })} />}
    </div>
  );
};

export default App;
