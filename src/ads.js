/**
 * Ad configuration. Ads are OFF until you set env vars in Cloudflare (Build variables):
 *
 *   VITE_ADSENSE_CLIENT = ca-pub-XXXXXXXXXXXXXXXX   (your AdSense publisher id)
 *   VITE_ADSENSE_SLOT_INLINE = 1234567890           (a responsive display ad unit id)
 *   VITE_ADSENSE_SLOT_RAIL = 1234567890             (optional: vertical unit for desktop rails)
 *
 * Placement rules (AdSense policy): never inside or directly next to the game input/buttons,
 * always labelled "Advertisement", space reserved to avoid layout shift.
 *
 * EU/UK consent: enable Google's certified CMP in AdSense → Privacy & messaging. It loads with
 * the AdSense script, so no custom banner is needed. Switching to Playwire/another network later
 * means changing only AdSlot.jsx + this file.
 */
const env = import.meta.env;

export const ADS = {
  client: env.VITE_ADSENSE_CLIENT || '',
  slots: {
    inline: env.VITE_ADSENSE_SLOT_INLINE || '',
    rail: env.VITE_ADSENSE_SLOT_RAIL || env.VITE_ADSENSE_SLOT_INLINE || '',
  },
};

export const ADS_ENABLED = Boolean(ADS.client);
// In dev, show labelled placeholders so layout can be checked.
export const SHOW_AD_PLACEHOLDERS = !ADS_ENABLED && Boolean(env.DEV);

let loaded = false;
export function loadAdScript() {
  if (!ADS_ENABLED || loaded || typeof document === 'undefined') return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS.client)}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
}
