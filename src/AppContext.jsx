import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ALLOW_DAY_OVERRIDE } from './config.js';
import { isValidDayKey, todayKey, msUntilReset } from './lib/daily.js';
import { computeStats } from './lib/stats.js';
import { getPlayer } from './services/player.js';
import { getHistory } from './services/game.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [params] = useSearchParams();
  const override = ALLOW_DAY_OVERRIDE ? params.get('day') : null;
  const [realToday, setRealToday] = useState(todayKey());
  const today = override && isValidDayKey(override) ? override : realToday;

  // roll over at 00:00 UTC without a reload
  useEffect(() => {
    const id = setTimeout(() => setRealToday(todayKey()), msUntilReset() + 500);
    return () => clearTimeout(id);
  }, [realToday]);

  const [player, setPlayer] = useState(getPlayer);
  const [history, setHistory] = useState(getHistory);
  const refreshHistory = useCallback(() => setHistory(getHistory()), []);
  const stats = useMemo(() => computeStats(history, today), [history, today]);

  const [toastMsg, setToastMsg] = useState(null);
  const timer = useRef();
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const [modal, setModal] = useState(null); // 'help' | 'profile' | null

  const value = { today, isOverride: Boolean(override), player, setPlayer, history, refreshHistory, stats, toast, modal, setModal };
  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toastMsg && (
          <div className="animate-pop rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink-950 shadow-2xl">{toastMsg}</div>
        )}
      </div>
    </Ctx.Provider>
  );
}
