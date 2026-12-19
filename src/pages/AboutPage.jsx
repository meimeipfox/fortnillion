import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CONTACT_EMAIL, SITE_NAME } from '../config.js';
import { ADS_ENABLED } from '../ads.js';

const UPDATED = '19 December 2026';

export default function AboutPage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  const contact = CONTACT_EMAIL
    ? <a className="font-semibold text-sun hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    : <span className="text-haze">(contact address coming soon)</span>;

  return (
    <article className="space-y-6 text-[15px] leading-relaxed text-mist">
      <header>
        <p className="eyebrow text-bolt">About, privacy &amp; terms</p>
        <h1 className="display mt-1 text-5xl text-white">About {SITE_NAME}</h1>
        <p className="mt-2 text-sm text-haze">Last updated {UPDATED}</p>
      </header>

      <Section id="about" title="What is this?">
        <p>{SITE_NAME} is a free daily word game for Fortnite fans. Every day everyone gets the same 7 prompts. Name something that fits, and the fewer players who give the same answer, the more points you score.</p>
        <p>{SITE_NAME} is an independent fan project. It is <b className="text-white">not affiliated with, endorsed, sponsored or approved by Epic Games, Inc.</b> Fortnite and the names of in-game items, places and characters are trademarks of Epic Games and are used here only to refer to them. All artwork, icons and sounds on this site are original.</p>
      </Section>

      <Section id="faq" title="FAQ">
        <Q q="When does a new drop start?">Every day at 00:00 UTC, at the same moment for everyone worldwide.</Q>
        <Q q="How is rarity calculated?">By the share of that day's players who gave the same answer. Legendary is under 0.5%, Epic under 1.5%, Rare under 4%, Uncommon under 10%, and anything more common is Common.</Q>
        <Q q="My answer was rejected but it's real!">Our answer list is curated by hand and may miss things. Let us know {CONTACT_EMAIL ? <>at {contact}</> : 'once the contact address is live'} and we'll add it.</Q>
        <Q q="Do I need an account?">No. Your streak and stats are saved in your browser. If you clear site data or switch devices, they reset. Accounts that sync across devices are planned.</Q>
        <Q q="Who can play?">Anyone aged 13 or over.</Q>
      </Section>

      <Section id="privacy" title="Privacy">
        <p><b className="text-white">What we store on your device.</b> Your game progress, streak, stats, display name and settings are kept in your browser's local storage. They are not sent to us.</p>
        <p><b className="text-white">Advertising.</b> {SITE_NAME} is funded by ads{ADS_ENABLED ? '' : ' (when enabled)'}, served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. Google's advertising cookies let it and its partners serve ads based on your visits to this site and/or other sites on the internet. You can opt out of personalised advertising at <a className="text-sun hover:underline" href="https://adssettings.google.com" target="_blank" rel="noreferrer">Google Ads Settings</a> or <a className="text-sun hover:underline" href="https://www.aboutads.info/choices" target="_blank" rel="noreferrer">aboutads.info</a>. See also <a className="text-sun hover:underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">how Google uses data from partner sites</a>.</p>
        <p><b className="text-white">Consent (EEA, UK, Switzerland).</b> Visitors in these regions are asked for consent through Google's consent message before personalised ads or advertising cookies are used. You can change your choice at any time from the privacy link in that message.</p>
        <p><b className="text-white">Hosting.</b> The site is hosted on Cloudflare, which processes standard request data (such as IP address) to deliver and protect the site.</p>
        <p><b className="text-white">Children.</b> The game is intended for players aged 13 and over. We do not knowingly collect personal information from children.</p>
        <p><b className="text-white">Contact.</b> Questions or requests: {contact}.</p>
      </Section>

      <Section id="terms" title="Terms">
        <p>The game is provided free, as is, without warranties. Scores, ranks and rarity statistics are for fun and may change or reset. Don't attempt to cheat, automate play or disrupt the service. Display names must not be offensive or impersonate others, and we may remove names that are. We may update these terms; continued use means you accept the latest version.</p>
      </Section>
    </article>
  );
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="card scroll-mt-24 space-y-3 p-5 sm:p-7">
      <h2 className="display text-3xl text-white">{title}</h2>
      {children}
    </section>
  );
}

function Q({ q, children }) {
  return (
    <div>
      <h3 className="font-semibold text-white">{q}</h3>
      <p className="mt-0.5">{children}</p>
    </div>
  );
}
