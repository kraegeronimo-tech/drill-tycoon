import { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';

const BOOT_LINES = [
  { text: '> initializing DRILL systems...', delay: 0 },
  { text: '> connecting to global oil feeds...', delay: 200 },
  { text: '> loading geological survey data...', delay: 400 },
  { text: '> calibrating price engine (GBM v2)...', delay: 700 },
  { text: '> mapping 9 extraction regions...', delay: 1000 },
  { text: '> syncing OPEC intelligence network...', delay: 1300 },
  { text: '> loading geopolitical event models...', delay: 1600 },
  { text: '> initializing rig deployment systems...', delay: 1900 },
  { text: '> pipeline infrastructure check...', delay: 2200 },
  { text: '> systems operational', delay: 2500, color: 'amber' },
];

export default function BootSequence() {
  const { actions } = useGame();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('booting');
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (phase !== 'booting') return;

    const interval = setInterval(() => {
      setProgress(prev => {
        const increment = Math.random() * 4 + 1;
        const next = Math.min(prev + increment, 100);
        if (next >= 100) {
          clearInterval(interval);
          setPhase('flash');
          setTimeout(() => {
            setPhase('done');
            setTimeout(() => actions.setPhase('menu'), 500);
          }, 150);
        }
        return next;
      });
    }, 50);

    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => setVisibleLines(v => Math.max(v, i + 1)), line.delay);
    });

    return () => clearInterval(interval);
  }, [phase, actions]);

  const blocks = 28;
  const filledBlocks = Math.floor((progress / 100) * blocks);

  return (
    <div className={`fixed inset-0 bg-navy-950 flex flex-col items-center justify-center z-50 ${phase === 'flash' ? 'boot-flash' : ''} ${phase === 'done' ? 'animate-slide-up' : ''}`}>
      {/* Title */}
      <div className="mb-8">
        <h1 className="font-mono text-4xl sm:text-6xl md:text-7xl font-black tracking-widest text-amber-500">
          DRILL
        </h1>
        <p className="text-center text-navy-400 text-xs sm:text-sm font-mono mt-2 tracking-wider">
          OIL TYCOON STRATEGY
        </p>
      </div>

      {/* Terminal lines */}
      <div className="w-full max-w-sm px-6 mb-4 h-[150px] overflow-hidden">
        {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
          <div
            key={i}
            className={`text-[10px] font-mono leading-relaxed animate-fade-in ${
              line.color === 'amber' ? 'text-amber-500' : 'text-navy-400'
            }`}
          >
            {line.text}
          </div>
        ))}
        {phase === 'booting' && visibleLines > 0 && (
          <span className="inline-block w-1.5 h-3 bg-amber-500/60 ml-0.5 animate-boot-cursor" />
        )}
      </div>

      {/* Status + percentage */}
      <div className="flex items-center justify-between w-full max-w-sm px-6 mb-3 text-xs text-navy-400">
        <span className="tracking-wide font-mono">initializing drill systems</span>
        <span className="font-mono text-amber-500/80 tabular-nums">{Math.floor(progress)}%</span>
      </div>

      {/* Progress bar */}
      <div className="flex gap-[2px] w-full max-w-sm mx-6 h-5 border border-navy-700 p-[2px]">
        {Array.from({ length: blocks }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 transition-all duration-75 ${
              i < filledBlocks ? 'bg-amber-500' : 'bg-navy-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
