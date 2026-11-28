import { useId } from 'react';

/** Small antique-gold lotus used between sections. */
export function LotusMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`lotus-mark ${className}`.trim()} viewBox="0 0 56 30" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 27 C21 20 21 11 28 3 C35 11 35 20 28 27Z" />
        <path d="M26 27 C16 25 8 19 7 11 C15 12 22 17 26 27Z" />
        <path d="M30 27 C40 25 48 19 49 11 C41 12 34 17 30 27Z" />
        <path d="M22 28 C12 29 4 26 1 21 M34 28 C44 29 52 26 55 21" />
      </g>
    </svg>
  );
}

/** Hairline – lotus – hairline. */
export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`divider ${className}`.trim()} aria-hidden="true">
      <span />
      <LotusMark />
      <span />
    </div>
  );
}

/** Location emblem for the venue section: a pin inside a medallion, resting on a lotus. */
export function VenueArt() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="venue-art" viewBox="0 0 160 170" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="170">
          <stop offset="0" stopColor="#d8bd80" />
          <stop offset=".6" stopColor="#b69659" />
          <stop offset="1" stopColor="#8f6f36" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${uid}-g)`} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="80" cy="76" r="62" strokeWidth="1.6" />
        <circle cx="80" cy="76" r="55" strokeWidth="1" strokeDasharray="1 5" />
        <path d="M80 28 C60 28 46 43 46 62 C46 86 80 118 80 118 C80 118 114 86 114 62 C114 43 100 28 80 28Z" strokeWidth="2.2" fill="#fbf4e4" />
        <circle cx="80" cy="62" r="13" strokeWidth="1.8" />
        <path d="M80 70 C74 65 74 59 80 53 C86 59 86 65 80 70Z" strokeWidth="1.2" fill="#e8c9c5" />
        <path d="M80 160 C70 153 70 144 80 136 C90 144 90 153 80 160Z" strokeWidth="1.3" fill="#fbf4e4" />
        <path d="M78 160 C64 158 54 152 52 144 C62 145 72 150 78 160Z" strokeWidth="1.3" fill="#fbf4e4" />
        <path d="M82 160 C96 158 106 152 108 144 C98 145 88 150 82 160Z" strokeWidth="1.3" fill="#fbf4e4" />
        <path d="M44 162 H116" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
