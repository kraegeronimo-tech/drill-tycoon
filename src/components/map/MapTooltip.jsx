import { REGIONS } from '../../engine/RegionData';
import { CREW_PER_RIG } from '../../utils/constants';
import { formatCashFull } from '../../utils/formatters';

export default function MapTooltip({ regionId, regionState, mousePos }) {
  const regionDef = REGIONS[regionId];
  if (!regionDef || !mousePos) return null;

  const isOwned = regionState.owned;
  const crewNeeded = regionState.rigs * CREW_PER_RIG;
  const efficiency = crewNeeded > 0 ? Math.min(regionState.crew / crewNeeded, 1.0) : 0;
  const output = isOwned && regionState.rigs > 0
    ? Math.floor(regionDef.baseYield * regionState.rigs * efficiency * (regionDef.stability / 100))
    : 0;

  return (
    <div
      className="fixed z-50 pointer-events-none animate-fade-in"
      style={{ left: mousePos.x + 14, top: mousePos.y - 10 }}
    >
      <div className="bg-navy-900 border border-navy-600 px-3 py-2 min-w-[180px] shadow-lg">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className="w-1.5 h-1.5"
            style={{ backgroundColor: isOwned ? '#22C55E' : '#475569' }}
          />
          <span className="text-[11px] font-mono font-bold text-white">{regionDef.name}</span>
        </div>
        {isOwned ? (
          <div className="flex flex-col gap-0.5 text-[10px] font-mono">
            <div className="flex justify-between">
              <span className="text-navy-400">Output</span>
              <span className="text-green-400 tabular-nums">{output} bbl/d</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy-400">Rigs</span>
              <span className="text-amber-400 tabular-nums">{regionState.rigs}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy-400">Crew</span>
              <span className="text-white tabular-nums">{regionState.crew}/{crewNeeded}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy-400">Efficiency</span>
              <span className={`tabular-nums ${efficiency >= 1 ? 'text-green-400' : 'text-amber-400'}`}>
                {Math.floor(efficiency * 100)}%
              </span>
            </div>
            {regionState.status === 'threatened' && (
              <div className="text-red-400 text-[9px] mt-0.5">DISRUPTED</div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 text-[10px] font-mono">
            <div className="flex justify-between">
              <span className="text-navy-400">Cost</span>
              <span className="text-amber-400">{formatCashFull(regionDef.cost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy-400">Yield</span>
              <span className="text-white">{regionDef.baseYield} bbl/d</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy-400">Risk</span>
              <span className="text-navy-300">{regionDef.riskLevel}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
