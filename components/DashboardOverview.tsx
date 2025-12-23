
import React from 'react';
import { AppState, TradeStatus, Direction } from '../types';

export const DashboardOverview: React.FC<{ state: AppState }> = ({ state }) => {
  const activeCount = state.activeTrades.length;
  const winRate = state.pastTrades.length > 0 
    ? (state.pastTrades.filter(t => (t.pnl || 0) > 0).length / state.pastTrades.length) * 100 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Account Balance', value: `$${state.balance.toLocaleString()}`, color: 'text-white' },
          { label: 'Active Trades', value: activeCount, color: 'text-blue-400' },
          { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, color: 'text-green-400' },
          { label: 'Risk Model', value: `${state.config.riskPercentage}% Per Trade`, color: 'text-amber-400' }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 hover:border-slate-600 transition-colors">
            <p className="text-sm text-slate-400 font-medium mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Active Trades */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-lg font-bold">Active Executions</h2>
          <span className="px-2 py-1 bg-blue-900/30 text-blue-400 text-xs font-bold rounded uppercase tracking-wider">Live Monitoring</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4 text-left">Symbol</th>
                <th className="px-6 py-4 text-left">Direction</th>
                <th className="px-6 py-4 text-left">Positions</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-left">Risk</th>
                <th className="px-6 py-4 text-left">Opened</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {state.activeTrades.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">
                    No active trades currently.
                  </td>
                </tr>
              ) : (
                state.activeTrades.map((trade) => (
                  <tr key={trade.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-200">{trade.symbol}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        trade.direction === Direction.BUY ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                      }`}>
                        {trade.direction}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {trade.positions.filter(p => p.status === 'OPEN').length}/{trade.positions.length} Filled
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        <span className="text-sm text-blue-400">{trade.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">${trade.totalRisk.toFixed(2)}</td>
                    <td className="px-6 py-4 text-slate-400 text-sm">
                      {new Date(trade.openedAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
