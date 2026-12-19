/**
 * ARTWORK REGISTRY: kept separate from the UI so images can be added or swapped freely.
 *
 * Only add images you have permission to use (your own, licensed, or covered by the
 * rights-holder's written terms). Note: Epic's Fan Content Policy does not by itself grant
 * rights for commercial/ad-supported use. Get confirmation before publishing their art.
 *
 * How to add one:
 *   1. Put the file in /public/art/ (PNG/WebP, transparent background, ~512px tall).
 *   2. Add an entry keyed by answer id ("category:normalizedname", e.g. "skins:peely";
 *      ids are listed by `node scripts/list-answer-ids.js`).
 *
 *   'skins:peely': { src: '/art/peely.webp', transparent: true, credit: 'Source / licence' },
 *
 * Anything without an entry renders the original placeholder in <CharacterArt>.
 */
export const ARTWORK = {
  // (empty until licensed artwork is added)
};

export function getArtwork(answerId) {
  return (answerId && ARTWORK[answerId]) || null;
}
