
import React from 'react';
import { UserConfiguration, AppState } from '../types';

interface SettingsSectionProps {
  state: AppState;
  onUpdate: (config: UserConfiguration) => void;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({ state, onUpdate }) => {
  const handleChange = (field: keyof UserConfiguration, value: any) => {
    onUpdate({ ...state.config, [field]: value });
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">Global Trading Settings</h2>
        <p className="text-slate-400">Configure your automated risk management and execution behavior.</p>
      </div>

      <div className="space-y-6">
        {/* Risk Management */}
        <section className="bg-slate-800 p-8 rounded-2xl border border-slate-700 space-y-6">
          <h3 className="text-lg font-bold border-b border-slate-700 pb-4">Risk Management</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Balance Usage (% per Trade)</label>
              <input 
                type="range" min="1" max="50" step="1"
                value={state.config.riskPercentage}
                onChange={(e) => handleChange('riskPercentage', parseInt(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>Conservative (1%)</span>
                <span className="font-bold text-blue-400">{state.config.riskPercentage}%</span>
                <span>Aggressive (50%)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Positions per Signal</label>
              <select 
                value={state.config.positionsPerTrade}
                onChange={(e) => handleChange('positionsPerTrade', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1, 2, 3, 5, 8, 10, 15, 20].map(n => (
                  <option key={n} value={n}>{n} Positions</option>
                ))}
              </select>
              <p className="text-xs text-slate-500 italic">Recommended: 5 for intelligent scaling.</p>
            </div>
          </div>
        </section>

        {/* Execution Rules */}
        <section className="bg-slate-800 p-8 rounded-2xl border border-slate-700 space-y-6">
          <h3 className="text-lg font-bold border-b border-slate-700 pb-4">Execution Rules</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Breakeven Activation (Pips)</label>
              <input 
                type="number"
                value={state.config.breakevenThresholdPips}
                onChange={(e) => handleChange('breakevenThresholdPips', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500">Pips into profit before SL moves to entry.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Max Concurrent Trades</label>
              <input 
                type="number"
                value={state.config.maxConcurrentTrades}
                onChange={(e) => handleChange('maxConcurrentTrades', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500">Limit account exposure to multiple signals.</p>
            </div>
          </div>
        </section>

        <section className="bg-slate-800 p-8 rounded-2xl border border-slate-700 space-y-6">
          <h3 className="text-lg font-bold border-b border-slate-700 pb-4">Profit-Taking Distribution</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-slate-500 uppercase font-bold">Close at TP1 (%)</label>
              <input 
                type="number"
                value={state.config.tp1Distribution}
                onChange={(e) => handleChange('tp1Distribution', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-slate-500 uppercase font-bold">Close at TP2 (%)</label>
              <input 
                type="number"
                value={state.config.tp2Distribution}
                onChange={(e) => handleChange('tp2Distribution', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-slate-500 uppercase font-bold">Close at TP3 (%)</label>
              <input 
                type="number"
                value={state.config.tp3Distribution}
                onChange={(e) => handleChange('tp3Distribution', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
          </div>
          <div className="p-3 bg-blue-900/20 text-blue-400 text-xs rounded border border-blue-800/50">
            Current sum: {state.config.tp1Distribution + state.config.tp2Distribution + state.config.tp3Distribution}% 
            (Must equal 100%)
          </div>
        </section>
      </div>
    </div>
  );
};
