const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Bolt = (p) => (
  <svg {...base} {...p} fill="currentColor" stroke="none"><path d="M13.5 2 4 13.5h6.2L9 22l10-12.5h-6.4L13.5 2z" /></svg>
);
export const Flame = (p) => (
  <svg {...base} {...p} fill="currentColor" stroke="none"><path d="M12 2c.6 3.2 2.4 4.9 4 6.6 1.5 1.6 3 3.3 3 6.1A7 7 0 0 1 5 14.7c0-2.4 1.2-4.2 2.6-5.4-.1 1.6.4 2.9 1.6 3.6C9 9 10.6 5.3 12 2z" /></svg>
);
export const Arrow = (p) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const Check = (p) => (<svg {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const Skip = (p) => (<svg {...base} {...p}><path d="m6 6 7 6-7 6zM17 6v12" /></svg>);
export const Help = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.8M12 17.3v.2" /></svg>);
export const User = (p) => (<svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6" /></svg>);
export const Share = (p) => (<svg {...base} {...p}><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>);
export const Chevron = (p) => (<svg {...base} {...p}><path d="m9 6 6 6-6 6" /></svg>);
export const Close = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const Trophy = (p) => (<svg {...base} {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.6 4M16 6h3.5a3 3 0 0 1-3.6 4M12 13v4M8.5 21h7l-1-4h-5z" /></svg>);
export const Chart = (p) => (<svg {...base} {...p}><path d="M4 20V10M10 20V4M16 20v-7M21 20H3" /></svg>);
export const Play = (p) => (<svg {...base} {...p} fill="currentColor" stroke="none"><path d="M7 4.5v15l12.5-7.5z" /></svg>);
export const Lock = (p) => (<svg {...base} {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
export const Sound = (p) => (<svg {...base} {...p}><path d="M4 9.5h4l5-4.5v14l-5-4.5H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>);
export const Muted = (p) => (<svg {...base} {...p}><path d="M4 9.5h4l5-4.5v14l-5-4.5H4zM17 9.5l5 5M22 9.5l-5 5" /></svg>);
export const Home = (p) => (<svg {...base} {...p}><path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" /></svg>);
export const Menu = (p) => (<svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
