import { Link } from 'react-router-dom';
import { Steps, RarityTable } from '../components/HowToContent.jsx';
import { Arrow } from '../components/Icons.jsx';

export default function HowToPlayPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow text-bolt">Guide</p>
        <h1 className="display mt-1 text-5xl">How to play</h1>
        <p className="mt-2 max-w-xl text-mist">Seven Fortnite prompts a day. Everyone gets the same ones. The answers nobody else thinks of score the most.</p>
      </header>

      <section aria-labelledby="steps"><h2 id="steps" className="sr-only">Steps</h2><Steps /></section>

      <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="scoring">
        <div>
          <h2 id="scoring" className="display text-3xl">Rarity &amp; points</h2>
          <p className="mt-1 text-sm text-mist">If 1,000 people play and 3 of them name the same skin as you, that's 0.3%: <b className="text-white">Legendary</b>. If 400 of them did, it's 40%: Common.</p>
        </div>
        <RarityTable />
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
        {[
          ['Streaks', 'Finish a drop every day to grow your streak. Miss a day and it resets.'],
          ['Same for everyone', 'Prompts change at 00:00 UTC, whatever your timezone.'],
          ['No account needed', 'Progress is saved in this browser. Cross-device accounts are coming.'],
        ].map(([t, d]) => (
          <div key={t}><h3 className="font-display text-xl font-extrabold uppercase italic">{t}</h3><p className="mt-1 text-sm text-mist">{d}</p></div>
        ))}
      </section>

      <div className="text-center"><Link to="/play" className="btn btn-primary h-14 px-10 text-xl">Play today <Arrow /></Link></div>
    </div>
  );
}
