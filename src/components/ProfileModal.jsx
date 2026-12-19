import { useState } from 'react';
import Modal from './Modal.jsx';
import { useApp } from '../AppContext.jsx';
import { setDisplayName } from '../services/player.js';

export default function ProfileModal({ onClose }) {
  const { player, setPlayer, toast } = useApp();
  const [name, setName] = useState(player.displayName);
  const [error, setError] = useState(null);

  const save = (e) => {
    e.preventDefault();
    const res = setDisplayName(name);
    if (!res.ok) return setError(res.message);
    setPlayer(res.player);
    toast('Display name saved');
    onClose();
  };

  return (
    <Modal title="Your profile" onClose={onClose}>
      <form onSubmit={save}>
        <label htmlFor="dn" className="eyebrow">Display name</label>
        <input id="dn" value={name} maxLength={20} onChange={(e) => { setName(e.target.value); setError(null); }}
          className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-ink-850 px-4 text-lg font-semibold outline-none focus:border-bolt" />
        {error && <p className="mt-2 text-sm text-bad">{error}</p>}
        <p className="mt-3 text-sm text-haze">Shown on leaderboards. Progress is saved on this device for now. Accounts that sync across devices are coming.</p>
        <button className="btn btn-primary mt-6 w-full">Save</button>
      </form>
    </Modal>
  );
}
