import { REGIONS } from './RegionData';
import {
  CREW_PER_RIG,
  RIG_MAINTENANCE_DAILY,
  CREW_WAGE_DAILY,
  STORAGE_COST_PER_BARREL_DAILY,
} from '../utils/constants';

// Calculate daily production for all owned regions
export function calculateDailyProduction(regions, regionModifiers = {}) {
  let totalProduction = 0;
  const breakdown = {};

  for (const [regionId, regionState] of Object.entries(regions)) {
    if (!regionState.owned || regionState.rigs === 0) continue;

    const regionDef = REGIONS[regionId];
    if (!regionDef) continue;

    // Crew efficiency: need CREW_PER_RIG crew per rig for 100%
    const requiredCrew = regionState.rigs * CREW_PER_RIG;
    const crewEfficiency = Math.min(regionState.crew / requiredCrew, 1.0);

    // Stability factor
    const stabilityFactor = regionDef.stability / 100;

    // Event modifier (negative reduces production)
    const eventMod = 1 + (regionModifiers[regionId] || 0);
    const effectiveMod = Math.max(eventMod, 0);

    const production = regionDef.baseYield * regionState.rigs * crewEfficiency * stabilityFactor * effectiveMod;
    breakdown[regionId] = Math.floor(production);
    totalProduction += production;
  }

  return { total: Math.floor(totalProduction), breakdown };
}

// Calculate daily operating expenses
export function calculateDailyExpenses(regions, oilStored) {
  let rigMaintenance = 0;
  let crewWages = 0;

  for (const regionState of Object.values(regions)) {
    if (!regionState.owned) continue;
    rigMaintenance += regionState.rigs * RIG_MAINTENANCE_DAILY;
    crewWages += regionState.crew * CREW_WAGE_DAILY;
  }

  const storageFees = oilStored * STORAGE_COST_PER_BARREL_DAILY;
  const total = rigMaintenance + crewWages + storageFees;

  return { rigMaintenance, crewWages, storageFees, total };
}

// Calculate total net worth
export function calculateNetWorth(cash, oilStored, oilPrice, regions) {
  let regionValue = 0;
  for (const [regionId, regionState] of Object.entries(regions)) {
    if (!regionState.owned) continue;
    const regionDef = REGIONS[regionId];
    if (!regionDef) continue;
    regionValue += regionDef.cost + regionState.rigs * 50000 * 0.8; // rigs depreciate 20%
  }

  return cash + (oilStored * oilPrice) + regionValue;
}
