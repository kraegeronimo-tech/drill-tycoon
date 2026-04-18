import { useGame } from '../../context/GameContext';
import { SAVE_KEY } from '../../utils/constants';

export default function MainMenu() {
  const { actions } = useGame();
  const hasSave = !!localStorage.getItem(SAVE_KEY);

  return (
    <div className="fixed inset-0 bg-navy-950 flex flex-col items-center justify-center animate-fade-in">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo */}
        <h1 className="font-mono text-5xl sm:text-7xl md:text-8xl font-black tracking-widest text-amber-500 mb-2">
          DRILL
        </h1>
        <p className="text-navy-400 text-sm sm:text-base font-mono tracking-[0.3em] mb-12">
          OIL TYCOON STRATEGY
        </p>

        {/* Tagline */}
        <p className="text-navy-500 text-xs font-mono mb-10 max-w-xs text-center leading-relaxed">
          Build your oil empire. Prospect regions, drill wells, trade crude, and navigate geopolitical chaos.
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-3 w-64">
          {hasSave && (
            <button
              onClick={() => actions.startGame()}
              className="w-full py-3 bg-amber-500 text-navy-950 font-mono font-bold text-sm tracking-wider hover:bg-amber-400 transition-colors cursor-pointer border border-amber-500"
            >
              CONTINUE
            </button>
          )}
          <button
            onClick={() => actions.newGame()}
            className={`w-full py-3 font-mono font-bold text-sm tracking-wider transition-colors cursor-pointer border ${
              hasSave
                ? 'border-navy-600 text-navy-300 hover:border-amber-500/50 hover:text-amber-500'
                : 'bg-amber-500 text-navy-950 border-amber-500 hover:bg-amber-400'
            }`}
          >
            NEW GAME
          </button>
          <button
            onClick={() => actions.setPhase('leaderboard')}
            className="w-full py-3 border border-navy-600 text-navy-300 font-mono font-bold text-sm tracking-wider hover:border-amber-500/50 hover:text-amber-500 transition-colors cursor-pointer"
          >
            LEADERBOARD
          </button>
        </div>

        {/* Version */}
        <p className="text-navy-700 text-[10px] font-mono mt-12">
          v0.3.0 — PERSISTENCE + LEADERBOARD
        </p>
      </div>
    </div>
  );
}
