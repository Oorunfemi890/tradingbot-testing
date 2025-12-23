
export enum Direction {
  BUY = 'BUY',
  SELL = 'SELL'
}

export enum TradeStatus {
  PENDING = 'PENDING',
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  EXPIRED = 'EXPIRED'
}

export interface TakeProfitTarget {
  level: number;
  price: number;
  positionsToClose: number;
}

export interface TradingSignal {
  id: string;
  sourceChannel: string;
  symbol: string;
  direction: Direction;
  entryMin: number;
  entryMax: number;
  stopLoss: number;
  takeProfits: number[];
  timestamp: number;
  rawText: string;
}

export interface UserConfiguration {
  riskPercentage: number;
  positionsPerTrade: number;
  breakevenThresholdPips: number;
  tp1Distribution: number; // Percentage of positions to close at TP1
  tp2Distribution: number;
  tp3Distribution: number;
  allowedSymbols: string[];
  maxConcurrentTrades: number;
  tradingHoursStart: string; // "HH:mm"
  tradingHoursEnd: string;
}

export interface Position {
  id: string;
  ticket: string;
  entryPrice: number;
  lotSize: number;
  currentStopLoss: number;
  currentTarget: number;
  status: 'PENDING' | 'OPEN' | 'CLOSED';
}

export interface MasterTrade {
  id: string;
  signalId: string;
  symbol: string;
  direction: Direction;
  totalRisk: number;
  status: TradeStatus;
  positions: Position[];
  openedAt: number;
  closedAt?: number;
  pnl?: number;
}

export interface AppState {
  balance: number;
  activeTrades: MasterTrade[];
  pastTrades: MasterTrade[];
  signals: TradingSignal[];
  config: UserConfiguration;
}
