// Prints every answer id, for filling in src/data/artwork.js.  Usage: node scripts/list-answer-ids.js [category]
import { CATEGORIES } from '../src/data/answers.js';
import { normalize } from '../src/lib/normalize.js';
const only = process.argv[2];
for (const [cat, { answers }] of Object.entries(CATEGORIES)) {
  if (only && cat !== only) continue;
  for (const a of answers) console.log(`${cat}:${normalize(a.name)}\t${a.name}`);
}
