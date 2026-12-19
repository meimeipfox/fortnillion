/** Prefix-only autocomplete over accepted answers. Alphabetical, so it never hints at rarity. */
import { getAcceptedAnswers } from './answers.js';
import { normalize } from './normalize.js';
import { AUTOCOMPLETE_MIN_CHARS, AUTOCOMPLETE_MAX } from '../config.js';

export function suggestAnswers(question, input, usedIdentities = [], { min = AUTOCOMPLETE_MIN_CHARS, max = AUTOCOMPLETE_MAX } = {}) {
  if (!min) return [];
  const key = normalize(input);
  if (key.length < min) return [];
  const used = new Set(usedIdentities);
  const words = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(normalize);
  return getAcceptedAnswers(question).answers
    .filter((a) => !used.has(a.identity))
    .filter((a) => a.keys.some((k) => k.startsWith(key)) || words(a.name).some((w) => w.startsWith(key)))
    .sort((x, y) => x.name.localeCompare(y.name))
    .slice(0, max);
}
