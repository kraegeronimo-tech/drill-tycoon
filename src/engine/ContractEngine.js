let contractIdCounter = 0;

const BUYER_NAMES = [
  'PetroChina Corp', 'ExxonMobil Trading', 'Shell Global', 'TotalEnergies',
  'Chevron Supply', 'BP Commodities', 'Saudi Aramco', 'Sinopec Group',
  'Indian Oil Corp', 'Repsol Trading', 'Eni SpA', 'ConocoPhillips',
  'Valero Energy', 'Marathon Petroleum', 'Lukoil International',
  'Reliance Industries', 'ADNOC Trading', 'Gazprom Neft', 'CNOOC Ltd',
  'Phillips 66', 'Vitol Group', 'Trafigura', 'Glencore Energy',
  'Mercuria Energy', 'Gunvor Group',
];

function pickBuyer() {
  return BUYER_NAMES[Math.floor(Math.random() * BUYER_NAMES.length)];
}

function generateSpotContract(oilPrice, gameDay) {
  // Buy X barrels now at a price near market
  const premiumPct = -0.03 + Math.random() * 0.10; // -3% to +7% of market
  const price = oilPrice * (1 + premiumPct);
  const barrels = Math.floor(200 + Math.random() * 1800);
  const buyer = pickBuyer();
  return {
    id: `contract_${++contractIdCounter}`,
    type: 'spot',
    buyer,
    title: `Spot Buy — ${buyer}`,
    description: `Purchase ${barrels.toLocaleString()} bbl at ${premiumPct >= 0 ? '+' : ''}${(premiumPct * 100).toFixed(1)}% market price`,
    barrels,
    pricePerBarrel: price,
    totalValue: barrels * price,
    premiumPct,
    expiresOn: gameDay + 5 + Math.floor(Math.random() * 10),
    generatedOn: gameDay,
  };
}

function generateForwardContract(oilPrice, gameDay) {
  // Deliver X barrels in N days at locked price
  const deliveryDays = 20 + Math.floor(Math.random() * 40);
  const premiumPct = 0.02 + Math.random() * 0.12; // +2% to +14% premium for locking in
  const price = oilPrice * (1 + premiumPct);
  const barrels = Math.floor(500 + Math.random() * 3000);
  const buyer = pickBuyer();
  return {
    id: `contract_${++contractIdCounter}`,
    type: 'forward',
    buyer,
    title: `Forward Sell — ${buyer}`,
    description: `Deliver ${barrels.toLocaleString()} bbl in ${deliveryDays} days at $${price.toFixed(2)}/bbl`,
    barrels,
    pricePerBarrel: price,
    totalValue: barrels * price,
    premiumPct,
    deliveryDay: gameDay + deliveryDays,
    expiresOn: gameDay + 8,
    generatedOn: gameDay,
    penalty: Math.floor(barrels * oilPrice * 0.15), // 15% penalty for breach
  };
}

function generateBulkContract(oilPrice, gameDay) {
  // Buy ALL your stock at discount
  const discountPct = 0.02 + Math.random() * 0.06; // 2-8% below market
  const price = oilPrice * (1 - discountPct);
  const buyer = pickBuyer();
  return {
    id: `contract_${++contractIdCounter}`,
    type: 'bulk',
    buyer,
    title: `Bulk Purchase — ${buyer}`,
    description: `Buy all stored oil at ${(discountPct * 100).toFixed(1)}% below market ($${price.toFixed(2)}/bbl)`,
    barrels: null, // all stored
    pricePerBarrel: price,
    discountPct,
    expiresOn: gameDay + 3,
    generatedOn: gameDay,
  };
}

function generatePremiumContract(oilPrice, gameDay) {
  // Deliver X bbl/day for N days at premium price
  const days = 15 + Math.floor(Math.random() * 30);
  const dailyBarrels = 50 + Math.floor(Math.random() * 200);
  const premiumPct = 0.05 + Math.random() * 0.15; // 5-20% premium
  const price = oilPrice * (1 + premiumPct);
  const buyer = pickBuyer();
  return {
    id: `contract_${++contractIdCounter}`,
    type: 'premium',
    buyer,
    title: `Supply Contract — ${buyer}`,
    description: `Deliver ${dailyBarrels} bbl/day for ${days} days at $${price.toFixed(2)}/bbl (+${(premiumPct * 100).toFixed(0)}%)`,
    dailyBarrels,
    durationDays: days,
    pricePerBarrel: price,
    totalValue: dailyBarrels * days * price,
    premiumPct,
    expiresOn: gameDay + 6,
    generatedOn: gameDay,
    penalty: Math.floor(dailyBarrels * days * oilPrice * 0.10), // 10% penalty for breach
  };
}

export function maybeGenerateContract(oilPrice, gameDay, existingContracts) {
  // Don't exceed 3 pending contracts
  if (existingContracts.length >= 3) return null;

  // ~5% chance per tick to generate a contract
  if (Math.random() > 0.05) return null;

  const roll = Math.random();
  if (roll < 0.30) return generateSpotContract(oilPrice, gameDay);
  if (roll < 0.55) return generateForwardContract(oilPrice, gameDay);
  if (roll < 0.75) return generateBulkContract(oilPrice, gameDay);
  return generatePremiumContract(oilPrice, gameDay);
}

export function processActiveContracts(activeContracts, oilStored, oilPrice, gameDay) {
  let barrelsDelta = 0;
  let cashDelta = 0;
  let penaltyDelta = 0;
  const stillActive = [];
  const completedContracts = [];
  const breachedContracts = [];

  for (const contract of activeContracts) {
    if (contract.type === 'forward') {
      if (gameDay >= contract.deliveryDay) {
        // Delivery day — fulfill or breach
        if (oilStored + barrelsDelta >= contract.barrels) {
          barrelsDelta -= contract.barrels;
          cashDelta += contract.barrels * contract.pricePerBarrel;
          completedContracts.push(contract);
        } else {
          penaltyDelta += contract.penalty;
          breachedContracts.push(contract);
        }
      } else {
        stillActive.push(contract);
      }
    } else if (contract.type === 'premium') {
      const daysComplete = (contract.daysFulfilled || 0) + 1;
      if (oilStored + barrelsDelta >= contract.dailyBarrels) {
        barrelsDelta -= contract.dailyBarrels;
        cashDelta += contract.dailyBarrels * contract.pricePerBarrel;
        if (daysComplete >= contract.durationDays) {
          completedContracts.push(contract);
        } else {
          stillActive.push({ ...contract, daysFulfilled: daysComplete });
        }
      } else {
        // Can't fulfill today — breach
        penaltyDelta += contract.penalty;
        breachedContracts.push(contract);
      }
    }
  }

  return { barrelsDelta, cashDelta, penaltyDelta, stillActive, completedContracts, breachedContracts };
}

export function resetContractEngine() {
  contractIdCounter = 0;
}
