import { REGIMES, REGIME_TRANSITIONS, REGIME_SWITCH_PROBABILITY, STARTING_OIL_PRICE } from '../utils/constants';

function gaussianRandom() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function pickNextRegime(currentRegime) {
  const transitions = REGIME_TRANSITIONS[currentRegime];
  const roll = Math.random();
  let cumulative = 0;
  for (const [regime, prob] of Object.entries(transitions)) {
    cumulative += prob;
    if (roll <= cumulative) return regime;
  }
  return 'stable';
}

// Update oil price for one game day. Simulates 4 intra-day movements for OHLC.
export function updateOilPrice(state, eventModifier = 0) {
  let { price, regime, regimeTicksRemaining } = state;

  // Regime switching
  regimeTicksRemaining--;
  if (regimeTicksRemaining <= 0 || Math.random() < REGIME_SWITCH_PROBABILITY) {
    regime = pickNextRegime(regime);
    regimeTicksRemaining = 20 + Math.floor(Math.random() * 40);
  }

  const config = REGIMES[regime];
  const open = price;
  let high = price;
  let low = price;
  let current = price;

  // 4 intra-day price steps
  for (let i = 0; i < 4; i++) {
    const drift = config.drift * 0.25;
    const noise = gaussianRandom() * config.volatility * 0.015;
    const effect = eventModifier * 0.25;
    current = current * (1 + drift + noise + effect);
    current = Math.max(current, 8);
    current = Math.min(current, 280);
    high = Math.max(high, current);
    low = Math.min(low, current);
  }

  return {
    price: current,
    previousPrice: price,
    regime,
    regimeTicksRemaining,
    candle: { open, high, low, close: current },
  };
}

export function createInitialPriceState() {
  return {
    price: STARTING_OIL_PRICE,
    previousPrice: STARTING_OIL_PRICE,
    regime: 'stable',
    regimeTicksRemaining: 30 + Math.floor(Math.random() * 30),
  };
}
