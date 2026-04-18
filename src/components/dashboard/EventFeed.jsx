import { useRef, useEffect } from 'react';
import { useGame } from '../../context/GameContext';

const SEVERITY_BADGE = {
  minor: 'bg-navy-700 text-navy-400',
  moderate: 'bg-amber-500/15 text-amber-500',
  major: 'bg-red-500/15 text-red-400',
  critical: 'bg-red-500/25 text-red-300',
};

export default function EventFeed() {
  const { state } = useGame();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.eventLog.length]);

  return (
    <div className="h-full flex flex-col bg-navy-950">
      <div className="flex items-center px-2.5 py-1 border-b border-navy-700/50 text-[9px] font-mono shrink-0">
        <span className="text-navy-400 font-bold tracking-wider">EVENT FEED</span>
        <span className="text-navy-600 ml-2">{state.activeEvents.length} active</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-2.5 py-1">
        {state.eventLog.length === 0 ? (
          <p className="text-navy-600 text-[10px] font-mono py-2">No events yet — monitoring geopolitical feeds...</p>
        ) : (
          state.eventLog.map((evt, i) => (
            <div key={`${evt.id}_${i}`} className="flex items-start gap-2 py-0.5 animate-fade-in">
              <span className="text-navy-600 text-[9px] font-mono tabular-nums shrink-0 w-10">
                D{evt.gameDay}
              </span>
              <div
                className="w-1 h-1 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: evt.color }}
              />
              <span className="text-[10px] font-mono text-navy-300 leading-snug">
                {evt.title}
              </span>
              <span className={`text-[8px] font-mono px-1 shrink-0 ${SEVERITY_BADGE[evt.severity] || SEVERITY_BADGE.minor}`}>
                {evt.severity?.toUpperCase()}
              </span>
              {evt.remaining > 0 && (
                <span className="text-[8px] font-mono text-navy-600 shrink-0">
                  {evt.remaining}d
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
