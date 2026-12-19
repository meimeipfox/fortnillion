import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getDailyChallenge } from '../lib/challenge.js';
import { validateAnswer } from '../lib/validation.js';
import { suggestAnswers } from '../lib/suggest.js';
import { loadGame, saveGame, submitGame } from '../services/game.js';
import { metaFor } from '../data/categoryMeta.js';
import CharacterArt from '../components/CharacterArt.jsx';
import CategoryIcon from '../components/art/CategoryIcon.jsx';
import Countdown from '../components/Countdown.jsx';
import { Arrow, Check, Skip, Flame } from '../components/Icons.jsx';
import { sfx } from '../lib/sfx.js';
import World, { SKY_VH } from '../components/world/World.jsx';

const isResolved = (e) => e?.status === 'accepted' || e?.status === 'skipped';
const pad = (n) => String(n).padStart(2, '0');

export default function PlayPage() {
  const { today, refreshHistory, history, stats } = useApp();
  const navigate = useNavigate();
  const challenge = useMemo(() => getDailyChallenge(today), [today]);
  const { questions } = challenge;

  const [game, setGame] = useState(() => loadGame(today));
  const [active, setActive] = useState(() => firstOpen(questions, loadGame(today).entries, -1));
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [shake, setShake] = useState(0);
  const [locking, setLocking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hi, setHi] = useState(-1);
  const inputRef = useRef(null);
  const advanceTimer = useRef();

  useEffect(() => {
    const g = loadGame(today);
    setGame(g);
    setActive(firstOpen(questions, g.entries, -1));
    setInput('');
    setFeedback(null);
  }, [today, questions]);
  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const entries = game.entries;
  const resolved = questions.filter((q) => isResolved(entries[q.id])).length;
  const accepted = questions.filter((q) => entries[q.id]?.status === 'accepted').length;
  const allResolved = resolved === questions.length;
  const q = active >= 0 ? questions[active] : null;
  const showQuestion = q && (locking || entries[q.id]?.status !== 'accepted');

  const used = useMemo(
    () => (q ? questions.filter((x) => x.id !== q.id && entries[x.id]?.status === 'accepted').map((x) => entries[x.id].identity) : []),
    [q, questions, entries],
  );
  const suggestions = useMemo(() => (q && !locking ? suggestAnswers(q, input, used) : []), [q, input, used, locking]);
  useEffect(() => setHi(-1), [input]);

  useEffect(() => {
    if (showQuestion && !locking) inputRef.current?.focus({ preventScroll: true });
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (next) => { const g = { ...game, entries: next }; setGame(g); saveGame(g); };
  const goTo = (i) => { clearTimeout(advanceTimer.current); setLocking(false); setActive(i); setInput(''); setFeedback(null); };

  const submitText = (text) => {
    if (!q || locking) return;
    const res = validateAnswer(q, text, used);
    if (res.status !== 'accepted') {
      setFeedback({ type: 'error', text: res.message });
      setShake((s) => s + 1);
      sfx.error();
      return;
    }
    const next = { ...entries, [q.id]: { status: 'accepted', answerId: res.answer.id, name: res.answer.name, identity: res.answer.identity, input: text } };
    update(next);
    setInput(res.answer.name);
    setFeedback({ type: 'ok', text: res.answer.name, answerId: res.answer.id });
    setLocking(true);
    sfx.accept();
    const from = active;
    advanceTimer.current = setTimeout(() => { setLocking(false); setActive(firstOpen(questions, next, from)); setInput(''); setFeedback(null); }, 850);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    submitText(hi >= 0 && suggestions[hi] ? suggestions[hi].name : input);
  };

  const onKeyDown = (e) => {
    if (!suggestions.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % suggestions.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h <= 0 ? suggestions.length - 1 : h - 1)); }
    else if (e.key === 'Escape') setHi(-1);
  };

  const onSkip = () => {
    if (!q || locking) return;
    const next = { ...entries, [q.id]: { status: 'skipped' } };
    update(next);
    sfx.skip();
    goTo(firstOpen(questions, next, active));
  };

  const onLockIn = async () => {
    setSubmitting(true);
    sfx.open();
    await submitGame(today);
    refreshHistory();
    navigate('/results', { state: { reveal: true } });
  };

  const meta = q ? metaFor(q.category) : null;
  // Falling through the sky: each resolved question drops the camera; landing on the final one.
  const camera = game.submittedAt ? SKY_VH - 40 : (resolved / questions.length) * (SKY_VH - 40);

  if (game.submittedAt) return (
    <Stage camera={camera}><AlreadyPlayed number={challenge.number} score={history[today]?.score} streak={stats.current} /></Stage>
  );

  return (
    <Stage camera={camera}>
    <div className="mx-auto max-w-3xl space-y-8">
      <ProgressHeader questions={questions} entries={entries} active={active} resolved={resolved} number={challenge.number}
        onSelect={(i) => entries[questions[i].id]?.status !== 'accepted' && goTo(i)} />

      {showQuestion && (
        <section key={q.id} aria-labelledby="prompt" className="animate-rise">
          <div>
            <span className="on-scene inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.2em]" style={{ color: meta.accent }}>
              <CategoryIcon category={q.category} className="h-4 w-4" />{meta.title}
            </span>
            <p className="on-scene mt-3 font-display text-lg font-extrabold uppercase italic tracking-wider text-white/80">Question {pad(active + 1)} / {pad(questions.length)}</p>
            <h1 id="prompt" className="display on-scene mt-1 text-[44px] text-white sm:text-[72px]">{q.prompt}</h1>
            <p className="on-scene mt-2 text-lg font-semibold text-white/90">{q.hint}</p>
            {entries[q.id]?.status === 'skipped' && <p className="on-scene mt-2 text-sm font-semibold text-white/80">You skipped this earlier.</p>}

            <form onSubmit={onSubmit} className="relative mt-6" autoComplete="off">
              <div key={shake} className={`relative ${shake ? 'animate-shake' : ''}`}>
                <label htmlFor="answer" className="sr-only">Your answer</label>
                <input
                  id="answer" ref={inputRef} value={input} disabled={locking}
                  onChange={(e) => { setInput(e.target.value); if (feedback?.type === 'error') setFeedback(null); }}
                  onKeyDown={onKeyDown}
                  placeholder="Enter your answer…"
                  autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" maxLength={60}
                  role="combobox" aria-expanded={suggestions.length > 0} aria-controls="suggestions" aria-autocomplete="list"
                  aria-activedescendant={hi >= 0 ? `sug-${hi}` : undefined}
                  aria-invalid={feedback?.type === 'error'} aria-describedby="feedback"
                  className={`h-14 w-full rounded-xl border-2 bg-ink-950 px-4 text-lg font-semibold text-white outline-none transition-colors placeholder:text-haze/70 sm:h-16 sm:text-xl
                    ${feedback?.type === 'error' ? 'border-bad/80' : feedback?.type === 'ok' ? 'border-good' : 'border-ink-700 focus:border-bolt'}`}
                />
              {suggestions.length > 0 && (
                <ul id="suggestions" role="listbox" className="animate-rise absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-white/10 bg-ink-800 shadow-2xl">
                  {suggestions.map((s, i) => (
                    <li key={s.id} id={`sug-${i}`} role="option" aria-selected={i === hi}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => submitText(s.name)} onMouseEnter={() => setHi(i)}
                        className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${i === hi ? 'bg-white/[0.08]' : ''}`}>
                        <CharacterArt answerId={s.id} name={s.name} category={q.category} size="xs" />
                        <span className="font-semibold">{s.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              </div>


              <div id="feedback" aria-live="polite" className="mt-3 min-h-6 text-[15px] font-semibold">
                {feedback?.type === 'error' && <span className="rounded bg-ink-950/70 px-2 py-1 text-bad">{feedback.text}</span>}
                {feedback?.type === 'ok' && <span className="animate-pop inline-flex items-center gap-2 text-good"><Check width={18} height={18} />Locked in: {feedback.text}</span>}
              </div>

              <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={onSkip} disabled={locking}
                  className="on-scene inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold text-white/85 transition-colors hover:text-white disabled:opacity-40">
                  <Skip width={16} height={16} />Skip question
                </button>
                <button type="submit" disabled={!input.trim() || locking} className="btn btn-primary h-14 px-8 text-xl">
                  Submit answer <Arrow />
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {allResolved && !locking && (
        <section className="animate-rise">
          <div className="on-scene flex flex-col gap-6 text-white sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-display text-lg font-extrabold uppercase italic tracking-wider text-sun">All {questions.length} answered</p>
              <h2 className="display mt-1 text-5xl sm:text-7xl">Ready to land?</h2>
              <p className="mt-2 max-w-md text-lg font-semibold text-white/90">
                {accepted === questions.length ? 'Lock in and find out how deep your answers take you.'
                  : `${questions.length - accepted} skipped ${questions.length - accepted === 1 ? 'question scores' : 'questions score'} 0. Tap a grey bar above to go back.`}
              </p>
            </div>
            <button type="button" className="btn btn-primary h-16 shrink-0 px-9 text-2xl" onClick={onLockIn} disabled={submitting}>
              {submitting ? 'Opening…' : <>Lock in <Arrow /></>}
            </button>
          </div>
        </section>
      )}

    </div>
    </Stage>
  );
}

function Stage({ camera, children }) {
  return (
    <div className="relative min-h-dvh px-4 pb-24 pt-20 sm:px-6 sm:pt-28">
      <World camera={camera} duration={1600} dim />
      {children}
    </div>
  );
}

function firstOpen(questions, entries, from) {
  for (let k = 1; k <= questions.length; k++) {
    const i = (from + k + questions.length) % questions.length;
    if (!isResolved(entries[questions[i].id])) return i;
  }
  return -1;
}

function ProgressHeader({ questions, entries, active, resolved, number, onSelect }) {
  const left = questions.length - resolved;
  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <p className="on-scene font-display text-sm font-extrabold uppercase tracking-[0.2em] text-sun">Drop #{String(number).padStart(3, '0')}</p>
          <p className="on-scene mt-0.5 font-display text-2xl font-extrabold uppercase italic text-white">
            {resolved}<span className="text-white/60">/{questions.length}</span>{' '}
            <span className="text-base font-semibold normal-case not-italic text-white/80">· {left} {left === 1 ? 'question' : 'questions'} left</span>
          </p>
        </div>
        <div className="text-right">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-2.5 py-1 font-display text-sm font-extrabold italic ring-1 ring-white/[0.08]">
            <span className="text-sun">▼</span> Depth <span className="text-haze">??? m</span>
          </p>
          <p className="on-scene mt-1 text-[11px] font-semibold text-white/80">Revealed when you land · <Countdown /></p>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="list" aria-label={`${resolved} of ${questions.length} answered`}>
        {questions.map((q, i) => {
          const st = entries[q.id]?.status;
          return (
            <button key={q.id} type="button" role="listitem" onClick={() => onSelect(i)} disabled={st === 'accepted'}
              aria-label={`Question ${i + 1}: ${st === 'accepted' ? entries[q.id].name : st ?? 'open'}`}
              className={`relative h-2.5 overflow-hidden rounded-full bg-white/25 ${i === active ? 'ring-2 ring-bolt/70 ring-offset-2 ring-offset-ink-950' : ''}`}>
              {st && <span className={`animate-grow absolute inset-0 ${st === 'accepted' ? 'bg-sun' : 'bg-ink-950/60'}`} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AlreadyPlayed({ number, score, streak }) {
  return (
    <section className="on-scene animate-rise mx-auto max-w-xl text-center text-white">
      <div className="px-6 py-10">
        <p className="font-display text-lg font-extrabold uppercase italic tracking-wider text-white/85">Drop #{String(number).padStart(3, '0')} complete</p>
        <p className="display mt-3 text-7xl text-sun">{(score ?? 0).toLocaleString()}</p>
        <p className="font-semibold">metres deep</p>
        {streak > 0 && <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-sun/10 px-4 py-1.5 text-sm font-semibold text-sun"><Flame width={16} height={16} />{streak}-day streak</p>}
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/results" className="btn btn-primary h-14 px-8">View results <Arrow /></Link>
          <Link to="/leaderboard" className="btn btn-ghost h-14 px-8">Leaderboard</Link>
        </div>
      </div>
      <p className="text-sm font-semibold text-white/85">Next drop in <Countdown /></p>
    </section>
  );
}
