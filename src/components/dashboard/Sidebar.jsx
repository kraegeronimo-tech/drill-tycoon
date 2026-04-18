import { useGame } from '../../context/GameContext';
import { REGIONS } from '../../engine/RegionData';
import { formatCashFull, formatBarrels, formatRate, formatPrice } from '../../utils/formatters';
import { RIG_COST, CREW_COST, CREW_PER_RIG, STORAGE_UPGRADE_COST, RISK_COLORS } from '../../utils/constants';

function SectionHeader({ children }) {
  return (
    <div className="px-3 py-1.5 bg-navy-800 border-b border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider uppercase">
      {children}
    </div>
  );
}

function StatRow({ label, value, valueColor = 'text-white' }) {
  return (
    <div className="flex items-center justify-between px-3 py-1 text-[11px] font-mono">
      <span className="text-navy-400">{label}</span>
      <span className={`tabular-nums ${valueColor}`}>{value}</span>
    </div>
  );
}

function ActionButton({ onClick, disabled, children, variant = 'default' }) {
  const base = 'w-full py-2 text-[11px] font-mono font-bold tracking-wider transition-colors cursor-pointer border';
  const variants = {
    default: disabled
      ? 'border-navy-700 text-navy-600 cursor-not-allowed'
      : 'border-navy-600 text-navy-300 hover:border-amber-500/50 hover:text-amber-500',
    primary: disabled
      ? 'bg-navy-800 border-navy-700 text-navy-600 cursor-not-allowed'
      : 'bg-amber-500/10 border-amber-500/40 text-amber-500 hover:bg-amber-500/20',
    sell: disabled
      ? 'border-navy-700 text-navy-600 cursor-not-allowed'
      : 'bg-green-500/10 border-green-500/40 text-green-400 hover:bg-green-500/20',
    buy: disabled
      ? 'bg-navy-800 border-navy-700 text-navy-600 cursor-not-allowed'
      : 'bg-amber-500 border-amber-500 text-navy-950 hover:bg-amber-400',
  };
  return (
    <button onClick={disabled ? undefined : onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export default function Sidebar() {
  const { state, actions } = useGame();
  const regionId = state.selectedRegionId;
  const regionDef = REGIONS[regionId];
  const regionState = state.regions[regionId];

  if (!regionDef || !regionState) return null;

  const isOwned = regionState.owned;
  const crewNeeded = regionState.rigs * CREW_PER_RIG;
  const crewEfficiency = crewNeeded > 0 ? Math.min(regionState.crew / crewNeeded, 1.0) : 0;
  const dailyOutput = isOwned && regionState.rigs > 0
    ? Math.floor(regionDef.baseYield * regionState.rigs * crewEfficiency * (regionDef.stability / 100))
    : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Region Header */}
      <div className="px-3 py-3 bg-navy-900 border-b border-navy-700">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 shrink-0"
            style={{ backgroundColor: isOwned ? '#22C55E' : '#475569' }}
          />
          <div>
            <h2 className="text-sm font-bold text-white font-mono">{regionDef.name}</h2>
            <p className="text-[10px] text-navy-400 font-mono">{regionDef.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Region Info */}
      <SectionHeader>Region Intel</SectionHeader>
      <div className="border-b border-navy-700">
        <StatRow label="Base Yield" value={formatRate(regionDef.baseYield)} valueColor="text-amber-400" />
        <StatRow
          label="Risk"
          value={regionDef.riskLevel}
          valueColor={`font-bold`}
        />
        <StatRow label="Stability" value={`${regionDef.stability}%`} valueColor={regionDef.stability >= 80 ? 'text-green-400' : regionDef.stability >= 60 ? 'text-amber-400' : 'text-red-400'} />
        <p className="px-3 py-2 text-[10px] text-navy-500 leading-relaxed">{regionDef.description}</p>
      </div>

      {!isOwned ? (
        /* Unlock region */
        <div className="border-b border-navy-700 p-3">
          <ActionButton
            variant="buy"
            disabled={state.cash < regionDef.cost}
            onClick={() => actions.buyRegion(regionId, regionDef.cost)}
          >
            UNLOCK REGION — {formatCashFull(regionDef.cost)}
          </ActionButton>
          {state.cash < regionDef.cost && (
            <p className="text-[9px] text-red-400/60 font-mono mt-1.5 text-center">
              Need {formatCashFull(regionDef.cost - state.cash)} more
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Operations */}
          <SectionHeader>Operations</SectionHeader>
          <div className="border-b border-navy-700">
            <StatRow label="Rigs" value={regionState.rigs} />
            <StatRow label="Crew" value={`${regionState.crew} / ${crewNeeded}`} valueColor={regionState.crew >= crewNeeded ? 'text-green-400' : 'text-amber-400'} />
            <StatRow label="Efficiency" value={`${Math.floor(crewEfficiency * 100)}%`} valueColor={crewEfficiency >= 1 ? 'text-green-400' : 'text-amber-400'} />
            <StatRow label="Daily Output" value={`${dailyOutput} bbl/d`} valueColor="text-green-400" />
            <StatRow label="Status" value={regionState.status.toUpperCase()} valueColor={regionState.status === 'active' ? 'text-green-400' : 'text-red-400'} />
          </div>

          {/* Build Actions */}
          <div className="border-b border-navy-700 p-3 flex flex-col gap-2">
            <ActionButton
              variant="primary"
              disabled={state.cash < RIG_COST || regionState.rigs >= regionDef.maxRigs}
              onClick={() => actions.buildRig(regionId)}
            >
              BUILD RIG — {formatCashFull(RIG_COST)}
              {regionState.rigs >= regionDef.maxRigs ? ' (MAX)' : ''}
            </ActionButton>
            <div className="flex gap-2">
              <ActionButton
                disabled={state.cash < CREW_COST}
                onClick={() => actions.hireCrew(regionId, 1)}
              >
                +1 CREW ({formatCashFull(CREW_COST)})
              </ActionButton>
              <ActionButton
                disabled={state.cash < CREW_COST * 5}
                onClick={() => actions.hireCrew(regionId, 5)}
              >
                +5 CREW ({formatCashFull(CREW_COST * 5)})
              </ActionButton>
            </div>
          </div>
        </>
      )}

      {/* Sell Oil */}
      <SectionHeader>Sell Oil</SectionHeader>
      <div className="border-b border-navy-700 p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-navy-400">Market Price</span>
          <span className="text-amber-500 font-bold tabular-nums">{formatPrice(state.oilPrice)}/bbl</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-navy-400">In Storage</span>
          <span className="text-white tabular-nums">{formatBarrels(state.oilStored)}</span>
        </div>
        <div className="flex gap-2">
          <ActionButton
            variant="sell"
            disabled={state.oilStored < 100}
            onClick={() => actions.sellOil(100)}
          >
            SELL 100
          </ActionButton>
          <ActionButton
            variant="sell"
            disabled={state.oilStored < 1000}
            onClick={() => actions.sellOil(1000)}
          >
            SELL 1K
          </ActionButton>
          <ActionButton
            variant="sell"
            disabled={state.oilStored <= 0}
            onClick={() => actions.sellOil(state.oilStored)}
          >
            SELL ALL
          </ActionButton>
        </div>
      </div>

      {/* Storage */}
      <SectionHeader>Storage</SectionHeader>
      <div className="border-b border-navy-700 p-3">
        <div className="w-full h-3 bg-navy-800 border border-navy-700 mb-2">
          <div
            className="h-full bg-amber-500/60 transition-all duration-300"
            style={{ width: `${Math.min((state.oilStored / state.storageCapacity) * 100, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono mb-2">
          <span className="text-navy-400">{Math.floor(state.oilStored).toLocaleString()} bbl</span>
          <span className="text-navy-500">{state.storageCapacity.toLocaleString()} capacity</span>
        </div>
        <ActionButton
          disabled={state.cash < STORAGE_UPGRADE_COST}
          onClick={() => actions.upgradeStorage()}
        >
          EXPAND +10K bbl — {formatCashFull(STORAGE_UPGRADE_COST)}
        </ActionButton>
      </div>

      {/* Finance Summary */}
      <SectionHeader>Finance</SectionHeader>
      <div className="pb-3">
        <StatRow label="Daily Expenses" value={`-${formatCashFull(state.dailyExpenses)}`} valueColor="text-red-400" />
        <StatRow label="Total Revenue" value={formatCashFull(state.stats.totalRevenue)} valueColor="text-green-400" />
        <StatRow label="Total Expenses" value={formatCashFull(state.stats.totalExpenses)} valueColor="text-red-400" />
        <StatRow label="Barrels Produced" value={Math.floor(state.stats.totalBarrelsProduced).toLocaleString()} />
        <StatRow label="Barrels Sold" value={Math.floor(state.stats.totalBarrelsSold).toLocaleString()} />
        <StatRow label="Peak Net Worth" value={formatCashFull(state.stats.peakNetWorth)} valueColor="text-amber-400" />
      </div>
    </div>
  );
}
