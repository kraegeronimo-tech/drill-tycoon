import { EVENT_PROBABILITIES } from '../utils/constants';
import { REGION_ORDER } from './RegionData';

let eventIdCounter = 0;

const pickRegion = (ownedRegions) => {
  if (ownedRegions.length === 0) return null;
  return ownedRegions[Math.floor(Math.random() * ownedRegions.length)];
};

const EVENT_TEMPLATES = {
  war: {
    titles: ['Regional Conflict Erupts', 'Military Tensions Escalate', 'Armed Conflict in Oil Region'],
    priceRange: [0.008, 0.015],
    durationRange: [15, 45],
    severity: 'critical',
    color: '#EF4444',
    affectsRegions: ['persian_gulf', 'west_africa', 'venezuela'],
    productionModifier: -0.4,
  },
  opecCut: {
    titles: ['OPEC Announces Production Cut', 'OPEC+ Slashes Output', 'Cartel Tightens Supply'],
    priceRange: [0.005, 0.012],
    durationRange: [20, 60],
    severity: 'major',
    color: '#F59E0B',
    affectsRegions: ['persian_gulf'],
    productionModifier: 0,
  },
  opecIncrease: {
    titles: ['OPEC Boosts Production', 'OPEC+ Opens Taps', 'Cartel Floods Market'],
    priceRange: [-0.010, -0.005],
    durationRange: [20, 50],
    severity: 'major',
    color: '#3B82F6',
    affectsRegions: ['persian_gulf'],
    productionModifier: 0,
  },
  sanctions: {
    titles: ['New Sanctions Imposed', 'Trade Embargo Enacted', 'Export Restrictions Tighten'],
    priceRange: [0.003, 0.008],
    durationRange: [30, 90],
    severity: 'major',
    color: '#DC2626',
    affectsRegions: ['siberia', 'venezuela', 'persian_gulf'],
    productionModifier: -0.3,
  },
  hurricane: {
    titles: ['Hurricane Approaches Gulf', 'Category 4 Storm Warning', 'Tropical Storm Hits Platforms'],
    priceRange: [0.004, 0.008],
    durationRange: [5, 15],
    severity: 'moderate',
    color: '#06B6D4',
    affectsRegions: ['gulf_mexico'],
    productionModifier: -0.6,
  },
  pipelineSabotage: {
    titles: ['Pipeline Explosion Reported', 'Sabotage Disrupts Pipeline', 'Critical Pipeline Damaged'],
    priceRange: [0.003, 0.006],
    durationRange: [5, 20],
    severity: 'moderate',
    color: '#F97316',
    affectsRegions: null, // random owned
    productionModifier: -0.5,
  },
  envRegulation: {
    titles: ['New Environmental Regulations', 'Emission Standards Tightened', 'Green Policy Enacted'],
    priceRange: [-0.002, 0.002],
    durationRange: [30, 90],
    severity: 'minor',
    color: '#22C55E',
    affectsRegions: ['north_sea', 'arctic', 'permian'],
    productionModifier: -0.15,
  },
  newDiscovery: {
    titles: ['Major Oil Reserves Discovered', 'New Field Confirmed', 'Geological Survey Finds Oil'],
    priceRange: [-0.003, -0.001],
    durationRange: [10, 30],
    severity: 'moderate',
    color: '#A855F7',
    affectsRegions: null,
    productionModifier: 0.2,
  },
  globalRecession: {
    titles: ['Global Recession Fears Mount', 'Economic Downturn Deepens', 'Demand Destruction Accelerates'],
    priceRange: [-0.012, -0.006],
    durationRange: [30, 90],
    severity: 'critical',
    color: '#6B7280',
    affectsRegions: null,
    productionModifier: 0,
  },
  greenBreakthrough: {
    titles: ['Green Energy Breakthrough', 'Solar Efficiency Record', 'EV Adoption Surges'],
    priceRange: [-0.006, -0.003],
    durationRange: [20, 60],
    severity: 'major',
    color: '#10B981',
    affectsRegions: null,
    productionModifier: 0,
  },
  civilUnrest: {
    titles: ['Civil Unrest Erupts', 'Protests Disrupt Operations', 'Political Instability Grows'],
    priceRange: [0.002, 0.005],
    durationRange: [10, 30],
    severity: 'moderate',
    color: '#EF4444',
    affectsRegions: ['west_africa', 'venezuela', 'persian_gulf'],
    productionModifier: -0.35,
  },
  workerStrike: {
    titles: ['Workers Go On Strike', 'Labor Dispute Halts Production', 'Union Demands Shutdown'],
    priceRange: [0.001, 0.004],
    durationRange: [5, 15],
    severity: 'minor',
    color: '#F59E0B',
    affectsRegions: null,
    productionModifier: -0.8,
  },
  equipmentFailure: {
    titles: ['Equipment Malfunction', 'Rig Mechanical Failure', 'Platform Systems Down'],
    priceRange: [0.0, 0.002],
    durationRange: [3, 10],
    severity: 'minor',
    color: '#6B7280',
    affectsRegions: null,
    productionModifier: -0.5,
  },
  oilSpill: {
    titles: ['Major Oil Spill Reported', 'Environmental Disaster', 'Containment Efforts Underway'],
    priceRange: [0.002, 0.006],
    durationRange: [10, 30],
    severity: 'major',
    color: '#1E293B',
    affectsRegions: ['gulf_mexico', 'north_sea', 'west_africa'],
    productionModifier: -0.4,
    cashPenaltyRange: [20000, 100000],
  },
  // === WILD EVENTS ===
  alienInvasion: {
    titles: ['UFO Fleet Spotted Over Oil Fields', 'Alien Mothership Demands Earth\'s Oil', 'Extraterrestrial Resource Extraction Detected'],
    priceRange: [0.015, 0.030],
    durationRange: [10, 30],
    severity: 'critical',
    color: '#A855F7',
    affectsRegions: null,
    productionModifier: -0.7,
    cashPenaltyRange: [50000, 200000],
  },
  meteorStrike: {
    titles: ['Meteor Impacts Near Oil Field', 'Asteroid Fragment Strikes Region', 'Space Rock Devastates Infrastructure'],
    priceRange: [0.010, 0.025],
    durationRange: [15, 40],
    severity: 'critical',
    color: '#F97316',
    affectsRegions: null,
    productionModifier: -0.9,
    cashPenaltyRange: [100000, 500000],
  },
  kaijuAttack: {
    titles: ['Giant Creature Emerges From Ocean', 'Kaiju Destroys Offshore Platform', 'Sea Monster Attacks Oil Tankers'],
    priceRange: [0.012, 0.020],
    durationRange: [7, 20],
    severity: 'critical',
    color: '#DC2626',
    affectsRegions: ['gulf_mexico', 'north_sea', 'philippines', 'west_africa'],
    productionModifier: -0.8,
    cashPenaltyRange: [80000, 300000],
  },
  timeRift: {
    titles: ['Temporal Anomaly Detected at Drill Site', 'Time Rift Opens — Dinosaurs Spotted', 'Chrono-Disturbance Warps Production'],
    priceRange: [-0.020, 0.020],
    durationRange: [5, 15],
    severity: 'major',
    color: '#06B6D4',
    affectsRegions: null,
    productionModifier: 0.5, // could actually boost — prehistoric oil deposits
  },
  zombieOutbreak: {
    titles: ['Undead Workers Rise at Drill Site', 'Zombie Outbreak Quarantines Region', 'Infected Crew Evacuated From Platform'],
    priceRange: [0.005, 0.012],
    durationRange: [10, 25],
    severity: 'major',
    color: '#4ADE80',
    affectsRegions: null,
    productionModifier: -0.6,
    cashPenaltyRange: [30000, 150000],
  },
  undergroundCivilization: {
    titles: ['Subterranean City Discovered While Drilling', 'Ancient Underground Empire Makes Contact', 'Mole People Negotiate Oil Rights'],
    priceRange: [-0.008, -0.003],
    durationRange: [15, 45],
    severity: 'major',
    color: '#FBBF24',
    affectsRegions: null,
    productionModifier: 0.4, // they share their reserves
  },
  superTyphoon: {
    titles: ['Super Typhoon Devastates Pacific', 'Category 5 Typhoon Hits Southeast Asia', 'Record Storm Destroys Offshore Rigs'],
    priceRange: [0.005, 0.010],
    durationRange: [5, 15],
    severity: 'major',
    color: '#06B6D4',
    affectsRegions: ['philippines', 'gulf_mexico'],
    productionModifier: -0.7,
    cashPenaltyRange: [40000, 120000],
  },
  territorialDispute: {
    titles: ['South China Sea Standoff Escalates', 'Naval Blockade Disrupts Shipping', 'Maritime Territorial Conflict Erupts'],
    priceRange: [0.006, 0.014],
    durationRange: [15, 40],
    severity: 'major',
    color: '#EF4444',
    affectsRegions: ['philippines', 'persian_gulf'],
    productionModifier: -0.4,
  },
  oilGeyser: {
    titles: ['Massive Geyser Erupts — Free Oil!', 'Pressurized Reserve Bursts Open', 'Natural Oil Fountain Discovered'],
    priceRange: [-0.005, -0.002],
    durationRange: [5, 15],
    severity: 'moderate',
    color: '#F59E0B',
    affectsRegions: null,
    productionModifier: 1.0, // doubles output temporarily
  },
};

