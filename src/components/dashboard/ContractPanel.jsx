import { useGame } from '../../context/GameContext';
import { formatCashFull, formatPrice } from '../../utils/formatters';

function ContractCard({ contract, onAccept, onDecline, oilStored, gameDay }) {
  const daysLeft = contract.expiresOn - gameDay;
  const typeColors = {
    spot: 'border-green-500/40',
    forward: 'border-blue-500/40',
    bulk: 'border-purple-500/40',
    premium: 'border-amber-500/40',
  };
  const typeLabels = {
    spot: 'SPOT',
    forward: 'FORWARD',
    bulk: 'BULK',
    premium: 'PREMIUM',
  };
  const typeBg = {
    spot: 'bg-green-500/10 text-green-400',
    forward: 'bg-blue-500/10 text-blue-400',
    bulk: 'bg-purple-500/10 text-purple-400',
    premium: 'bg-amber-500/10 text-amber-400',
  };

  // Can we fulfill?
  let canFulfill = true;
  if (contract.type === 'spot') canFulfill = oilStored >= contract.barrels;
  if (contract.type === 'bulk') canFulfill = oilStored > 0;

  return (
    <div className={`border ${typeColors[contract.type]} bg-navy-900 mb-2`}>
      {/* Header */}
      <div className="px-3 py-2 flex items-center justify-between border-b border-navy-700/50">
        <div className="flex items-center gap-2">
          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 ${typeBg[contract.type]}`}>
            {typeLabels[contract.type]}
          </span>
          <span className="text-[10px] font-mono text-navy-300">{contract.buyer}</span>
        </div>
        <span className={`text-[9px] font-mono tabular-nums ${daysLeft <= 2 ? 'text-red-400' : 'text-navy-500'}`}>
          {daysLeft}d left
        </span>
      </div>

      {/* Body */}
      <div className="px-3 py-2">
        <p className="text-[10px] font-mono text-navy-300 leading-relaxed mb-2">
          {contract.description}
        </p>

        {/* Key stats */}
        <div className="flex flex-col gap-0.5 text-[10px] font-mono mb-2">
          <div className="flex justify-between">
            <span className="text-navy-500">Price</span>
            <span className="text-amber-400 tabular-nums">{formatPrice(contract.pricePerBarrel)}/bbl</span>
          </div>
          {contract.type === 'spot' && (
            <div className="flex justify-between">
              <span className="text-navy-500">Barrels</span>
              <span className="text-white tabular-nums">{contract.barrels.toLocaleString()}</span>
            </div>
          )}
          {contract.type === 'forward' && (
            <>
              <div className="flex justify-between">
                <span className="text-navy-500">Barrels</span>
                <span className="text-white tabular-nums">{contract.barrels.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-500">Deliver by</span>
                <span className="text-blue-400 tabular-nums">Day {contract.deliveryDay}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-500">Breach penalty</span>
                <span className="text-red-400 tabular-nums">{formatCashFull(contract.penalty)}</span>
              </div>
            </>
          )}
          {contract.type === 'premium' && (
            <>
              <div className="flex justify-between">
                <span className="text-navy-500">Daily delivery</span>
                <span className="text-white tabular-nums">{contract.dailyBarrels} bbl/d</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-500">Duration</span>
                <span className="text-white tabular-nums">{contract.durationDays} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-500">Total value</span>
                <span className="text-green-400 tabular-nums">{formatCashFull(contract.totalValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-500">Breach penalty</span>
                <span className="text-red-400 tabular-nums">{formatCashFull(contract.penalty)}</span>
              </div>
            </>
          )}
          {contract.totalValue && contract.type !== 'premium' && (
            <div className="flex justify-between">
              <span className="text-navy-500">Total</span>
              <span className="text-green-400 tabular-nums font-bold">{formatCashFull(contract.totalValue)}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onAccept(contract)}
            disabled={!canFulfill && (contract.type === 'spot' || contract.type === 'bulk')}
            className={`flex-1 py-1.5 text-[10px] font-mono font-bold tracking-wider border transition-colors cursor-pointer ${
              !canFulfill && (contract.type === 'spot' || contract.type === 'bulk')
                ? 'border-navy-700 text-navy-600 cursor-not-allowed'
                : 'bg-green-500/10 border-green-500/40 text-green-400 hover:bg-green-500/20'
            }`}
          >
            ACCEPT
          </button>
          <button
            onClick={() => onDecline(contract)}
            className="flex-1 py-1.5 text-[10px] font-mono font-bold tracking-wider border border-navy-700 text-navy-400 hover:border-red-500/40 hover:text-red-400 transition-colors cursor-pointer"
          >
            DECLINE
          </button>
        </div>
        {!canFulfill && (contract.type === 'spot' || contract.type === 'bulk') && (
          <p className="text-[8px] text-red-400/60 font-mono mt-1 text-center">
            Not enough oil in storage
          </p>
        )}
      </div>
    </div>
  );
}

function ActiveContractCard({ contract, gameDay }) {
  const typeBg = {
    forward: 'bg-blue-500/10 text-blue-400',
    premium: 'bg-amber-500/10 text-amber-400',
  };

  return (
    <div className="border border-navy-600 bg-navy-900/50 mb-2 px-3 py-2">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 ${typeBg[contract.type]}`}>
            {contract.type === 'forward' ? 'FORWARD' : 'PREMIUM'}
          </span>
          <span className="text-[10px] font-mono text-navy-400">{contract.buyer}</span>
        </div>
      </div>
      {contract.type === 'forward' && (
        <div className="text-[10px] font-mono">
          <span className="text-navy-400">Deliver </span>
          <span className="text-white">{contract.barrels.toLocaleString()} bbl</span>
          <span className="text-navy-400"> by </span>
          <span className="text-blue-400">Day {contract.deliveryDay}</span>
          <span className="text-navy-500"> ({contract.deliveryDay - gameDay}d)</span>
        </div>
      )}
      {contract.type === 'premium' && (
        <div className="text-[10px] font-mono">
          <span className="text-navy-400">Delivering </span>
          <span className="text-white">{contract.dailyBarrels} bbl/d</span>
          <span className="text-navy-400"> at </span>
          <span className="text-amber-400">{formatPrice(contract.pricePerBarrel)}</span>
          <span className="text-navy-500"> ({(contract.daysFulfilled || 0)}/{contract.durationDays}d)</span>
        </div>
      )}
    </div>
  );
}

