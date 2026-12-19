/** Lookup of accepted answers for a question (category + optional tag). */
import { CATEGORIES } from '../data/answers.js';
import { normalize } from './normalize.js';

const slug = (s) => normalize(s);
const cache = new Map();

export function getAcceptedAnswers(question) {
  const key = `${question.category}|${question.tag ?? ''}`;
  if (cache.has(key)) return cache.get(key);
  const cat = CATEGORIES[question.category];
  if (!cat) throw new Error(`Unknown category ${question.category}`);
  const answers = cat.answers
    .filter((a) => !question.tag || a.tags.includes(question.tag))
    .map((a) => ({
      ...a,
      id: `${question.category}:${slug(a.name)}`,
      // Identity across categories, used for "already used today" checks.
      identity: slug(a.name),
      keys: [...new Set([a.name, ...a.aliases].map(normalize).filter(Boolean))],
    }));
  const index = new Map();
  for (const ans of answers) for (const k of ans.keys) if (!index.has(k)) index.set(k, ans);
  const entry = { answers, index };
  cache.set(key, entry);
  return entry;
}

export function findAnswerById(question, id) {
  return getAcceptedAnswers(question).answers.find((a) => a.id === id) ?? null;
}
