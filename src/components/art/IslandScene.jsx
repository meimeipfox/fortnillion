/**
 * Original illustrated hero scene: a floating island at dusk, a storm wall rolling in,
 * a glider dropping in and a glowing loot chest. Hand-drawn SVG, no third-party art.
 */
export default function IslandScene({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration of a floating island with a storm rolling in">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081040" />
          <stop offset="0.38" stopColor="#1a37b0" />
          <stop offset="0.7" stopColor="#5a55e6" />
          <stop offset="0.9" stopColor="#c27cf0" />
          <stop offset="1" stopColor="#ffb98a" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.25" stopColor="#ffd23f" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd23f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="storm" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8b3dff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#8b3dff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5b1fc2" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8af06b" />
          <stop offset="1" stopColor="#3fb44e" />
        </linearGradient>
        <linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8693f" />
          <stop offset="1" stopColor="#5b3221" />
        </linearGradient>
        <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b3a6e" />
          <stop offset="1" stopColor="#24184a" />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050818" stopOpacity="0" />
          <stop offset="1" stopColor="#050818" />
        </linearGradient>
        <radialGradient id="chestGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe27a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffb627" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      <rect width="1440" height="560" fill="url(#sky)" />

      {/* stars */}
      <g fill="#fff" opacity="0.7">
        {[[120, 60], [260, 120], [420, 40], [610, 90], [760, 30], [880, 140], [1010, 70], [1180, 40], [1320, 110], [60, 170], [520, 160]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.3} className="art-twinkle" style={{ animationDelay: `${i * 0.37}s` }} />
        ))}
      </g>

      <circle cx="930" cy="380" r="210" fill="url(#sun)" />

      {/* far islands */}
      <g fill="#3b2f9a" opacity="0.65">
        <path d="M60 420c40-26 120-30 170-6 10 30-40 70-85 80-40-10-90-40-85-74z" />
        <path d="M1130 300c30-18 90-20 125-4 6 22-30 50-62 56-28-6-66-28-63-52z" />
      </g>

      {/* storm wall */}
      <g className="art-storm">
        <rect x="1060" y="0" width="380" height="560" fill="url(#storm)" />
        <g fill="#a46bff" opacity="0.5">
          <circle cx="1210" cy="120" r="90" />
          <circle cx="1330" cy="70" r="110" />
          <circle cx="1290" cy="250" r="120" />
          <circle cx="1400" cy="330" r="130" />
        </g>
        <g fill="#6d2ee0" opacity="0.6">
          <circle cx="1260" cy="180" r="70" />
          <circle cx="1380" cy="190" r="90" />
          <circle cx="1350" cy="420" r="110" />
        </g>
        <path className="art-bolt" d="M1240 90l-34 92h30l-26 88 74-118h-34l30-62z" fill="#fff6c8" />
        <path className="art-bolt art-bolt-2" d="M1372 230l-22 60h20l-16 56 48-76h-22l18-40z" fill="#fff6c8" />
      </g>

      {/* clouds back */}
      <g fill="#ffffff" opacity="0.22" className="art-drift-slow">
        <ellipse cx="240" cy="250" rx="140" ry="26" />
        <ellipse cx="320" cy="235" rx="80" ry="24" />
      </g>

      {/* main island */}
      <g transform="translate(131 150) scale(0.8)">
      <g className="art-float">
        {/* underside rock */}
        <path d="M430 400c90 10 330 10 450-2-10 40-60 70-110 96-40 30-70 70-110 70-30-10-60-40-90-60-60-30-120-60-140-104z" fill="url(#rock)" />
        <path d="M560 470c10 20 30 36 50 40M690 480c-4 26-14 44-26 56" stroke="#7a5aa6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />
        {/* cliff band */}
        <path d="M410 360h490l-20 44c-150 14-310 14-450 0z" fill="url(#cliff)" />
        <path d="M460 372l10 26M540 370l-6 30M640 372l8 28M740 370l-8 30M830 372l6 26" stroke="#4a2818" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        {/* grass top */}
        <path d="M400 362c20-30 90-46 180-50 70-20 170-24 250-8 50 10 80 30 80 58z" fill="url(#grass)" />
        <path d="M404 362c40 8 120 10 200 6s220-6 306 0" stroke="#2f9a42" strokeWidth="6" fill="none" strokeLinecap="round" />

        {/* tower */}
        <g>
          <rect x="738" y="236" width="56" height="96" rx="4" fill="#e9eefc" />
          <rect x="738" y="236" width="56" height="96" rx="4" fill="#b8c3e8" opacity="0.35" />
          <path d="M728 240l38-40 38 40z" fill="#2f8cff" />
          <path d="M728 240l38-40 0 40z" fill="#1d6ee0" />
          <rect x="752" y="258" width="12" height="16" rx="2" fill="#253170" />
          <rect x="770" y="258" width="12" height="16" rx="2" fill="#ffd23f" />
          <rect x="752" y="284" width="12" height="16" rx="2" fill="#ffd23f" />
          <rect x="770" y="284" width="12" height="16" rx="2" fill="#253170" />
          <rect x="758" y="308" width="16" height="24" rx="3" fill="#7a4a2a" />
        </g>
        {/* house */}
        <g>
          <rect x="482" y="292" width="74" height="50" rx="3" fill="#ffe7c4" />
          <path d="M472 296l47-36 47 36z" fill="#ff5d73" />
          <path d="M472 296l47-36v36z" fill="#e2445b" />
          <rect x="492" y="306" width="16" height="14" rx="2" fill="#2f8cff" />
          <rect x="526" y="310" width="18" height="32" rx="2" fill="#7a4a2a" />
        </g>
        {/* trees */}
        {[[440, 330, 26], [600, 318, 30], [660, 326, 22], [860, 328, 28], [705, 320, 18]].map(([x, y, r], i) => (
          <g key={i}>
            <rect x={x - 4} y={y} width="8" height={r * 0.9} rx="3" fill="#6b3f22" />
            <circle cx={x} cy={y - r * 0.4} r={r} fill="#2fa84a" />
            <circle cx={x - r * 0.3} cy={y - r * 0.65} r={r * 0.55} fill="#5fd35b" />
          </g>
        ))}
        {/* loot chest */}
        <g className="art-chest">
          <circle cx="640" cy="342" r="60" fill="url(#chestGlow)" />
          <rect x="618" y="334" width="44" height="24" rx="3" fill="#c7861b" />
          <path d="M616 336c0-14 10-22 24-22s24 8 24 22z" fill="#ffb627" />
          <rect x="616" y="332" width="48" height="6" rx="2" fill="#7a4a12" />
          <rect x="636" y="332" width="8" height="12" rx="2" fill="#fff1b0" />
        </g>
      </g>

      </g>

      {/* glider */}
      <g transform="translate(-150 0)"><g className="art-glide">
        <path d="M330 120c20-34 100-34 120 0-20-8-40-10-60-10s-40 2-60 10z" fill="#ffd23f" />
        <path d="M350 112c12-18 68-18 80 0" fill="none" stroke="#2f8cff" strokeWidth="8" />
        <path d="M334 120l52 62M446 120l-52 62M390 110v72" stroke="#e9eefc" strokeWidth="1.6" opacity="0.8" />
        <circle cx="390" cy="188" r="9" fill="#ffd9b0" />
        <path d="M380 196h20l4 26h-28z" fill="#1d6ee0" />
        <path d="M382 222l-6 16M398 222l6 16" stroke="#253170" strokeWidth="5" strokeLinecap="round" />
      </g></g>

      {/* sparkles */}
      <g fill="#fff6c8">
        {[[620, 390], [668, 386], [643, 371]].map(([x, y], i) => (
          <path key={i} className="art-twinkle" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} />
        ))}
      </g>

      {/* foreground clouds + fade into page */}
      <g fill="#c9c2ff" opacity="0.35" className="art-drift">
        <ellipse cx="160" cy="520" rx="260" ry="50" />
        <ellipse cx="760" cy="540" rx="320" ry="46" />
        <ellipse cx="1280" cy="520" rx="260" ry="54" />
      </g>
      <rect y="440" width="1440" height="120" fill="url(#fade)" />
    </svg>
  );
}
