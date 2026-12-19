import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8 text-center text-xs leading-relaxed text-haze sm:px-6 md:pb-10">
      <nav className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold text-mist">
        <Link to="/about" className="hover:text-white">About</Link>
        <Link to="/about#faq" className="hover:text-white">FAQ</Link>
        <Link to="/about#privacy" className="hover:text-white">Privacy</Link>
        <Link to="/about#terms" className="hover:text-white">Terms</Link>
      </nav>
      Fortnillion is an independent fan-made game. It is not affiliated with, endorsed, sponsored or approved by Epic Games, Inc.
      Fortnite and related names are trademarks of Epic Games, Inc. All artwork on this site is original.
    </footer>
  );
}
