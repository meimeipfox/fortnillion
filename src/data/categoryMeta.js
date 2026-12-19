/**
 * Presentation metadata per category: accent colour, short label, and which answer's
 * artwork (if licensed) represents the category on cards.
 */
export const CATEGORY_META = {
  skins: { title: 'Skin', accent: '#36bfff', featured: 'skins:jonesy' },
  collabs: { title: 'Crossover', accent: '#ff5d73', featured: 'collabs:spiderman' },
  weapons: { title: 'Weapon', accent: '#ffd34e', featured: 'weapons:pumpshotgun' },
  pois: { title: 'Location', accent: '#4ade80', featured: 'pois:tiltedtowers' },
  bosses: { title: 'Boss', accent: '#ffb627', featured: 'bosses:midas' },
  vehicles: { title: 'Vehicle', accent: '#36bfff', featured: 'vehicles:battlebus' },
  healing: { title: 'Healing', accent: '#4ade80', featured: 'healing:chugjug' },
  utility: { title: 'Utility', accent: '#9165ff', featured: 'utility:launchpad' },
  emotes: { title: 'Emote', accent: '#ff7ad9', featured: 'emotes:floss' },
  lore: { title: 'Lore', accent: '#9165ff', featured: 'lore:visitor' },
  creatures: { title: 'Creature', accent: '#4ade80', featured: 'creatures:wolf' },
  events: { title: 'Live event', accent: '#ffd34e', featured: 'events:end' },
};

export const metaFor = (category) => CATEGORY_META[category] ?? { title: category, accent: '#36bfff', featured: null };
