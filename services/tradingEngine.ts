
import { Direction, MasterTrade, Position, TradingSignal, UserConfiguration, TradeStatus } from "../types";

export const calculateLotSize = (
  balance: number,
  riskPercent: number,
  entryPrice: number,
  stopLoss: number,
  symbol: string,
  numPositions: number
): number => {
  const totalRiskAmount = balance * (riskPercent / 100);
  const riskPerPosition = totalRiskAmount / numPositions;
  
  // Basic pip calculation simulation
  // Standard forex: 1 lot = 100,000 units. 1 pip move = $10 on 1 lot usually.
  const isGold = symbol.includes("XAU") || symbol.includes("GOLD");
  const pipScale = isGold ? 0.01 : 0.0001;
  const pipsAtRisk = Math.abs(entryPrice - stopLoss) / pipScale;
  
  if (pipsAtRisk === 0) return 0.01;

  // Formula: Risk Amount / (Pips at risk * Pip Value)
  // Simplified for demo:
  const rawLot = riskPerPosition / (pipsAtRisk * 10);
  return Math.max(0.01, Math.round(rawLot * 100) / 100);
};

export const generatePositions = (
  signal: TradingSignal,
  config: UserConfiguration,
  balance: number
): Position[] => {
  const positions: Position[] = [];
  const { positionsPerTrade, riskPercentage } = config;
  
  const entryRange = Math.abs(signal.entryMax - signal.entryMin);
  const step = entryRange / Math.max(1, (positionsPerTrade - 2));

  for (let i = 0; i < positionsPerTrade; i++) {
    let entryPrice = signal.entryMax; // Default to max for fast entry
    
    if (i >= 2) {
      // Scale positions 3 onwards
      const factor = i - 1;
      entryPrice = signal.direction === Direction.BUY 
        ? signal.entryMax - (step * factor)
        : signal.entryMin + (step * factor);
    }

    const lotSize = calculateLotSize(
      balance,
      riskPercentage,
      entryPrice,
      signal.stopLoss,
      signal.symbol,
      positionsPerTrade
    );

    // Distribute TP levels
    let targetPrice = signal.takeProfits[0];
    const tp1Limit = Math.floor(positionsPerTrade * (config.tp1Distribution / 100));
    const tp2Limit = tp1Limit + Math.floor(positionsPerTrade * (config.tp2Distribution / 100));

    if (i >= tp1Limit && i < tp2Limit) targetPrice = signal.takeProfits[1] || signal.takeProfits[0];
    else if (i >= tp2Limit) targetPrice = signal.takeProfits[2] || signal.takeProfits[1] || signal.takeProfits[0];

    positions.push({
      id: Math.random().toString(36).substr(2, 9),
      ticket: `MT-${Math.floor(Math.random() * 1000000)}`,
      entryPrice,
      lotSize,
      currentStopLoss: signal.stopLoss,
      currentTarget: targetPrice,
      status: i < 2 ? 'OPEN' : 'PENDING' // First two are "market" entry simulation
    });
  }

  return positions;
};

export const executeSignal = (
  signal: TradingSignal,
  config: UserConfiguration,
  balance: number
): MasterTrade => {
  const positions = generatePositions(signal, config, balance);
  const totalRisk = balance * (config.riskPercentage / 100);

  return {
    id: Math.random().toString(36).substr(2, 9),
    signalId: signal.id,
    symbol: signal.symbol,
    direction: signal.direction,
    totalRisk,
    status: TradeStatus.OPEN,
    positions,
    openedAt: Date.now()
  };
};
