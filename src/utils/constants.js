// === Game Config ===
export const STARTING_CASH = 500000;
export const TICK_INTERVAL_MS = 1000;
export const STORAGE_BASE_CAPACITY = 10000;
export const STORAGE_UPGRADE_COST = 100000;
export const STORAGE_UPGRADE_AMOUNT = 10000;
export const RIG_COST = 50000;
export const CREW_COST = 5000;
export const CREW_PER_RIG = 5;
export const RIG_MAINTENANCE_DAILY = 500;
export const CREW_WAGE_DAILY = 200;
export const STORAGE_COST_PER_BARREL_DAILY = 0.50;
export const STARTING_OIL_PRICE = 72;
export const AUTOSAVE_INTERVAL = 30;
export const MAX_OFFLINE_DAYS = 365;
export const SAVE_KEY = 'drill_tycoon_save';

// === Oil Price Regimes ===
export const REGIMES = {
  boom:      { drift: 0.004,  volatility: 0.025 },
  stable:    { drift: 0.0005, volatility: 0.012 },
  recession: { drift: -0.003, volatility: 0.020 },
  crisis:    { drift: -0.008, volatility: 0.040 },
  recovery:  { drift: 0.003,  volatility: 0.018 },
};

export const REGIME_TRANSITIONS = {
  boom:      { boom: 0.20, stable: 0.60, recession: 0.15, crisis: 0.05, recovery: 0.00 },
  stable:    { boom: 0.20, stable: 0.50, recession: 0.15, crisis: 0.05, recovery: 0.10 },
  recession: { boom: 0.00, stable: 0.10, recession: 0.40, crisis: 0.20, recovery: 0.30 },
  crisis:    { boom: 0.00, stable: 0.00, recession: 0.40, crisis: 0.10, recovery: 0.50 },
  recovery:  { boom: 0.30, stable: 0.50, recession: 0.00, crisis: 0.00, recovery: 0.20 },
};

export const REGIME_SWITCH_PROBABILITY = 0.02;

// === Event Probabilities (per tick) ===
export const EVENT_PROBABILITIES = {
  war:              0.003,
  opecCut:          0.008,
  opecIncrease:     0.006,
  sanctions:        0.005,
  hurricane:        0.007,
  pipelineSabotage: 0.006,
  envRegulation:    0.004,
  newDiscovery:     0.005,
  globalRecession:  0.003,
  greenBreakthrough:0.002,
  civilUnrest:      0.008,
  workerStrike:     0.010,
  equipmentFailure: 0.012,
  oilSpill:         0.004,
  // Wild events
  alienInvasion:    0.001,
  meteorStrike:     0.001,
  kaijuAttack:      0.002,
  timeRift:         0.001,
  zombieOutbreak:   0.002,
  undergroundCivilization: 0.001,
  superTyphoon:     0.006,
  territorialDispute: 0.004,
  oilGeyser:        0.003,
};

// === Region Risk Colors ===
export const RISK_COLORS = {
  'Low':      '#22C55E',
  'Medium':   '#F59E0B',
  'High':     '#F97316',
  'Very High':'#EF4444',
  'Extreme':  '#DC2626',
};

// === Speed Labels ===
export const SPEED_OPTIONS = [
  { speed: 0, label: 'II', title: 'Pause' },
  { speed: 1, label: '1x', title: 'Normal' },
  { speed: 2, label: '2x', title: 'Fast' },
  { speed: 5, label: '5x', title: 'Turbo' },
];
