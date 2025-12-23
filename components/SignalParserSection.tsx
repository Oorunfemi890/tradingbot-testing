
import React, { useState } from 'react';
import { parseSignalWithAI } from '../services/geminiService';
import { TradingSignal, AppState, Direction } from '../types';
import { executeSignal } from '../services/tradingEngine';

interface SignalParserSectionProps {
  onTradeExecuted: (trade: any) => void;
  state: AppState;
}

export const SignalParserSection: React.FC<SignalParserSectionProps> = ({ onTradeExecuted, state }) => {
  const [inputText, setInputText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<Partial<TradingSignal> | null>(null);
  const [error, setError] = useState('');

  const handleParse = async () => {
    if (!inputText.trim()) return;
    setIsParsing(true);
    setError('');
    setParsedData(null);
    try {
      const result = await parseSignalWithAI(inputText);
      setParsedData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error during parsing');
    } finally {
      setIsParsing(false);
    }
  };

  const handleExecute = () => {
    if (!parsedData) return;
    const masterTrade = executeSignal(parsedData as TradingSignal, state.config, state.balance);
    onTradeExecuted(masterTrade);
    setParsedData(null);
    setInputText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Area */}
      <div className="space-y-4">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-lg font-bold mb-4">Telegram Signal Input</h3>
          <p className="text-sm text-slate-400 mb-4">
            Paste a signal message from any Telegram channel. The AI will extract the trading parameters automatically.
          </p>
          <textarea
            className="w-full h-48 bg-slate-900 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mono text-sm"
            placeholder="Paste signal text here... (e.g., BUY GOLD @ 2015.00 - 2012.00, SL: 2005.00, TP: 2030, 2045, 2060)"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            onClick={handleParse}
            disabled={isParsing || !inputText.trim()}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-900/20"
          >
            {isParsing ? 'Processing with Gemini...' : 'Analyze Signal'}
          </button>
          {error && (
            <div className="mt-4 p-4 bg-red-900/30 text-red-400 rounded-lg text-sm border border-red-800">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Analysis Preview */}
      <div className="space-y-4">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 min-h-[300px] flex flex-col">
          <h3 className="text-lg font-bold mb-4">Execution Logic Preview</h3>
          
          {!parsedData ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 italic">
              <div className="mb-4 text-slate-700">
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p>Wait for parsing analysis...</p>
            </div>
          ) : (
            <div className="space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <span className="text-xs text-slate-500 block uppercase mb-1">Symbol</span>
                  <span className="font-bold text-xl text-blue-400">{parsedData.symbol}</span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <span className="text-xs text-slate-500 block uppercase mb-1">Direction</span>
                  <span className={`font-bold text-xl ${parsedData.direction === Direction.BUY ? 'text-green-400' : 'text-red-400'}`}>
                    {parsedData.direction}
                  </span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <span className="text-xs text-slate-500 block uppercase mb-1">Entry Range</span>
                  <span className="font-bold text-sm text-slate-200">{parsedData.entryMin} - {parsedData.entryMax}</span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <span className="text-xs text-slate-500 block uppercase mb-1">Stop Loss</span>
                  <span className="font-bold text-sm text-red-500">{parsedData.stopLoss}</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-500 block uppercase mb-2">Targets Distribution</span>
                <div className="space-y-2">
                  {parsedData.takeProfits?.map((tp, i) => (
                    <div key={i} className="flex items-center justify-between text-sm bg-slate-900/30 p-2 rounded border border-slate-700/50">
                      <span className="text-slate-400">Take Profit {i+1}</span>
                      <span className="font-bold text-green-400">{tp}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-slate-700">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-slate-400 font-medium">Auto-Scale Strategy</span>
                  <span className="text-sm text-blue-400 font-bold">{state.config.positionsPerTrade} Individual Positions</span>
                </div>
                <button
                  onClick={handleExecute}
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-green-900/20"
                >
                  Deploy Trades Now
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
