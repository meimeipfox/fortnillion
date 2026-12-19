/**
 * Answer validation: case/punctuation-insensitive, alias-aware, small typo tolerance,
 * and duplicate prevention across the day's questions.
 *
 * Pure function: the server can run exactly this to re-validate submissions.
 */
import { getAcceptedAnswers } from './answers.js';
import { normalize, levenshtein, typoAllowance } from './normalize.js';

/**
 * @param question     question object from the bank
 * @param input        raw user text
 * @param usedIdentities  identities of answers already accepted today (Set or array)
 * @returns {{status:'accepted', answer} | {status:'invalid'|'duplicate'|'empty', message}}
 */
export function validateAnswer(question, input, usedIdentities = []) {
  const key = normalize(input);
  if (!key) return { status: 'empty', message: 'Type an answer first.' };

  const { answers, index } = getAcceptedAnswers(question);
  let match = index.get(key) ?? null;

  if (!match) {
    const max = typoAllowance(key.length);
    if (max > 0) {
      let best = null;
      let bestDist = max + 1;
      let tie = false;
      for (const ans of answers) {
        for (const k of ans.keys) {
          if (k.length < 4) continue;
          const d = levenshtein(key, k, max);
          if (d < bestDist) { best = ans; bestDist = d; tie = false; }
          else if (d === bestDist && best && best.id !== ans.id) tie = true;
        }
      }
      if (best && bestDist <= max && !tie) match = best;
    }
  }

  if (!match) return { status: 'invalid', message: 'Not on our list for this question.' };

  const used = usedIdentities instanceof Set ? usedIdentities : new Set(usedIdentities);
  if (used.has(match.identity)) {
    return { status: 'duplicate', message: `You've already used ${match.name} today.` };
  }
  return { status: 'accepted', answer: match };
}
