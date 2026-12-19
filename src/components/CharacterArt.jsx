import { useState } from 'react';
import { getArtwork } from '../data/artwork.js';
import { metaFor } from '../data/categoryMeta.js';
import CategoryIcon from './art/CategoryIcon.jsx';

/**
 * Reusable cosmetic-style artwork tile.
 *
 * Props:
 *  - answerId   registry key (looks up licensed image in data/artwork.js)
 *  - src        explicit image URL (overrides registry)
 *  - name       character/item name (alt text, placeholder caption)
 *  - category   category key (placeholder icon + accent)
 *  - rarity     optional tier object from config ({ color, label }) → frame colour
 *  - size       'xs' | 'sm' | 'md' | 'lg' | 'fill'
 *  - showName   render the name strip
 *
 *  - align      'center' | 'top' (placeholder icon position, leaves room for text below)
 *
 * Falls back to an original placeholder when no image exists or it fails to load.
 */
const SIZES = { xs: 'h-10 w-10 rounded-lg', sm: 'h-14 w-14 rounded-xl', md: 'h-28 w-24 rounded-xl', lg: 'h-64 w-48 rounded-2xl', fill: 'h-full w-full' };

export default function CharacterArt({ answerId, src, name, category, rarity, size = 'md', showName = false, align = 'center', className = '' }) {
  const art = src ? { src, transparent: true } : getArtwork(answerId);
  const [failed, setFailed] = useState(false);
  const color = rarity?.color ?? metaFor(category).accent;
  const hasImage = art?.src && !failed;
  const tiny = size === 'xs' || size === 'sm';

  return (
    <figure
      className={`group/art relative isolate overflow-hidden ${SIZES[size]} ${className}`}
      style={{
        background: `radial-gradient(80% 65% at 50% 40%, color-mix(in srgb, ${color} 42%, transparent), transparent 72%), linear-gradient(180deg, color-mix(in srgb, ${color} 26%, #111a35), #0b1228)`,
        boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${color} 40%, transparent)`,
      }}
    >
      {/* diagonal texture */}
      <span aria-hidden className="absolute inset-0 -z-10 opacity-60" style={{ background: 'repeating-linear-gradient(135deg, rgb(255 255 255 / .05) 0 2px, transparent 2px 12px)' }} />

      {hasImage ? (
        <img
          src={art.src}
          alt={name ?? ''}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover/art:scale-[1.06] ${art.transparent ? 'object-contain object-bottom' : 'object-cover'}`}
        />
      ) : (
        <div className={`absolute inset-0 grid justify-items-center ${align === 'top' ? 'content-start pt-[12%]' : 'place-items-center'}`} role="img" aria-label={name ? `${name} (artwork placeholder)` : 'Artwork placeholder'}>
          <CategoryIcon
            category={category}
            className={`${tiny ? 'h-[58%] w-[58%]' : 'h-[46%] w-[46%]'} text-white/90 drop-shadow-[0_8px_14px_rgb(0_0_0/0.45)] transition-transform duration-500 ease-out group-hover/art:scale-110 group-hover/art:-rotate-3`}
          />
        </div>
      )}

      {/* bottom shade for legibility */}
      {!tiny && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />}

      {showName && name && !tiny && (
        <figcaption className="absolute inset-x-0 bottom-0 truncate px-2.5 pb-2 font-display text-lg font-extrabold uppercase italic leading-tight">{name}</figcaption>
      )}
      {rarity && !tiny && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1" style={{ background: color }} />}
    </figure>
  );
}
