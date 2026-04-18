import { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import { updateOilPrice, createInitialPriceState } from '../engine/OilPriceEngine';
import { checkForEvents, processActiveEvents, resetEventEngine } from '../engine/EventEngine';
import { calculateDailyProduction, calculateDailyExpenses, calculateNetWorth } from '../engine/EmpireCalculator';
import { maybeGenerateContract, processActiveContracts, resetContractEngine } from '../engine/ContractEngine';
import { calculateOfflineProgress } from '../hooks/useOfflineProgress';
import {
  STARTING_CASH, TICK_INTERVAL_MS, STORAGE_BASE_CAPACITY,
  RIG_COST, CREW_COST, STORAGE_UPGRADE_COST, STORAGE_UPGRADE_AMOUNT,
  STARTING_OIL_PRICE, SAVE_KEY,
} from '../utils/constants';

const GameContext = createContext(null);

function createInitialRegions() {
  return {
    permian:      { owned: true,  rigs: 1, crew: 5, status: 'active' },
    gulf_mexico:  { owned: false, rigs: 0, crew: 0, status: 'locked' },
    north_sea:    { owned: false, rigs: 0, crew: 0, status: 'locked' },
    persian_gulf: { owned: false, rigs: 0, crew: 0, status: 'locked' },
    siberia:      { owned: false, rigs: 0, crew: 0, status: 'locked' },
    west_africa:  { owned: false, rigs: 0, crew: 0, status: 'locked' },
    arctic:       { owned: false, rigs: 0, crew: 0, status: 'locked' },
    venezuela:    { owned: false, rigs: 0, crew: 0, status: 'locked' },
    philippines:  { owned: false, rigs: 0, crew: 0, status: 'locked' },
  };
}

const initialState = {
  phase: 'boot',
  speed: 1,
  gameDay: 0,
  cash: STARTING_CASH,
  oilStored: 0,
  storageCapacity: STORAGE_BASE_CAPACITY,
  oilPrice: STARTING_OIL_PRICE,
  oilPrevPrice: STARTING_OIL_PRICE,
  priceRegime: 'stable',
  priceRegimeTicksRemaining: 30,
  priceHistory: [],
  regions: createInitialRegions(),
  selectedRegionId: 'permian',
  activeEvents: [],
  eventLog: [],
  toasts: [],
  dailyProduction: 0,
  dailyExpenses: 0,
  netWorth: STARTING_CASH,
  // Contracts
  pendingContracts: [],
  activeContracts: [],
  // Sidebar tab
  sidebarTab: 'region',
  stats: {
    totalBarrelsProduced: 0,
    totalBarrelsSold: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    peakNetWorth: STARTING_CASH,
    daysPlayed: 0,
    contractsCompleted: 0,
    contractsBreached: 0,
    contractRevenue: 0,
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };

    case 'SET_SPEED':
      return { ...state, speed: action.speed };

    case 'SET_SIDEBAR_TAB':
      return { ...state, sidebarTab: action.tab };

    case 'START_GAME': {
      resetEventEngine();
      resetContractEngine();
      try {
        const saved = localStorage.getItem(SAVE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          const offline = calculateOfflineProgress(parsed);
          const baseState = {
            ...parsed,
            phase: 'playing',
            speed: 1,
            toasts: [],
            pendingContracts: parsed.pendingContracts || [],
            activeContracts: parsed.activeContracts || [],
            sidebarTab: 'region',
            stats: { ...initialState.stats, ...parsed.stats },
          };
          if (offline) {
            const now = Date.now();
            return {
              ...baseState,
              gameDay: offline.newGameDay,
              cash: offline.newCash,
              oilStored: offline.newOilStored,
              stats: {
                ...baseState.stats,
                totalBarrelsProduced: baseState.stats.totalBarrelsProduced + offline.production,
                totalExpenses: baseState.stats.totalExpenses + offline.expenses,
                daysPlayed: offline.newGameDay,
              },
              toasts: [{
                id: `offline_${now}`,
                message: `Welcome back! ${offline.elapsedDays}d offline: +${offline.production.toLocaleString()} bbl produced, -$${offline.expenses.toLocaleString()} expenses`,
                color: '#3B82F6',
                severity: 'moderate',
                timestamp: now,
              }],
            };
          }
          return baseState;
        }
      } catch {}
      return { ...initialState, phase: 'playing', speed: 1 };
    }

    case 'NEW_GAME': {
      resetEventEngine();
      resetContractEngine();
      localStorage.removeItem(SAVE_KEY);
      return { ...initialState, phase: 'playing', speed: 1 };
    }

    case 'TICK': {
      if (state.phase !== 'playing' || state.speed === 0) return state;

      const newGameDay = state.gameDay + 1;
      const now = Date.now();
      const newToasts = [...state.toasts];
      let newCash = state.cash;

      // 1. Process active geopolitical events
      const { stillActive, totalPriceModifier, regionModifiers } = processActiveEvents(state.activeEvents);

      // 2. Update oil price
      const priceResult = updateOilPrice(
        { price: state.oilPrice, regime: state.priceRegime, regimeTicksRemaining: state.priceRegimeTicksRemaining },
        totalPriceModifier
      );

      // 3. Push candle to history
      const newHistory = [...state.priceHistory, { ...priceResult.candle, time: newGameDay }];
      if (newHistory.length > 1000) newHistory.splice(0, newHistory.length - 1000);

      // 4. Calculate production
      const production = calculateDailyProduction(state.regions, regionModifiers);
      let newOilStored = Math.min(state.oilStored + production.total, state.storageCapacity);
      const overflow = Math.max(0, (state.oilStored + production.total) - state.storageCapacity);

      // 5. Calculate expenses
      const expenses = calculateDailyExpenses(state.regions, newOilStored);
      newCash -= expenses.total;

      // 6. Process active contracts
      let newActiveContracts = [...(state.activeContracts || [])];
      let newStats = { ...state.stats };
      const contractResult = processActiveContracts(newActiveContracts, newOilStored, priceResult.price, newGameDay);
      newOilStored += contractResult.barrelsDelta; // negative = delivered
      newCash += contractResult.cashDelta;
      newCash -= contractResult.penaltyDelta;
      newActiveContracts = contractResult.stillActive;
      newStats.contractsCompleted = (newStats.contractsCompleted || 0) + contractResult.completedContracts.length;
      newStats.contractsBreached = (newStats.contractsBreached || 0) + contractResult.breachedContracts.length;
      newStats.contractRevenue = (newStats.contractRevenue || 0) + contractResult.cashDelta;

      for (const c of contractResult.completedContracts) {
        newToasts.push({ id: `cok_${c.id}`, message: `Contract completed: ${c.buyer} — +${Math.floor(c.type === 'premium' ? c.dailyBarrels * c.durationDays * c.pricePerBarrel : c.barrels * c.pricePerBarrel).toLocaleString()}`, color: '#22C55E', severity: 'moderate', timestamp: now });
      }
      for (const c of contractResult.breachedContracts) {
        newToasts.push({ id: `cbr_${c.id}`, message: `Contract BREACHED: ${c.buyer} — penalty $${Math.floor(c.penalty).toLocaleString()}`, color: '#EF4444', severity: 'major', timestamp: now });
      }

      // 7. Maybe generate new contract
      let newPendingContracts = (state.pendingContracts || []).filter(c => newGameDay <= c.expiresOn);
      const newContract = maybeGenerateContract(priceResult.price, newGameDay, newPendingContracts);
      if (newContract) {
        newPendingContracts.push(newContract);
        newToasts.push({ id: `cnew_${newContract.id}`, message: `New contract: ${newContract.title}`, color: '#3B82F6', severity: 'minor', timestamp: now });
      }

      // 8. Check for new geopolitical events
      const ownedRegionIds = Object.entries(state.regions).filter(([, r]) => r.owned).map(([id]) => id);
      const newEvents = checkForEvents(ownedRegionIds, newGameDay);

      let cashPenalties = 0;
      for (const evt of newEvents) {
        if (evt.cashPenalty) cashPenalties += evt.cashPenalty;
        newToasts.push({ id: evt.id, message: evt.message, color: evt.color, severity: evt.severity, timestamp: now });
      }
      newCash -= cashPenalties;

      if (overflow > 0) {
        newToasts.push({ id: `overflow_${newGameDay}`, message: `Storage full — ${Math.floor(overflow)} barrels lost`, color: '#F59E0B', severity: 'minor', timestamp: now });
      }

      const filteredToasts = newToasts.filter(t => now - t.timestamp < 4000);

      // 9. Update region statuses
      const newRegions = { ...state.regions };
      for (const [regionId, region] of Object.entries(newRegions)) {
        if (!region.owned) continue;
        const hasNegativeEvent = [...stillActive, ...newEvents].some(
          e => e.affectedRegion === regionId && e.productionModifier < 0
        );
        newRegions[regionId] = { ...region, status: hasNegativeEvent ? 'threatened' : 'active' };
      }

      // 10. Calculate net worth & stats
      const netWorth = calculateNetWorth(Math.max(newCash, 0), newOilStored, priceResult.price, newRegions);
      newStats = {
        ...newStats,
        totalBarrelsProduced: state.stats.totalBarrelsProduced + production.total,
        totalExpenses: state.stats.totalExpenses + expenses.total + cashPenalties + contractResult.penaltyDelta,
        peakNetWorth: Math.max(state.stats.peakNetWorth, netWorth),
        daysPlayed: newGameDay,
      };

      if (newCash < -50000) {
        return { ...state, phase: 'gameover', cash: newCash, netWorth, stats: newStats };
      }

      const shouldSave = newGameDay % 30 === 0;
      const newState = {
        ...state,
        gameDay: newGameDay,
        cash: newCash,
        oilStored: newOilStored,
        oilPrice: priceResult.price,
        oilPrevPrice: state.oilPrice,
        priceRegime: priceResult.regime,
        priceRegimeTicksRemaining: priceResult.regimeTicksRemaining,
        priceHistory: newHistory,
        regions: newRegions,
        activeEvents: [...stillActive, ...newEvents],
        eventLog: [...state.eventLog, ...newEvents].slice(-100),
        toasts: filteredToasts,
        dailyProduction: production.total,
        dailyExpenses: expenses.total,
        netWorth,
        stats: newStats,
        pendingContracts: newPendingContracts,
        activeContracts: newActiveContracts,
      };

      if (shouldSave) {
        try {
          const { toasts, ...saveable } = newState;
          localStorage.setItem(SAVE_KEY, JSON.stringify({ ...saveable, _saveTimestamp: Date.now() }));
        } catch {}
      }

      return newState;
    }

    case 'SELECT_REGION':
      return { ...state, selectedRegionId: action.regionId, sidebarTab: 'region' };

    case 'BUY_REGION': {
      const { regionId, cost } = action;
      if (state.cash < cost) return state;
      const region = state.regions[regionId];
      if (!region || region.owned) return state;
      return {
        ...state,
        cash: state.cash - cost,
        regions: { ...state.regions, [regionId]: { ...region, owned: true, rigs: 0, crew: 0, status: 'active' } },
        selectedRegionId: regionId,
      };
    }

    case 'BUILD_RIG': {
      const { regionId } = action;
      if (state.cash < RIG_COST) return state;
      const region = state.regions[regionId];
      if (!region || !region.owned) return state;
      return {
        ...state,
        cash: state.cash - RIG_COST,
        regions: { ...state.regions, [regionId]: { ...region, rigs: region.rigs + 1 } },
      };
    }

    case 'HIRE_CREW': {
      const { regionId, count = 1 } = action;
      const totalCost = CREW_COST * count;
      if (state.cash < totalCost) return state;
      const region = state.regions[regionId];
      if (!region || !region.owned) return state;
      return {
        ...state,
        cash: state.cash - totalCost,
        regions: { ...state.regions, [regionId]: { ...region, crew: region.crew + count } },
      };
    }

    case 'SELL_OIL': {
      const { amount } = action;
      const sellAmount = Math.min(amount, state.oilStored);
      if (sellAmount <= 0) return state;
      const revenue = sellAmount * state.oilPrice;
      return {
        ...state,
        cash: state.cash + revenue,
        oilStored: state.oilStored - sellAmount,
        stats: {
          ...state.stats,
          totalBarrelsSold: state.stats.totalBarrelsSold + sellAmount,
          totalRevenue: state.stats.totalRevenue + revenue,
        },
        toasts: [...state.toasts, {
          id: `sell_${Date.now()}`,
          message: `Sold ${Math.floor(sellAmount)} bbl at $${state.oilPrice.toFixed(2)} — +$${Math.floor(revenue).toLocaleString()}`,
          color: '#22C55E', severity: 'minor', timestamp: Date.now(),
        }],
      };
    }

    case 'ACCEPT_CONTRACT': {
      const { contractId } = action;
      const contract = (state.pendingContracts || []).find(c => c.id === contractId);
      if (!contract) return state;

      const remaining = (state.pendingContracts || []).filter(c => c.id !== contractId);

      if (contract.type === 'spot') {
        // Instant execution
        if (state.oilStored < contract.barrels) return state;
        const revenue = contract.barrels * contract.pricePerBarrel;
        return {
          ...state,
          pendingContracts: remaining,
          oilStored: state.oilStored - contract.barrels,
          cash: state.cash + revenue,
          stats: {
            ...state.stats,
            totalBarrelsSold: state.stats.totalBarrelsSold + contract.barrels,
            totalRevenue: state.stats.totalRevenue + revenue,
            contractsCompleted: (state.stats.contractsCompleted || 0) + 1,
            contractRevenue: (state.stats.contractRevenue || 0) + revenue,
          },
          toasts: [...state.toasts, {
            id: `csell_${Date.now()}`,
            message: `Spot sold ${contract.barrels.toLocaleString()} bbl to ${contract.buyer} — +$${Math.floor(revenue).toLocaleString()}`,
            color: '#22C55E', severity: 'moderate', timestamp: Date.now(),
          }],
        };
      }

      if (contract.type === 'bulk') {
        // Sell all stored oil
        if (state.oilStored <= 0) return state;
        const revenue = state.oilStored * contract.pricePerBarrel;
        return {
          ...state,
          pendingContracts: remaining,
          oilStored: 0,
          cash: state.cash + revenue,
          stats: {
            ...state.stats,
            totalBarrelsSold: state.stats.totalBarrelsSold + state.oilStored,
            totalRevenue: state.stats.totalRevenue + revenue,
            contractsCompleted: (state.stats.contractsCompleted || 0) + 1,
            contractRevenue: (state.stats.contractRevenue || 0) + revenue,
          },
          toasts: [...state.toasts, {
            id: `cbulk_${Date.now()}`,
            message: `Bulk sold ${Math.floor(state.oilStored).toLocaleString()} bbl to ${contract.buyer} — +$${Math.floor(revenue).toLocaleString()}`,
            color: '#A855F7', severity: 'moderate', timestamp: Date.now(),
          }],
        };
      }

      // Forward or premium — add to active contracts
      return {
        ...state,
        pendingContracts: remaining,
        activeContracts: [...(state.activeContracts || []), { ...contract, daysFulfilled: 0 }],
        toasts: [...state.toasts, {
          id: `cacc_${Date.now()}`,
          message: `Accepted ${contract.type} contract from ${contract.buyer}`,
          color: '#3B82F6', severity: 'minor', timestamp: Date.now(),
        }],
      };
    }

    case 'DECLINE_CONTRACT': {
      const { contractId } = action;
      return {
        ...state,
        pendingContracts: (state.pendingContracts || []).filter(c => c.id !== contractId),
      };
    }

    case 'UPGRADE_STORAGE': {
      if (state.cash < STORAGE_UPGRADE_COST) return state;
      return {
        ...state,
        cash: state.cash - STORAGE_UPGRADE_COST,
        storageCapacity: state.storageCapacity + STORAGE_UPGRADE_AMOUNT,
      };
    }

    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.toastId) };

    case 'SAVE_GAME': {
      try {
        const { toasts, ...saveable } = state;
        localStorage.setItem(SAVE_KEY, JSON.stringify({ ...saveable, _saveTimestamp: Date.now() }));
      } catch {}
      return state;
    }

    case 'RESTART':
      return { ...initialState, phase: 'menu' };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef(null);

  // Game loop
  useEffect(() => {
    if (state.phase === 'playing' && state.speed > 0) {
      const ms = TICK_INTERVAL_MS / state.speed;
      intervalRef.current = setInterval(() => dispatch({ type: 'TICK' }), ms);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state.phase, state.speed]);

  // Keyboard shortcuts
  useEffect(() => {
    if (state.phase !== 'playing') return;
    const handler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          dispatch({ type: 'SET_SPEED', speed: state.speed === 0 ? 1 : 0 });
          break;
        case '1': dispatch({ type: 'SET_SPEED', speed: 1 }); break;
        case '2': dispatch({ type: 'SET_SPEED', speed: 2 }); break;
        case '3': dispatch({ type: 'SET_SPEED', speed: 5 }); break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [state.phase, state.speed]);

  const actions = {
    setPhase:         useCallback((phase) => dispatch({ type: 'SET_PHASE', phase }), []),
    setSpeed:         useCallback((speed) => dispatch({ type: 'SET_SPEED', speed }), []),
    setSidebarTab:    useCallback((tab) => dispatch({ type: 'SET_SIDEBAR_TAB', tab }), []),
    startGame:        useCallback(() => dispatch({ type: 'START_GAME' }), []),
    newGame:          useCallback(() => dispatch({ type: 'NEW_GAME' }), []),
    selectRegion:     useCallback((regionId) => dispatch({ type: 'SELECT_REGION', regionId }), []),
    buyRegion:        useCallback((regionId, cost) => dispatch({ type: 'BUY_REGION', regionId, cost }), []),
    buildRig:         useCallback((regionId) => dispatch({ type: 'BUILD_RIG', regionId }), []),
    hireCrew:         useCallback((regionId, count) => dispatch({ type: 'HIRE_CREW', regionId, count }), []),
    sellOil:          useCallback((amount) => dispatch({ type: 'SELL_OIL', amount }), []),
    acceptContract:   useCallback((contractId) => dispatch({ type: 'ACCEPT_CONTRACT', contractId }), []),
    declineContract:  useCallback((contractId) => dispatch({ type: 'DECLINE_CONTRACT', contractId }), []),
    upgradeStorage:   useCallback(() => dispatch({ type: 'UPGRADE_STORAGE' }), []),
    dismissToast:     useCallback((toastId) => dispatch({ type: 'DISMISS_TOAST', toastId }), []),
    saveGame:         useCallback(() => dispatch({ type: 'SAVE_GAME' }), []),
    restart:          useCallback(() => dispatch({ type: 'RESTART' }), []),
  };

  return (
    <GameContext.Provider value={{ state, actions }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
}
