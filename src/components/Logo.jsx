import { Bolt } from './Icons.jsx';

export default function Logo({ compact = false }) {
  return (
    <span className="group inline-flex items-center gap-2">
      <span className="grid h-9 w-9 -skew-x-6 place-items-center rounded-lg bg-sun text-ink-950 shadow-[inset_0_-3px_0_rgb(0_0_0/0.2)] transition-transform group-hover:-rotate-3">
        <Bolt width={22} height={22} className="skew-x-6" />
      </span>
      {!compact && (
        <span className="display text-[26px] leading-none tracking-tight">
          Fort<span className="text-sun">nillion</span>
        </span>
      )}
    </span>
  );
}
