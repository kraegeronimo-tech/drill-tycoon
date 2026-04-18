import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { formatCashFull, formatDay } from '../utils/formatters';
import { generateTycoonName, submitScore } from '../lib/supabase';

export default function GameOver() {
  const { state, actions } = useGame();
  const [name, setName] = useState(() => generateTycoonName());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const regionsOwned = Object.values(state.regions).filter(r => r.owned).length;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await submitScore({
        name,
        peakNetWorth: state.stats.peakNetWorth,
        daysSurvived: state.stats.daysPlayed,
        totalRevenue: state.stats.totalRevenue,
        totalExpenses: state.stats.totalExpenses,
        barrelsProduced: state.stats.totalBarrelsProduced,
        barrelsSold: state.stats.totalBarrelsSold,
        contractsCompleted: state.stats.contractsCompleted || 0,
        regionsOwned,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-navy-950 flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      <div className="relative z-10 w-full max-w-md px-6">
        <h1 className="font-mono text-3xl font-black text-red-500 tracking-wider text-center mb-2">
          BANKRUPTCY
        </h1>
        <p className="text-center text-navy-400 text-xs font-mono mb-8">
          Your oil empire has collapsed.
        </p>

        <div className="border border-navy-700 bg-navy-900">
          <div className="px-4 py-2 bg-navy-800 border-b border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider">
            FINAL REPORT
          </div>
          <div className="p-4 flex flex-col gap-1">
            {[
              ['Days Survived', formatDay(state.stats.daysPlayed)],
              ['Peak Net Worth', formatCashFull(state.stats.peakNetWorth)],
              ['Total Revenue', formatCashFull(state.stats.totalRevenue)],
              ['Total Expenses', formatCashFull(state.stats.totalExpenses)],
              ['Barrels Produced', Math.floor(state.stats.totalBarrelsProduced).toLocaleString()],
              ['Barrels Sold', Math.floor(state.stats.totalBarrelsSold).toLocaleString()],
              ['Contracts Completed', String(state.stats.contractsCompleted || 0)],
              ['Regions Owned', String(regionsOwned)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-navy-400">{label}</span>
                <span className="text-white tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard submission */}
        {!submitted ? (
          <div className="border border-navy-700 bg-navy-900 mt-3">
            <div className="px-4 py-2 bg-navy-800 border-b border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider">
              SUBMIT TO LEADERBOARD
            </div>
            <div className="p-4 flex flex-col gap-3">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                className="w-full bg-navy-800 border border-navy-600 px-3 py-2 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
                placeholder="Enter name..."
              />
              {error && (
                <p className="text-red-500 text-[10px] font-mono">{error}</p>
              )}
              <button
                onClick={handleSubmit}
                disabled={submitting || !name.trim()}
                className="w-full py-2 bg-amber-500 text-navy-950 font-mono font-bold text-xs tracking-wider hover:bg-amber-400 transition-colors cursor-pointer border border-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'SUBMITTING...' : 'SUBMIT SCORE'}
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-green-800 bg-green-900/20 mt-3 px-4 py-3 text-center">
            <span className="text-green-400 font-mono text-xs">Score submitted!</span>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-4">
          <button
            onClick={() => actions.setPhase('leaderboard')}
            className="w-full py-3 border border-navy-600 text-navy-300 font-mono font-bold text-sm tracking-wider hover:border-amber-500/50 hover:text-amber-500 transition-colors cursor-pointer"
          >
            VIEW LEADERBOARD
          </button>
          <button
            onClick={() => actions.restart()}
            className="w-full py-3 bg-amber-500 text-navy-950 font-mono font-bold text-sm tracking-wider hover:bg-amber-400 transition-colors cursor-pointer border border-amber-500"
          >
            TRY AGAIN
          </button>
        </div>
      </div>
    </div>
  );
}
