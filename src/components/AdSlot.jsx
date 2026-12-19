import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ADS, ADS_ENABLED, SHOW_AD_PLACEHOLDERS, loadAdScript } from '../ads.js';

/**
 * variant: 'inline' (responsive banner between sections) | 'rail' (desktop side, 160–300 wide)
 * Renders nothing in production until ads are configured.
 */
export default function AdSlot({ variant = 'inline', className = '' }) {
  const ref = useRef(null);
  const { pathname } = useLocation();
  const minH = variant === 'rail' ? 600 : 120;

  useEffect(() => {
    if (!ADS_ENABLED || !ADS.slots[variant]) return;
    loadAdScript();
    try {
      if (ref.current && !ref.current.dataset.adsbygoogleStatus) (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch { /* blocked */ }
  }, [variant, pathname]);

  if (!ADS_ENABLED && !SHOW_AD_PLACEHOLDERS) return null;

  return (
    <aside aria-label="Advertisement" className={`text-center ${className}`}>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-haze/70">Advertisement</p>
      {ADS_ENABLED ? (
        <ins key={pathname} ref={ref} className="adsbygoogle block" style={{ display: 'block', minHeight: minH }}
          data-ad-client={ADS.client} data-ad-slot={ADS.slots[variant]}
          data-ad-format={variant === 'rail' ? 'vertical' : 'auto'} data-full-width-responsive="true" />
      ) : (
        <div className="grid place-items-center rounded-xl border border-dashed border-white/15 text-xs text-haze" style={{ minHeight: minH }}>
          Ad slot ({variant}). Shown only in dev
        </div>
      )}
    </aside>
  );
}
