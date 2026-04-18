import { useGame } from '../../context/GameContext';
import { formatCashFull, formatPrice, formatPriceChange, formatDay, formatBarrelsShort } from '../../utils/formatters';
import SpeedControls from './SpeedControls';

export default function StatusBar() {
  const { state } = useGame();
  const priceChange = formatPriceChange(state.oilPrice, state.oilPrevPrice);

  return (
    <div className="h-10 bg-navy-900 border-b border-navy-700 flex items-center px-3 gap-1 text-[11px] font-mono shrink-0 overflow-x-auto">
      {/* Day */}
      <div className="flex items-center gap-1.5 pr-3 border-r border-navy-700">
        <span className="text-navy-400">DAY</span>
        <span className="text-white tabular-nums">{state.gameDay}</span>
      </div>

      {/* Cash */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-400">CASH</span>
        <span className={`tabular-nums ${state.cash >= 0 ? 'text-white' : 'text-red-400'}`}>
          {formatCashFull(state.cash)}
        </span>
      </div>

      {/* Oil Price */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-400">WTI</span>
        <span className="text-amber-500 tabular-nums">{formatPrice(state.oilPrice)}</span>
        <span className={`tabular-nums text-[10px] ${priceChange.positive ? 'text-green-400' : 'text-red-400'}`}>
          {priceChange.text}
        </span>
      </div>

      {/* Storage */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-400">STORED</span>
        <span className="text-white tabular-nums">
          {formatBarrelsShort(state.oilStored)}
        </span>
        <span className="text-navy-500">/ {formatBarrelsShort(state.storageCapacity)}</span>
      </div>

      {/* Production */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-400">PROD</span>
        <span className="text-green-400 tabular-nums">{state.dailyProduction} bbl/d</span>
      </div>

      {/* Net Worth */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-400">NET WORTH</span>
        <span className="text-amber-400 tabular-nums font-bold">{formatCashFull(Math.floor(state.netWorth))}</span>
      </div>

      {/* Regime indicator */}
      <div className="flex items-center gap-1.5 px-3 border-r border-navy-700">
        <span className="text-navy-500 text-[10px] uppercase">{state.priceRegime}</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Speed Controls */}
      <SpeedControls />
    </div>
  );
}
