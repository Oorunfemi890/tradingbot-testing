
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { DashboardOverview } from './components/DashboardOverview';
import { SignalParserSection } from './components/SignalParserSection';
import { SettingsSection } from './components/SettingsSection';
import { AppState, UserConfiguration, MasterTrade } from './types';
import { DEFAULT_CONFIG } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [state, setState] = useState<AppState>({
    balance: 10000,
    activeTrades: [],
    pastTrades: [],
    signals: [],
    config: DEFAULT_CONFIG
  });

  const handleTradeExecuted = (trade: MasterTrade) => {
    setState(prev => ({
      ...prev,
      activeTrades: [trade, ...prev.activeTrades]
    }));
    setActiveTab('dashboard');
  };

  const handleConfigUpdate = (config: UserConfiguration) => {
    setState(prev => ({ ...prev, config }));
  };

  // Simulation loop for price movement and trade management
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        if (prev.activeTrades.length === 0) return prev;

        // Randomly simulate trade closure for demo purposes
        const newActive = [...prev.activeTrades];
        const newPast = [...prev.pastTrades];
        let newBalance = prev.balance;

        // 5% chance to "finish" a trade in the demo
        if (Math.random() > 0.95 && newActive.length > 0) {
          const finished = newActive.pop()!;
          const win = Math.random() > 0.4;
          const pnl = win ? finished.totalRisk * 2.5 : -finished.totalRisk;
          
          finished.pnl = pnl;
          finished.closedAt = Date.now();
          newPast.unshift(finished);
          newBalance += pnl;
          
          return {
            ...prev,
            activeTrades: newActive,
            pastTrades: newPast,
            balance: newBalance
          };
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview state={state} />;
      case 'signals':
        return <SignalParserSection state={state} onTradeExecuted={handleTradeExecuted} />;
      case 'history':
        return (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="p-6 border-b border-slate-700">
              <h2 className="text-lg font-bold">Historical Performance</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 text-left">Symbol</th>
                    <th className="px-6 py-4 text-left">P&L</th>
                    <th className="px-6 py-4 text-left">Outcome</th>
                    <th className="px-6 py-4 text-left">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {state.pastTrades.length === 0 ? (
                    <tr><td colSpan={4} className="p-12 text-center text-slate-500">No trading history yet.</td></tr>
                  ) : (
                    state.pastTrades.map(t => (
                      <tr key={t.id} className="hover:bg-slate-700/20">
                        <td className="px-6 py-4 font-bold">{t.symbol}</td>
                        <td className={`px-6 py-4 font-bold ${(t.pnl || 0) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {t.pnl! > 0 ? '+' : ''}${t.pnl?.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${t.pnl! > 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                            {t.pnl! > 0 ? 'PROFIT' : 'LOSS'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-sm">
                          {Math.floor((t.closedAt! - t.openedAt) / 60000)} mins
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'settings':
        return <SettingsSection state={state} onUpdate={handleConfigUpdate} />;
      default:
        return <DashboardOverview state={state} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
