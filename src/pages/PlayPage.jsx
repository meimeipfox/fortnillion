import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getDailyChallenge } from '../lib/challenge.js';
import { validateAnswer } from '../lib/validation.js';
import { formatDayKey } from '../lib/daily.js';
import { loadGame, saveGame, submitGame } from '../services/game.js';
import { CATEGORIES } from '../data/answers.js';
import Countdown from '../components/Countdown.jsx';
import { Arrow, Check, Skip, Lock, Flame } from '../components/Icons.jsx';

const isResolved = (e) => e?.status === 'accepted' || e?.status === 'skipped';

export default function PlayPage() {
  const { today, refreshHistory, history, stats } = useApp();
  const navigate = useNavigate();
  const challenge = useMemo(() => getDailyChallenge(today), [today]);
  const { questions } = challenge;

  const [game, setGame] = useState(() => loadGame(today));
  const [active, setActive] = useState(() => firstOpen(questions, loadGame(today).entries, -1));
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null); // {type:'ok'|'error', text}
  const [shake, setShake] = useState(0);
  const [locking, setLocking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);
  const advanceTimer = useRef();

  // new day (midnight rollover or ?day change)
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

  useEffect(() => {
    if (q && entries[q.id]?.status !== 'accepted') inputRef.current?.focus({ preventScroll: true });
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (nextEntries) => {
    const g = { ...game, entries: nextEntries };
    setGame(g);
    saveGame(g);
    return g;
  };

  const goTo = (i) => {
    clearTimeout(advanceTimer.current);
    setLocking(false);
    setActive(i);
    setInput('');
    setFeedback(null);
  };

  const advanceFrom = (i, nextEntries) => {
    advanceTimer.current = setTimeout(() => {
      setLocking(false);
      setActive(firstOpen(questions, nextEntries, i));
      setInput('');
      setFeedback(null);
    }, 750);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!q || locking) return;
    const used = questions
      .filter((x) => x.id !== q.id && entries[x.id]?.status === 'accepted')
      .map((x) => entries[x.id].identity);
    const res = validateAnswer(q, input, used);
    if (res.status !== 'accepted') {
      setFeedback({ type: 'error', text: res.message });
      setShake((s) => s + 1);
      return;
    }
    const next = { ...entries, [q.id]: { status: 'accepted', answerId: res.answer.id, name: res.answer.name, identity: res.answer.identity, input } };
    update(next);
    setFeedback({ type: 'ok', text: res.answer.name });
    setLocking(true);
    advanceFrom(active, next);
  };

  const onSkip = () => {
    if (!q || locking) return;
    const next = { ...entries, [q.id]: { status: 'skipped' } };
    update(next);
    goTo(firstOpen(questions, next, active));
  };

  const onLockIn = async () => {
    setSubmitting(true);
    await submitGame(today);
    refreshHistory();
    navigate('/results', { state: { reveal: true } });
  };

  if (game.submittedAt) return <AlreadyPlayed challenge={challenge} score={history[today]?.score} streak={stats.current} />;

  return (
    <div className="space-y-5">
      <ChallengeHeader challenge={challenge} />

      <Progress questions={questions} entries={entries} active={active} resolved={resolved} onSelect={(i) => entries[questions[i].id]?.status !== 'accepted' && goTo(i)} />

      {q && (locking || entries[q.id]?.status !== 'accepted') ? (
        <section key={q.id} className="card animate-rise relative overflow-hidden p-5 sm:p-8" aria-labelledby="prompt">
          <div aria-hidden className="pointer-events-none absolute right-5 top-3 select-none font-display text-[120px] font-black italic leading-none text-white/[0.035] sm:right-8 sm:text-[160px]">
            {active + 1}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="display -skew-x-6 rounded-md bg-sun px-2 py-1 text-base text-ink-950">Q{active + 1}</span>
            <span className="eyebrow">{CATEGORIES[q.category].label}</span>
            {entries[q.id]?.status === 'skipped' && <span className="chip bg-white/[0.06] text-haze">Skipped earlier</span>}
          </div>

          <h1 id="prompt" className="display mt-4 text-[40px] text-white sm:text-6xl">{q.prompt}</h1>
          <p className="mt-2 text-mist">{q.hint}</p>

          <form onSubmit={onSubmit} className="mt-6 sm:mt-8">
            <div key={shake} className={`flex gap-2 ${shake ? 'animate-shake' : ''}`}>
              <label htmlFor="answer" className="sr-only">Your answer</label>
              <input
                id="answer"
                ref={inputRef}
                value={input}
                disabled={locking}
                onChange={(e) => { setInput(e.target.value); if (feedback?.type === 'error') setFeedback(null); }}
                placeholder="Type your answer…"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
                maxLength={60}
                aria-invalid={feedback?.type === 'error'}
                aria-describedby="feedback"
                className={`h-14 min-w-0 flex-1 rounded-xl border-2 bg-ink-950/70 px-4 text-lg font-semibold text-white placeholder:text-haze/70 outline-none transition-colors sm:h-16 sm:text-xl
                  ${feedback?.type === 'error' ? 'border-bad/80' : feedback?.type === 'ok' ? 'border-good' : 'border-white/10 focus:border-bolt'}`}
              />
              <button type="submit" disabled={!input.trim() || locking} aria-label="Submit answer"
                className="btn btn-primary h-14 shrink-0 px-5 sm:h-16 sm:px-7">
                <span className="hidden sm:inline">Lock in</span><Arrow />
              </button>
            </div>

            <div id="feedback" aria-live="polite" className="mt-3 min-h-6 text-[15px] font-semibold">
              {feedback?.type === 'error' && <span className="text-bad">{feedback.text}</span>}
              {feedback?.type === 'ok' && (
                <span className="animate-pop inline-flex items-center gap-2 text-good"><Check width={18} height={18} />Locked in: {feedback.text}</span>
              )}
            </div>
          </form>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
            <button type="button" onClick={onSkip} disabled={locking} className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold text-haze transition-colors hover:text-white disabled:opacity-40">
              <Skip width={16} height={16} />Skip for now
            </button>
            <span className="text-right text-xs text-haze">One answer each · rarity revealed at the end</span>
          </div>
        </section>
      ) : null}

      {allResolved && !locking && (
        <section className="card animate-rise overflow-hidden">
          <div className="bg-gradient-to-r from-bolt-deep to-volt p-6 sm:p-8">
            <p className="eyebrow text-white/70">All 7 done</p>
            <h2 className="display mt-1 text-5xl">Ready to reveal?</h2>
            <p className="mt-2 max-w-md text-white/80">
              {accepted === 7 ? 'Every answer is in. Lock in to see how rare your picks were.' : `${7 - accepted} skipped ${7 - accepted === 1 ? 'question scores' : 'questions score'} 0. You can still go back and answer before you lock in.`}
            </p>
          </div>
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <span className="text-sm text-mist">Locking in is final for today.</span>
            <button type="button" className="btn btn-primary h-14 px-8 text-xl" onClick={onLockIn} disabled={submitting}>
              {submitting ? 'Revealing…' : <>Lock in &amp; reveal <Arrow /></>}
            </button>
          </div>
        </section>
      )}

      <AnswerList questions={questions} entries={entries} active={active} onSelect={(i) => goTo(i)} />
    </div>
  );
}

