import { useGame } from '../../context/GameContext';
import { SPEED_OPTIONS } from '../../utils/constants';

export default function SpeedControls() {
  const { state, actions } = useGame();

  return (
    <div className="flex items-center gap-0.5">
      {SPEED_OPTIONS.map(opt => (
        <button
          key={opt.speed}
          onClick={() => actions.setSpeed(opt.speed)}
          title={opt.title}
          className={`px-2 py-1 text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
            state.speed === opt.speed
              ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
              : 'text-navy-400 border-navy-700 hover:text-white hover:border-navy-500'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
