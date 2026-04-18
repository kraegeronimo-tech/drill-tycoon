export function formatCash(amount) {
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(2)}M`;
  if (amount >= 1e3) return `$${(amount / 1e3).toFixed(1)}K`;
  return `$${amount.toFixed(0)}`;
}

export function formatCashFull(amount) {
  return '$' + Math.floor(amount).toLocaleString('en-US');
}

export function formatBarrels(amount) {
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(2)}M bbl`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(1)}K bbl`;
  return `${Math.floor(amount)} bbl`;
}

export function formatBarrelsShort(amount) {
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(1)}M`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(1)}K`;
  return `${Math.floor(amount)}`;
}

export function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

export function formatPriceChange(current, previous) {
  if (!previous || previous === 0) return { text: '+0.00%', positive: true };
  const change = ((current - previous) / previous) * 100;
  const positive = change >= 0;
  return {
    text: `${positive ? '+' : ''}${change.toFixed(2)}%`,
    positive,
  };
}

export function formatDay(day) {
  const year = Math.floor(day / 365) + 1;
  const dayOfYear = (day % 365) + 1;
  if (year > 1) return `Y${year} D${dayOfYear}`;
  return `Day ${dayOfYear}`;
}

export function formatRate(bblPerDay) {
  return `${Math.floor(bblPerDay)} bbl/day`;
}
