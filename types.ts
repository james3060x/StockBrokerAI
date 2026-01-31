
export enum PositionType {
  CORE = '核心仓',
  SATELLITE = '卫星仓',
  OBSERVATION = '观察仓'
}

export interface Position {
  id: string;
  symbol: string;
  name: string;
  type: PositionType;
  avgCost: number;
  quantity: number;
  currentPrice: number;
  dailyChange?: number;
  dailyChangePercent?: number;
  stopLoss: number | null;
  takeProfit: number | null;
  lastUpdated: number;
  strategyReport?: string; // Saved AI Roadmap report
}

export interface TradeLog {
  id: string;
  symbol: string;
  action: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  timestamp: number;
  reason: string;
}

export interface CapitalLog {
  id: string;
  type: 'IN' | 'OUT';
  amount: number;
  timestamp: number;
  note?: string;
}

export interface UserCapital {
  totalCapital: number; // Overall net value
  availableCash: number;
  marginAvailable: number;
  marginUsed: number;
}

export interface ObservationStrategy {
  allocation: {
    symbol: string;
    amount: number;
    percentage: number;
    shares: number;
    reason: string;
  }[];
  generalStrategy: string;
}
