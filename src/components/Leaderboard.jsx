import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { fetchLeaderboard } from '../lib/supabase';

export default function Leaderboard() {
  const { actions } = useGame();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLeaderboard({ limit: 50 })
      .then(data => setEntries(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="fixed inset-0 bg-navy-950 flex flex-col items-center animate-fade-in">
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      <div className="relative z-10 w-full max-w-2xl px-6 py-8 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-mono text-2xl font-black text-amber-500 tracking-wider">
            LEADERBOARD
          </h1>
          <button
            onClick={() => actions.setPhase('menu')}
            className="px-4 py-2 border border-navy-600 text-navy-300 font-mono text-xs tracking-wider hover:border-amber-500/50 hover:text-amber-500 transition-colors cursor-pointer"
          >
            BACK
          </button>
        </div>

        <div className="border border-navy-700 bg-navy-900 flex-1 flex flex-col min-h-0">
          {/* Header */}
          <div className="grid grid-cols-[40px_1fr_120px_80px_80px_80px] gap-2 px-4 py-2 bg-navy-800 border-b border-navy-700 text-[9px] font-mono font-bold text-navy-500 tracking-wider">
            <span>#</span>
            <span>NAME</span>
            <span className="text-right">NET WORTH</span>
            <span className="text-right">DAYS</span>
            <span className="text-right">BARRELS</span>
            <span className="text-right">CONTRACTS</span>
          </div>

          {/* Entries */}
          <div className="flex-1 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-12">
                <span className="text-navy-500 font-mono text-xs animate-pulse">Loading rankings...</span>
              </div>
            )}

            {error && (
              <div className="flex items-center justify-center py-12">
                <span className="text-red-500 font-mono text-xs">{error}</span>
              </div>
            )}

            {!loading && !error && entries.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <span className="text-navy-500 font-mono text-xs">No entries yet. Be the first!</span>
              </div>
            )}

            {entries.map((entry, i) => (
              <div
                key={entry.id}
                className={`grid grid-cols-[40px_1fr_120px_80px_80px_80px] gap-2 px-4 py-2 border-b border-navy-800 text-[11px] font-mono ${
                  i < 3 ? 'bg-amber-500/5' : ''
                }`}
              >
                <span className={`tabular-nums ${
                  i === 0 ? 'text-amber-400 font-bold' :
                  i === 1 ? 'text-gray-300' :
                  i === 2 ? 'text-amber-700' :
                  'text-navy-500'
                }`}>
                  {i + 1}
                </span>
                <span className="text-white truncate">{entry.name}</span>
                <span className="text-right text-amber-500 tabular-nums font-bold">
                  ${(entry.peak_net_worth || 0).toLocaleString()}
                </span>
                <span className="text-right text-navy-300 tabular-nums">
                  {entry.days_survived || 0}
                </span>
                <span className="text-right text-navy-300 tabular-nums">
                  {(entry.barrels_sold || 0).toLocaleString()}
                </span>
                <span className="text-right text-navy-300 tabular-nums">
                  {entry.contracts_completed || 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
