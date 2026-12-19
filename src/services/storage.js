/**
 * Persistence adapter. Today: localStorage. Later: swap these functions for
 * Supabase calls (keeping the same shapes) and the rest of the app won't change.
 */
const NS = 'fortnillion:v1:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(NS + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
    } catch {
      /* storage full or disabled: game still works for this session */
    }
  },
};
