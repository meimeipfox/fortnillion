/** Original, generic category icons (filled, two-tone). */
const P = {
  skins: (
    <>
      <path d="M32 6c-12 0-20 8-20 20v8c0 6 3 10 8 12l2 10h20l2-10c5-2 8-6 8-12v-8C52 14 44 6 32 6z" fill="currentColor" />
      <path d="M18 26c4-3 9-4 14-4s10 1 14 4v6c-4 2-9 3-14 3s-10-1-14-3z" fill="#0a1030" opacity="0.85" />
      <path d="M22 28h8M34 28h8" stroke="#33b8ff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  weapons: (
    <>
      <path d="M6 24h38l6-6h8v10h-6v6H30l-4 4v14H14l2-14H6z" fill="currentColor" />
      <rect x="10" y="27" width="22" height="4" rx="2" fill="#0a1030" opacity="0.5" />
    </>
  ),
  pois: (
    <>
      <path d="M32 4c-10 0-18 8-18 18 0 14 18 32 18 32s18-18 18-32c0-10-8-18-18-18z" fill="currentColor" />
      <circle cx="32" cy="22" r="7" fill="#0a1030" opacity="0.8" />
      <ellipse cx="32" cy="58" rx="16" ry="3" fill="currentColor" opacity="0.35" />
    </>
  ),
  bosses: (
    <>
      <path d="M10 22l10 8 12-16 12 16 10-8-4 26H14z" fill="currentColor" />
      <rect x="14" y="50" width="36" height="6" rx="2" fill="currentColor" opacity="0.7" />
      <circle cx="32" cy="36" r="4" fill="#0a1030" opacity="0.7" />
    </>
  ),
  vehicles: (
    <>
      <path d="M8 38l6-14c1-3 3-4 6-4h20c3 0 5 1 7 3l7 9 4 2v8H8z" fill="currentColor" />
      <path d="M20 24h10v10H16zM34 24h6l6 10H34z" fill="#0a1030" opacity="0.7" />
      <circle cx="20" cy="44" r="7" fill="#0a1030" /><circle cx="20" cy="44" r="3" fill="currentColor" />
      <circle cx="46" cy="44" r="7" fill="#0a1030" /><circle cx="46" cy="44" r="3" fill="currentColor" />
    </>
  ),
  healing: (
    <>
      <rect x="26" y="4" width="12" height="8" rx="2" fill="currentColor" opacity="0.7" />
      <path d="M24 12h16v8l8 10v22a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V30l8-10z" fill="currentColor" />
      <path d="M29 32h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#0a1030" opacity="0.75" />
    </>
  ),
  utility: (
    <>
      <circle cx="30" cy="38" r="18" fill="currentColor" />
      <rect x="26" y="12" width="12" height="10" rx="2" fill="currentColor" opacity="0.75" />
      <path d="M38 16c6-6 14-4 16 2" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M20 34h20M20 42h20" stroke="#0a1030" strokeWidth="3" opacity="0.5" />
    </>
  ),
  emotes: (
    <>
      <circle cx="30" cy="12" r="6" fill="currentColor" />
      <path d="M30 20l-12-6M30 20l12-10M30 20v16l-10 18M30 36l12 16" stroke="currentColor" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M50 30v-10l8-2v10" stroke="currentColor" strokeWidth="3" fill="none" /><circle cx="48" cy="31" r="3" fill="currentColor" /><circle cx="56" cy="29" r="3" fill="currentColor" />
    </>
  ),
  lore: (
    <>
      <path d="M8 12c8-2 16-1 24 4v40c-8-5-16-6-24-4z" fill="currentColor" />
      <path d="M56 12c-8-2-16-1-24 4v40c8-5 16-6 24-4z" fill="currentColor" opacity="0.75" />
      <path d="M14 22c5-1 9 0 13 2M14 30c5-1 9 0 13 2M37 24c4-2 8-3 13-2M37 32c4-2 8-3 13-2" stroke="#0a1030" strokeWidth="2.5" opacity="0.5" strokeLinecap="round" />
    </>
  ),
  collabs: (
    <>
      <path d="M32 4l7 16 17 2-13 12 4 18-15-9-15 9 4-18L8 22l17-2z" fill="currentColor" />
      <path d="M32 18l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#0a1030" opacity="0.6" />
    </>
  ),
  creatures: (
    <>
      <ellipse cx="32" cy="42" rx="14" ry="12" fill="currentColor" />
      <ellipse cx="14" cy="28" rx="6" ry="8" fill="currentColor" />
      <ellipse cx="50" cy="28" rx="6" ry="8" fill="currentColor" />
      <ellipse cx="24" cy="14" rx="6" ry="8" fill="currentColor" />
      <ellipse cx="40" cy="14" rx="6" ry="8" fill="currentColor" />
    </>
  ),
  events: (
    <>
      <path d="M32 4c10 6 14 18 12 30l-6 8H26l-6-8C18 22 22 10 32 4z" fill="currentColor" />
      <circle cx="32" cy="22" r="5" fill="#0a1030" opacity="0.75" />
      <path d="M20 34l-8 8 2 8 8-6zM44 34l8 8-2 8-8-6z" fill="currentColor" opacity="0.75" />
      <path d="M28 44h8l-4 14z" fill="#ffb627" />
    </>
  ),
};

export default function CategoryIcon({ category, className = '', ...rest }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...rest}>
      {P[category] ?? P.collabs}
    </svg>
  );
}
