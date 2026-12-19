/**
 * How other players answered. Currently SIMULATED (see lib/simulate.js).
 * Backend version: SELECT answer_id, count(*) FROM submissions WHERE day = ? AND question = ? GROUP BY 1
 */
import { simulateQuestion } from '../lib/simulate.js';
import { getAcceptedAnswers } from '../lib/answers.js';

export const COMMUNITY_IS_SIMULATED = true;

/** @returns {Promise<{players:number,total:number,breakdown:{id,name,count,pct}[], countFor:(id)=>number}>} */
export async function getQuestionStats(dayKey, question, myAnswerId = null) {
  const sim = simulateQuestion(dayKey, question);
  const counts = { ...sim.counts };
  let total = sim.total;
  if (myAnswerId) { counts[myAnswerId] = (counts[myAnswerId] ?? 0) + 1; total += 1; }
  const names = new Map(getAcceptedAnswers(question).answers.map((a) => [a.id, a.name]));
  const breakdown = Object.entries(counts)
    .map(([id, count]) => ({ id, name: names.get(id) ?? id, count, pct: (count / total) * 100 }))
    .sort((a, b) => b.count - a.count);
  return { players: sim.players + (myAnswerId ? 1 : 0), total, breakdown, countFor: (id) => counts[id] ?? 0 };
}
