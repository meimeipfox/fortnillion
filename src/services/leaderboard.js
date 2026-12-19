/**
 * Leaderboards. Real data today = only your own local scores.
 * With SAMPLE_DATA on, clearly-badged demo players are mixed in so the UI can be
 * evaluated. Backend version: query a `daily_scores` table written by the server.
 */
import { SAMPLE_DATA, LAUNCH_DATE } from '../config.js';
import { seededRng } from '../lib/rng.js';
import { addDays, diffDays, weekStart } from '../lib/daily.js';
import { simulatedPlayerCount } from '../lib/simulate.js';
import { getHistory } from './game.js';
import { getPlayer } from './player.js';

const DEMO_NAMES = [
  'NoScopeNova', 'BusDriverBen', 'TiltedTitan', 'ChugJugChamp', 'LlamaWhisperer', 'ZoneWarden', 'PumpPrincess',
  'CrankKing', 'SlurpSurfer', 'BoogieBomber', 'StormSurgeon', 'RiftRunner', 'LootLaker', 'VictoryVibe',
  'MidasTouchless', 'BananaBandit', 'GliderGhost', 'TacticalTaco', 'BushCamperPro', 'DefaultDancer',
  'ShieldPopper', 'RotateOrDie', 'ColdDropCarl', 'HighGroundHana', 'SweatySandsSam', 'FloppaFisher',
  'BattleBusBetty', 'MythicMarlo', 'PickaxePete', 'SupplyDropSue', 'EditCourseEd', 'GoldScarGabe',
  'SalSprings', 'ParadisePam', 'QuadCrashQuinn', 'BoomBowBo', 'ShockwaveSol', 'PortaFortPaz',
  'KineticKai', 'ThermalTheo', 'ZipLineZoe', 'CampfireCleo', 'ArmoredArlo', 'MechMaya', 'HarpoonHal',
];

const ADJ = ['Storm', 'Loot', 'Turbo', 'Cracked', 'Sweaty', 'Cozy', 'Llama', 'Bush', 'Victory', 'Zone', 'Neon', 'Shadow', 'Mythic', 'Rift', 'Glider', 'Pixel', 'Frosty', 'Lucky', 'Rogue', 'Nova'];
const NOUN = ['Rider', 'Goblin', 'Camper', 'Builder', 'Dropper', 'Looter', 'Sniper', 'Rotator', 'Cranker', 'Knight', 'Fox', 'Wizard', 'Ranger', 'Pilot', 'Hunter', 'Racer', 'Ninja', 'Bandit', 'Viking', 'Comet'];
const POPULATION = 2600; // sample-mode player base; ~900–2500 of them play each day

function demoName(i) {
  if (i < DEMO_NAMES.length) return DEMO_NAMES[i];
  const r = seededRng(`name:${i}`);
  return `${ADJ[Math.floor(r() * ADJ.length)]}${NOUN[Math.floor(r() * NOUN.length)]}${Math.floor(r() * 900) + 10}`;
}

// Tier mix for a typical demo answer: [cumulative probability, points]
const MIX = [[0.03, 0], [0.47, 10], [0.73, 25], [0.87, 50], [0.95, 100], [1, 200]];

/** Score of every sample player who played on `dayKey`: Map<index, score>. Cached per day. */
const dayCache = new Map();
function demoDay(dayKey) {
  if (dayCache.has(dayKey)) return dayCache.get(dayKey);
  const share = simulatedPlayerCount(dayKey) / POPULATION;
  const scores = new Map();
  for (let i = 0; i < POPULATION; i++) {
    const r = seededRng(`lb:${i}:${dayKey}`);
    if (r() > share) continue;
    let s = 0;
    for (let k = 0; k < 7; k++) { const x = r(); s += MIX.find(([p]) => x <= p)[1]; }
    scores.set(i, s);
  }
  dayCache.set(dayKey, scores);
  return scores;
}

function daysForPeriod(period, today) {
  const start = period === 'daily' ? today : period === 'weekly' ? weekStart(today) : LAUNCH_DATE;
  const n = Math.max(0, diffDays(today, start));
  return Array.from({ length: n + 1 }, (_, i) => addDays(start, i));
}

/**
 * @param {'daily'|'weekly'|'alltime'} period
 * @returns {Promise<{entries:{rank,name,score,games,isYou,isDemo}[], you:object|null, sample:boolean, players:number|null}>}
 */
export async function getLeaderboard(period, today) {
  const days = daysForPeriod(period, today);
  const history = getHistory();
  const me = getPlayer();
  const totals = new Map();

  const add = (id, name, score, isYou, isDemo) => {
    const t = totals.get(id) ?? { name, score: 0, games: 0, isYou, isDemo };
    t.score += score;
    t.games += 1;
    totals.set(id, t);
  };

  for (const d of days) {
    if (history[d]?.completed) add(me.id, me.displayName, history[d].score, true, false);
    if (SAMPLE_DATA) for (const [i, sc] of demoDay(d)) add(`demo:${i}`, demoName(i), sc, false, true);
  }

  const entries = [...totals.values()]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((e, i, arr) => ({ ...e, rank: i > 0 && arr[i - 1].score === e.score ? null : i + 1 }));
  // fill tied ranks
  entries.forEach((e, i) => { if (e.rank == null) e.rank = entries[i - 1].rank; });

  return {
    entries,
    you: entries.find((e) => e.isYou) ?? null,
    sample: SAMPLE_DATA,
    players: totals.size,
  };
}

/** Your placement among everyone who played `dayKey` (sample population in sample mode). */
export async function getDailyRank(dayKey, score) {
  if (!SAMPLE_DATA) return null;
  let above = 0;
  const day = demoDay(dayKey);
  for (const s of day.values()) if (s > score) above++;
  const players = day.size + 1;
  return { rank: above + 1, players, topPct: ((above + 1) / players) * 100 };
}
