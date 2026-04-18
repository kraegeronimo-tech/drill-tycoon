import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://udpfaiwbqndnboyapokn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Fo5hjgtMy-k-fzAl7PtMbA_5jCp8uIn';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TYCOON_PREFIXES = [
  'baron', 'mogul', 'sheikh', 'captain', 'drill', 'crude', 'petro',
  'wildcat', 'gusher', 'pipeline', 'derrick', 'offshore', 'refinery',
  'opec', 'tanker', 'barrel', 'rig', 'wellhead', 'slick', 'black_gold',
];
const TYCOON_SUFFIXES = [
  'king', 'boss', 'lord', 'magnate', 'tycoon', 'baron', 'titan',
  'shark', 'whale', 'driller', 'pumper', 'trader', 'empire', 'mogul',
];

export function generateTycoonName() {
  const prefix = TYCOON_PREFIXES[Math.floor(Math.random() * TYCOON_PREFIXES.length)];
  const suffix = TYCOON_SUFFIXES[Math.floor(Math.random() * TYCOON_SUFFIXES.length)];
  const num = Math.floor(Math.random() * 999);
  return `${prefix}_${suffix}_${num}`;
}

export async function submitScore(entry) {
  const { data, error } = await supabase
    .from('drill_leaderboard')
    .insert([{
      name: entry.name.slice(0, 24),
      peak_net_worth: Math.round(entry.peakNetWorth),
      days_survived: entry.daysSurvived,
      total_revenue: Math.round(entry.totalRevenue),
      total_expenses: Math.round(entry.totalExpenses),
      barrels_produced: Math.round(entry.barrelsProduced),
      barrels_sold: Math.round(entry.barrelsSold),
      contracts_completed: entry.contractsCompleted,
      regions_owned: entry.regionsOwned,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchLeaderboard({ limit = 50 } = {}) {
  const { data, error } = await supabase
    .from('drill_leaderboard')
    .select('*')
    .order('peak_net_worth', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}