export default function ContractPanel() {
  const { state, actions } = useGame();

  return (
    <div className="flex flex-col h-full">
      {/* Pending contracts */}
      <div className="px-3 py-1.5 bg-navy-800 border-b border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider uppercase">
        Available Contracts ({state.pendingContracts?.length || 0})
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {(!state.pendingContracts || state.pendingContracts.length === 0) ? (
          <p className="text-[10px] font-mono text-navy-600 text-center py-4">
            No offers available. Contracts arrive periodically.
          </p>
        ) : (
          state.pendingContracts.map(c => (
            <ContractCard
              key={c.id}
              contract={c}
              oilStored={state.oilStored}
              gameDay={state.gameDay}
              onAccept={(contract) => actions.acceptContract(contract.id)}
              onDecline={(contract) => actions.declineContract(contract.id)}
            />
          ))
        )}
      </div>

      {/* Active contracts */}
      {state.activeContracts && state.activeContracts.length > 0 && (
        <>
          <div className="px-3 py-1.5 bg-navy-800 border-y border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider uppercase">
            Active Contracts ({state.activeContracts.length})
          </div>
          <div className="p-2">
            {state.activeContracts.map(c => (
              <ActiveContractCard key={c.id} contract={c} gameDay={state.gameDay} />
            ))}
          </div>
        </>
      )}

      {/* Stats */}
      <div className="px-3 py-1.5 bg-navy-800 border-t border-navy-700 text-[10px] font-mono font-bold text-navy-400 tracking-wider uppercase">
        Contract Stats
      </div>
      <div className="px-3 py-2 text-[10px] font-mono">
        <div className="flex justify-between py-0.5">
          <span className="text-navy-400">Completed</span>
          <span className="text-green-400 tabular-nums">{state.stats.contractsCompleted || 0}</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-navy-400">Breached</span>
          <span className="text-red-400 tabular-nums">{state.stats.contractsBreached || 0}</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-navy-400">Contract Revenue</span>
          <span className="text-green-400 tabular-nums">{formatCashFull(state.stats.contractRevenue || 0)}</span>
        </div>
      </div>
    </div>
  );
}