/** Next unresolved question after `from`, wrapping; -1 if none. */
function firstOpen(questions, entries, from) {
  for (let k = 1; k <= questions.length; k++) {
    const i = (from + k + questions.length) % questions.length;
    if (!isResolved(entries[questions[i].id])) return i;
  }
  return -1;
}

function ChallengeHeader({ challenge }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <p className="eyebrow text-bolt">Daily challenge #{challenge.number}</p>
        <p className="mt-1 text-lg font-semibold text-white">{formatDayKey(challenge.dayKey)}</p>
      </div>
      <p className="text-sm text-haze">
        Next challenge in <Countdown className="font-semibold text-mist" />
      </p>
    </div>
  );
}

function Progress({ questions, entries, active, resolved, onSelect }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="eyebrow">Progress</span>
        <span className="font-display text-lg font-extrabold italic"><span className="text-sun">{resolved}</span><span className="text-haze"> / {questions.length}</span></span>
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="list" aria-label={`${resolved} of ${questions.length} answered`}>
        {questions.map((q, i) => {
          const st = entries[q.id]?.status;
          const color = st === 'accepted' ? 'bg-sun' : st === 'skipped' ? 'bg-ink-600' : 'bg-ink-800';
          return (
            <button key={q.id} type="button" role="listitem" onClick={() => onSelect(i)} aria-label={`Question ${i + 1}: ${st ?? 'open'}`}
              disabled={st === 'accepted'}
              className={`h-2.5 -skew-x-12 rounded-sm transition-all ${color} ${i === active ? 'ring-2 ring-bolt ring-offset-2 ring-offset-ink-950' : ''} ${st !== 'accepted' ? 'cursor-pointer hover:brightness-150' : ''}`} />
          );
        })}
      </div>
    </div>
  );
}

function AnswerList({ questions, entries, active, onSelect }) {
  return (
    <section aria-label="Your answers" className="card divide-y divide-white/[0.05]">
      {questions.map((q, i) => {
        const e = entries[q.id];
        const clickable = e?.status !== 'accepted';
        const Tag = clickable ? 'button' : 'div';
        return (
          <Tag key={q.id} type={clickable ? 'button' : undefined} onClick={clickable ? () => onSelect(i) : undefined}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left sm:px-5 ${clickable ? 'transition-colors hover:bg-white/[0.03]' : ''} ${i === active ? 'bg-white/[0.04]' : ''}`}>
            <span className={`display grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm ${e?.status === 'accepted' ? 'bg-sun text-ink-950' : 'bg-ink-800 text-mist'}`}>{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-haze">{q.prompt}</span>
              <span className={`block truncate font-semibold ${e?.status === 'accepted' ? 'text-white' : 'text-haze/70'}`}>
                {e?.status === 'accepted' ? e.name : e?.status === 'skipped' ? 'Skipped. Tap to answer.' : i === active ? 'Answering…' : 'Not answered yet'}
              </span>
            </span>
            {e?.status === 'accepted' && <Lock width={16} height={16} className="shrink-0 text-haze" />}
          </Tag>
        );
      })}
    </section>
  );
}

function AlreadyPlayed({ challenge, score, streak }) {
  return (
    <div className="space-y-5">
      <ChallengeHeader challenge={challenge} />
      <section className="card animate-rise overflow-hidden text-center">
        <div className="px-6 py-10 sm:py-14">
          <p className="eyebrow">You've played today</p>
          <p className="display mt-3 text-7xl text-sun sm:text-8xl">{(score ?? 0).toLocaleString()}</p>
          <p className="mt-1 text-mist">points</p>
          {streak > 0 && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-sun/10 px-4 py-2 font-semibold text-sun">
              <Flame width={18} height={18} />{streak}-day streak
            </p>
          )}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/results" className="btn btn-primary h-14 px-8">See results <Arrow /></Link>
            <Link to="/leaderboard" className="btn btn-ghost h-14 px-8">Leaderboard</Link>
          </div>
        </div>
        <div className="border-t border-white/[0.06] bg-ink-850 px-6 py-5">
          <p className="eyebrow">Next challenge in</p>
          <Countdown className="display mt-1 block text-4xl" />
        </div>
      </section>
    </div>
  );
}
