/**
 * Central, tweakable game configuration.
 */

// Day #1. Challenge numbers count up from here (UTC).
export const LAUNCH_DATE = '2026-12-19';

export const QUESTIONS_PER_DAY = 7;

/**
 * Rarity tiers, checked top to bottom: the first tier whose `maxPct` is >= the
 * share of players who gave that answer wins. Edit points / thresholds freely.
 * Colours follow the familiar loot-rarity ladder.
 */
export const RARITY_TIERS = [
  { id: 'legendary', label: 'Legendary', blurb: 'Extremely rare', maxPct: 0.5, points: 200, color: '#ffb627', emoji: '🟨' },
  { id: 'epic', label: 'Epic', blurb: 'Rare', maxPct: 1.5, points: 100, color: '#d94bf0', emoji: '🟪' },
  { id: 'rare', label: 'Rare', blurb: 'Uncommon', maxPct: 4, points: 50, color: '#2f8cff', emoji: '🟦' },
  { id: 'uncommon', label: 'Uncommon', blurb: 'Fairly common', maxPct: 10, points: 25, color: '#5fd35b', emoji: '🟩' },
  { id: 'common', label: 'Common', blurb: 'Very common', maxPct: 100, points: 10, color: '#a7b0c8', emoji: '⬜' },
];

export const SKIPPED_EMOJI = '⬛';

/**
 * When true, results only show "locked in" answers until the day ends (00:00 UTC),
 * then reveal rarity and points. When false, rarity is shown right after finishing
 * as a live estimate that finalises at reset. Rarity is never shown mid-game either way.
 */
export const HIDE_RARITY_UNTIL_DAY_END = false;

/**
 * Demo players on leaderboards, clearly badged. Never enable in production with a real backend.
 * VITE_SAMPLE_DATA=true|false overrides; otherwise on in dev, off in builds.
 */
const flag = import.meta.env?.VITE_SAMPLE_DATA;
export const SAMPLE_DATA = flag === 'true' ? true : flag === 'false' ? false : Boolean(import.meta.env?.DEV);

// Allow ?day=YYYY-MM-DD in dev to test other days.
export const ALLOW_DAY_OVERRIDE = Boolean(import.meta.env?.DEV);

export const SITE_NAME = 'Fortnillion';
// Public contact address for the privacy page (ad networks require one). Set VITE_CONTACT_EMAIL.
export const CONTACT_EMAIL = import.meta.env?.VITE_CONTACT_EMAIL || '';

/**
 * Autocomplete on the answer input. Suggestions only match the START of a name/alias,
 * appear after this many characters, and are sorted alphabetically (never by popularity,
 * which would leak rarity). Set to 0 to turn autocomplete off.
 */
export const AUTOCOMPLETE_MIN_CHARS = 3;
export const AUTOCOMPLETE_MAX = 5;
