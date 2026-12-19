import Modal from './Modal.jsx';
import RarityBadge from './RarityBadge.jsx';
import { RARITY_TIERS } from '../config.js';

export default function HowToPlay({ onClose }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <ol className="space-y-4 text-[15px] leading-relaxed text-mist">
        <Step n="1">You get <b className="text-white">7 Fortnite prompts</b>. Everyone gets the same ones today.</Step>
        <Step n="2">Type <b className="text-white">one answer</b> for each. If an answer isn't recognised you can try again, and you can skip a question and come back to it.</Step>
        <Step n="3">Think <b className="text-white">different</b>. Answers that fewer players give score more points.</Step>
      </ol>
      <div className="mt-6 rounded-xl bg-ink-850 p-4">
        <p className="eyebrow mb-3">Rarity</p>
        <ul className="space-y-2">
          {RARITY_TIERS.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-3"><RarityBadge tier={t} size="sm" /><span className="text-haze">{t.blurb}</span></span>
              <span className="font-display text-lg font-extrabold italic">{t.points}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-sm text-haze">A new challenge drops every day at 00:00 UTC. Play daily to build your streak.</p>
      <button type="button" className="btn btn-primary mt-6 w-full" onClick={onClose}>Let's go</button>
    </Modal>
  );
}

function Step({ n, children }) {
  return (
    <li className="flex gap-3">
      <span className="display grid h-7 w-7 shrink-0 place-items-center rounded-md bg-bolt-deep text-base">{n}</span>
      <span>{children}</span>
    </li>
  );
}