export function checkForEvents(ownedRegionIds, gameDay) {
  const events = [];

  for (const [type, prob] of Object.entries(EVENT_PROBABILITIES)) {
    if (Math.random() > prob) continue;

    const template = EVENT_TEMPLATES[type];
    if (!template) continue;

    const title = template.titles[Math.floor(Math.random() * template.titles.length)];
    const priceMod = template.priceRange[0] + Math.random() * (template.priceRange[1] - template.priceRange[0]);
    const duration = Math.floor(template.durationRange[0] + Math.random() * (template.durationRange[1] - template.durationRange[0]));

    // Determine affected region
    let affectedRegion = null;
    if (template.affectsRegions && template.productionModifier !== 0) {
      const candidates = template.affectsRegions.filter(r => ownedRegionIds.includes(r));
      affectedRegion = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : null;
    } else if (!template.affectsRegions && template.productionModifier !== 0) {
      affectedRegion = pickRegion(ownedRegionIds);
    }

    let cashPenalty = 0;
    if (template.cashPenaltyRange) {
      cashPenalty = template.cashPenaltyRange[0] + Math.random() * (template.cashPenaltyRange[1] - template.cashPenaltyRange[0]);
    }

    events.push({
      id: `evt_${++eventIdCounter}`,
      type,
      title,
      message: affectedRegion ? `${title} — affects ${affectedRegion.replace('_', ' ')}` : title,
      priceModifier: priceMod,
      productionModifier: template.productionModifier,
      affectedRegion,
      duration,
      remaining: duration,
      severity: template.severity,
      color: template.color,
      cashPenalty,
      gameDay,
    });
  }

  return events;
}

export function processActiveEvents(activeEvents) {
  const stillActive = [];
  let totalPriceModifier = 0;
  const regionModifiers = {};

  for (const event of activeEvents) {
    totalPriceModifier += event.priceModifier;

    if (event.affectedRegion && event.productionModifier) {
      regionModifiers[event.affectedRegion] = (regionModifiers[event.affectedRegion] || 0) + event.productionModifier;
    }

    const remaining = event.remaining - 1;
    if (remaining > 0) {
      stillActive.push({ ...event, remaining });
    }
  }

  return { stillActive, totalPriceModifier, regionModifiers };
}

export function resetEventEngine() {
  eventIdCounter = 0;
}
