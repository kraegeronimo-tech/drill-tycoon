import { REGIONS } from '../engine/RegionData';
import { CREW_PER_RIG, MAX_OFFLINE_DAYS } from '../utils/constants';

export function calculateOfflineProgress(savedState) {
  const lastSaveTime = savedState._saveTimestamp;
  if (!lastSaveTime) return null;

  const now = Date.now();
  const elapsedMs = now - lastSaveTime;
  const elapsedDays = Math.min(
    Math.floor(elapsedMs / 1000), // 1 tick = 1 second = 1 game day
    MAX_OFFLINE_DAYS
  );

  if (elapsedDays < 1) return null;

  // Production-only: no events, no price changes, no contracts
  let totalProduction = 0;
  let totalExpenses = 0;

  for (const [regionId, region] of Object.entries(savedState.regions)) {
    if (!region.owned || region.rigs === 0) continue;
    const def = REGIONS[regionId];
    if (!def) continue;

    const crewNeeded = region.rigs * CREW_PER_RIG;
    const efficiency = crewNeeded > 0 ? Math.min(region.crew / crewNeeded, 1.0) : 0;
    const dailyOutput = Math.floor(def.baseYield * region.rigs * efficiency * (def.stability / 100));
    totalProduction += dailyOutput * elapsedDays;

    // Expenses
    const rigCost = region.rigs * 500;
    const crewCost = region.crew * 200;
    totalExpenses += (rigCost + crewCost) * elapsedDays;
  }

  // Storage cost
  const avgStored = Math.min(savedState.oilStored + totalProduction / 2, savedState.storageCapacity);
  totalExpenses += avgStored * 0.50 * elapsedDays;

  // Cap production at storage capacity
  const newOilStored = Math.min(savedState.oilStored + totalProduction, savedState.storageCapacity);
  const actualProduction = newOilStored - savedState.oilStored;

  return {
    elapsedDays,
    production: Math.floor(actualProduction),
    expenses: Math.floor(totalExpenses),
    newOilStored: Math.floor(newOilStored),
    newCash: Math.max(savedState.cash - totalExpenses, -50000),
    newGameDay: savedState.gameDay + elapsedDays,
  };
}
