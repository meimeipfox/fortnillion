/**
 * Question bank. Each daily challenge draws 7 of these.
 *
 *  - id:       stable identifier (stored with submissions, so never change it once live)
 *  - category: key into CATEGORIES in answers.js
 *  - tag:      optional, restricts accepted answers to entries carrying this tag
 *  - group:    questions sharing a group never appear on the same day
 *              (stops "Name a skin" and "Name a crossover skin" landing together)
 *  - prompt / hint: what the player sees
 */
export const QUESTIONS = [
  { id: 'skin', category: 'skins', group: 'skins', prompt: 'Name a Fortnite skin', hint: 'Any Epic-original outfit' },
  { id: 'collab', category: 'collabs', group: 'skins', prompt: 'Name a crossover skin', hint: 'Movies, music, anime, sports, other games' },
  { id: 'collab-marvel', category: 'collabs', tag: 'marvel', group: 'skins', prompt: 'Name a Marvel skin', hint: 'Heroes and villains from the Marvel universe' },

  { id: 'weapon', category: 'weapons', group: 'weapons', prompt: 'Name a Fortnite weapon', hint: 'Anything that shoots, swings or explodes' },
  { id: 'weapon-shotgun', category: 'weapons', tag: 'shotgun', group: 'weapons', prompt: 'Name a shotgun', hint: 'Every season has had at least one' },
  { id: 'weapon-ar', category: 'weapons', tag: 'ar', group: 'weapons', prompt: 'Name an assault rifle', hint: 'ARs, LMGs and miniguns count' },
  { id: 'weapon-sniper', category: 'weapons', tag: 'sniper', group: 'weapons', prompt: 'Name a sniper rifle', hint: 'Long range only' },
  { id: 'weapon-smg', category: 'weapons', tag: 'smg', group: 'weapons', prompt: 'Name an SMG', hint: 'Submachine guns, drum guns' },

  { id: 'poi', category: 'pois', group: 'pois', prompt: 'Name a Fortnite POI', hint: 'Any named location, any chapter' },
  { id: 'poi-c1', category: 'pois', tag: 'c1', group: 'pois', prompt: 'Name a Chapter 1 location', hint: 'The original island' },
  { id: 'poi-c2', category: 'pois', tag: 'c2', group: 'pois', prompt: 'Name a Chapter 2 location', hint: 'The island that came after the black hole' },

  { id: 'boss', category: 'bosses', group: 'bosses', prompt: 'Name a Fortnite boss', hint: 'NPC bosses who drop Mythics or medallions' },
  { id: 'vehicle', category: 'vehicles', group: 'vehicles', prompt: 'Name a Fortnite vehicle', hint: 'Driven, flown, ridden or sailed' },
  { id: 'healing', category: 'healing', group: 'items', prompt: 'Name a healing or shield item', hint: 'Consumables and forageables' },
  { id: 'utility', category: 'utility', group: 'items', prompt: 'Name a utility item or throwable', hint: 'Mobility, traps, grenades' },
  { id: 'emote', category: 'emotes', group: 'emotes', prompt: 'Name a Fortnite emote', hint: 'Dances and gestures' },
  { id: 'lore', category: 'lore', group: 'lore', prompt: 'Name a Fortnite lore character', hint: 'People who matter to the storyline' },
  { id: 'creature', category: 'creatures', group: 'creatures', prompt: 'Name a creature or wildlife', hint: 'Animals, monsters and hostile NPC types' },
  { id: 'event', category: 'events', group: 'events', prompt: 'Name a Fortnite live event', hint: 'One-time in-game events and concerts' },
];
