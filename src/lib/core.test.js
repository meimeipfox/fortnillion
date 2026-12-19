import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './normalize.js';
import { validateAnswer } from './validation.js';
import { getDailyChallenge } from './challenge.js';
import { challengeNumber, addDays, weekStart, isValidDayKey } from './daily.js';
import { scoreAnswer } from './scoring.js';
import { simulateQuestion } from './simulate.js';
import { QUESTIONS } from '../data/questions.js';
import { CATEGORIES } from '../data/answers.js';
import { getAcceptedAnswers } from './answers.js';
import { computeStreaks } from './stats.js';

const q = (id) => QUESTIONS.find((x) => x.id === id);

test('normalize', () => {
  assert.equal(normalize('  T.N.Tina! '), 'tntina');
  assert.equal(normalize('The Agency'), 'agency');
  assert.equal(normalize("Chonker's Speedway"), 'chonkersspeedway');
  assert.equal(normalize('Pokémon'), 'pokemon');
});

test('validation: exact, alias, case, typo, invalid, duplicate', () => {
  assert.equal(validateAnswer(q('skin'), 'peely').answer.name, 'Peely');
  assert.equal(validateAnswer(q('skin'), 'BANANA').answer.name, 'Peely');
  assert.equal(validateAnswer(q('poi'), 'tilted').answer.name, 'Tilted Towers');
  assert.equal(validateAnswer(q('poi'), 'tilted towrs').answer.name, 'Tilted Towers');
  assert.equal(validateAnswer(q('weapon'), 'scar').answer.name, 'Assault Rifle');
  assert.equal(validateAnswer(q('skin'), 'zzzz').status, 'invalid');
  assert.equal(validateAnswer(q('skin'), '').status, 'empty');
  assert.equal(validateAnswer(q('weapon-shotgun'), 'scar').status, 'invalid', 'tag filter');
  assert.equal(validateAnswer(q('boss'), 'Midas', ['midas']).status, 'duplicate');
});

test('no alias collides with another answer in the same question', () => {
  for (const question of QUESTIONS) {
    const seen = new Map();
    for (const a of getAcceptedAnswers(question).answers) {
      for (const k of a.keys) {
        if (seen.has(k) && seen.get(k) !== a.id) assert.fail(`${question.id}: "${k}" maps to ${seen.get(k)} and ${a.id}`);
        seen.set(k, a.id);
      }
    }
  }
});

test('every category used; every question has answers', () => {
  for (const question of QUESTIONS) {
    assert.ok(CATEGORIES[question.category], question.id);
    assert.ok(getAcceptedAnswers(question).answers.length >= 8, `${question.id} has few answers`);
  }
});

test('daily challenge is deterministic, 7 questions, unique groups', () => {
  const a = getDailyChallenge('2026-12-19');
  const b = getDailyChallenge('2026-12-19');
  assert.deepEqual(a.questions.map((x) => x.id), b.questions.map((x) => x.id));
  assert.equal(a.questions.length, 7);
  assert.equal(new Set(a.questions.map((x) => x.group)).size, 7);
  assert.notDeepEqual(a.questions.map((x) => x.id), getDailyChallenge('2026-12-20').questions.map((x) => x.id));
});

test('daily helpers', () => {
  assert.equal(challengeNumber('2026-12-19'), 1);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(weekStart('2026-12-19'), '2026-12-14'); // Saturday -> Monday
  assert.ok(isValidDayKey('2026-02-28'));
  assert.ok(!isValidDayKey('2026-02-30'));
});

test('scoring tiers', () => {
  assert.equal(scoreAnswer(3, 1000).points, 200);
  assert.equal(scoreAnswer(400, 1000).points, 10);
  assert.equal(scoreAnswer(30, 1000).points, 50);
  assert.equal(scoreAnswer(10, 1000).points, 100);
});

test('streaks', () => {
  const h = (keys) => Object.fromEntries(keys.map((k) => [k, { completed: true, score: 100 }]));
  assert.deepEqual(computeStreaks(h(['2026-12-17', '2026-12-18', '2026-12-19']), '2026-12-19'), { current: 3, longest: 3 });
  assert.deepEqual(computeStreaks(h(['2026-12-17', '2026-12-18']), '2026-12-19'), { current: 2, longest: 2 }, 'today not played yet keeps streak');
  assert.deepEqual(computeStreaks(h(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-17']), '2026-12-19'), { current: 0, longest: 3 });
});

test('simulation spread looks sane', () => {
  for (const id of ['skin', 'weapon', 'poi', 'vehicle']) {
    const sim = simulateQuestion('2026-12-19', q(id));
    const pcts = Object.values(sim.counts).map((c) => (c / sim.total) * 100).sort((x, y) => y - x);
    console.log(id, 'top%', pcts.slice(0, 5).map((p) => p.toFixed(1)).join(' '), '| answers', pcts.length, '| <1%:', pcts.filter((p) => p < 1).length);
    assert.ok(pcts[0] > 8 && pcts[0] < 45);
  }
});

import { suggestAnswers } from './suggest.js';
test('autocomplete: prefix only, min chars, alphabetical, excludes used', () => {
  assert.deepEqual(suggestAnswers(q('skin'), 'pe'), []);
  const s = suggestAnswers(q('skin'), 'pee').map((a) => a.name);
  assert.ok(s.includes('Peely'));
  const names = suggestAnswers(q('poi'), 'til').map((a) => a.name);
  assert.deepEqual(names, [...names].sort());
  assert.ok(!suggestAnswers(q('skin'), 'pee', ['peely']).some((a) => a.name === 'Peely'));
  assert.ok(suggestAnswers(q('poi'), 'towers').some((a) => a.name === 'Tilted Towers'), 'word-start match');
});
