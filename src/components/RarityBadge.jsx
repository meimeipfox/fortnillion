/** Rarity is always shown with its name, never colour alone. */
export default function RarityBadge({ tier, size = 'md' }) {
  const cls = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md font-display font-extrabold uppercase italic tracking-wider ${cls}`}
      style={{ color: tier.color, background: `color-mix(in srgb, ${tier.color} 16%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tier.color} 35%, transparent)` }}>
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: tier.color }} />
      {tier.label}
    </span>
  );
}
