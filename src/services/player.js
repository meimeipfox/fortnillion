/** Local player profile. Becomes the Supabase auth user + profiles row later. */
import { storage } from './storage.js';

const ADJ = ['Storm', 'Loot', 'Turbo', 'Cracked', 'Sweaty', 'Default', 'Llama', 'Bush', 'Victory', 'Zone'];
const NOUN = ['Rider', 'Goblin', 'Camper', 'Builder', 'Dropper', 'Looter', 'Sniper', 'Rotator', 'Cranker', 'Knight'];

function randomName() {
  const r = (n) => Math.floor(Math.random() * n);
  return `${ADJ[r(ADJ.length)]}${NOUN[r(NOUN.length)]}${r(90) + 10}`;
}

export function getPlayer() {
  let p = storage.get('player');
  if (!p) {
    p = { id: crypto.randomUUID?.() ?? String(Date.now()), displayName: randomName(), createdAt: new Date().toISOString() };
    storage.set('player', p);
  }
  return p;
}

export function setDisplayName(name) {
  const clean = String(name).replace(/[^\w .-]/g, '').trim().slice(0, 20);
  if (clean.length < 2) return { ok: false, message: 'Use 2–20 letters, numbers, spaces, dots or dashes.' };
  const p = { ...getPlayer(), displayName: clean };
  storage.set('player', p);
  return { ok: true, player: p };
}
