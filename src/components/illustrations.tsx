import { useId } from 'react';
import type { AvatarStyle, GiftId } from '../data/types';

const INK = '#203331';
const IVORY = '#F6F2EA';
const SAGE = '#A8B5A0';

/* ---------- Agency seal (wax) ---------- */

export function Seal({ className = '', title }: { className?: string; title?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </radialGradient>
        <path id={`${id}-ring`} d="M60 60 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" />
      </defs>
      <path
        d="M60 6c9 0 13 6 21 8s16-1 22 6 3 14 7 21 11 10 10 19-9 12-11 20 2 16-5 22-15 3-22 7-11 11-20 11-13-7-21-10-16 1-22-6-3-15-7-22S1 66 2 57s9-12 11-20-1-16 6-22 15-3 22-6S51 6 60 6Z"
        fill="var(--accent)"
      />
      <path
        d="M60 6c9 0 13 6 21 8s16-1 22 6 3 14 7 21 11 10 10 19-9 12-11 20 2 16-5 22-15 3-22 7-11 11-20 11-13-7-21-10-16 1-22-6-3-15-7-22S1 66 2 57s9-12 11-20-1-16 6-22 15-3 22-6S51 6 60 6Z"
        fill={`url(#${id}-g)`}
      />
      <circle cx="60" cy="60" r="44" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="29" fill="none" stroke={IVORY} strokeOpacity="0.5" strokeWidth="0.8" />
      <text fontFamily="var(--font-sans)" fontSize="7.4" fontWeight="600" letterSpacing="2.6" fill={IVORY} fillOpacity="0.92">
        <textPath href={`#${id}-ring`} startOffset="0">
          CHAPTER RECRUITMENT · GOOD PEOPLE ·
        </textPath>
      </text>
      <text x="60" y="73" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="40" fontStyle="italic" fontWeight="500" fill={IVORY}>
        C
      </text>
    </svg>
  );
}

/** Flat monogram used as the discreet agency signature. */
export function Monogram({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="16" cy="16" r="15" fill="var(--accent)" />
      <circle cx="16" cy="16" r="11.5" fill="none" stroke={IVORY} strokeOpacity="0.55" strokeWidth="0.7" />
      <text x="16" y="22" textAnchor="middle" fontFamily="var(--font-serif)" fontStyle="italic" fontSize="17" fill={IVORY}>
        C
      </text>
    </svg>
  );
}

/* ---------- Avatars: one coherent illustrated style ---------- */

export function Avatar({ style, size = 72, className = '' }: { style: AvatarStyle; size?: number; className?: string }) {
  const id = useId();
  const { bg, skin, hair, hairStyle, top } = style;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect width="80" height="80" fill={bg} />
        <circle cx="62" cy="16" r="9" fill="#fff" fillOpacity="0.35" />
        {hairStyle === 'long' && <path d="M22 40c0-14 8-22 18-22s18 8 18 22v22H22Z" fill={hair} />}
        {hairStyle === 'bun' && <circle cx="40" cy="14" r="7.5" fill={hair} />}
        <path d="M10 84c0-17 13-25 30-25s30 8 30 25Z" fill={top} />
        <path d="M33 50h14v9a7 7 0 0 1-14 0Z" fill={skin} />
        <path d="M33 53c4 3 10 3 14 0v-3H33Z" fill="#000" fillOpacity="0.12" />
        <ellipse cx="40" cy="38" rx="13" ry="15" fill={skin} />
        {hairStyle === 'short' && <path d="M26.500 37c-1.500-12 5-19 13.500-19s15 7 13.500 19c-2-6-5-9-13.500-9s-11.500 3-13.500 9Z" fill={hair} />}
        {hairStyle === 'long' && <path d="M26.500 38c-1-11 5-19 13.500-19s14.500 8 13.500 19c-3-7-7-10-14-10-6 0-10 4-13 10Z" fill={hair} />}
        {hairStyle === 'bun' && <path d="M26.500 37c-1.500-11 5-18 13.500-18s15 7 13.500 18c-2.500-5-6-8-13.500-8s-11 3-13.500 8Z" fill={hair} />}
        {hairStyle === 'curly' && (
          <g fill={hair}>
            <circle cx="29" cy="28" r="6" />
            <circle cx="35" cy="22" r="6.500" />
            <circle cx="43" cy="21" r="6.500" />
            <circle cx="50" cy="25" r="6" />
            <circle cx="53" cy="32" r="4.500" />
            <circle cx="27" cy="34" r="4.500" />
          </g>
        )}
        <path d="M35 44.500c3 2.500 7 2.500 10 0" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="1.400" strokeLinecap="round" />
        <circle cx="34.500" cy="38" r="1.300" fill="#000" fillOpacity="0.6" />
        <circle cx="45.500" cy="38" r="1.300" fill="#000" fillOpacity="0.6" />
      </g>
      <circle cx="40" cy="40" r="39.400" fill="none" stroke={INK} strokeOpacity="0.14" strokeWidth="1.200" />
    </svg>
  );
}

/* ---------- Gifts ---------- */

export function GiftArt({ id, className = '' }: { id: GiftId; className?: string }) {
  if (id === 'fresh-start')
    return (
      <svg viewBox="0 0 160 140" className={className} aria-hidden="true">
        <ellipse cx="80" cy="126" rx="44" ry="6" fill={INK} fillOpacity="0.1" />
        <g stroke="#5E7359" strokeWidth="2.400" strokeLinecap="round" fill="none">
          <path d="M80 86V44M80 70c-8-4-16-12-20-22M80 62c8-5 15-13 18-24M80 78c7-2 14-7 19-14" />
        </g>
        <g fill={SAGE} stroke="#5E7359" strokeWidth="1.400">
          <ellipse cx="80" cy="38" rx="7" ry="8.500" />
          <ellipse cx="58" cy="44" rx="6.500" ry="8" transform="rotate(-28 58 44)" />
          <ellipse cx="67" cy="58" rx="5.500" ry="7" transform="rotate(-40 67 58)" />
          <ellipse cx="100" cy="34" rx="6.500" ry="8" transform="rotate(24 100 34)" />
          <ellipse cx="92" cy="52" rx="5.500" ry="7" transform="rotate(38 92 52)" />
          <ellipse cx="102" cy="62" rx="5.500" ry="7" transform="rotate(52 102 62)" />
          <ellipse cx="70" cy="74" rx="5" ry="6.500" transform="rotate(-55 70 74)" />
        </g>
        <path d="M54 84h52l-6 38a5 5 0 0 1-5 4H65a5 5 0 0 1-5-4Z" fill="var(--accent)" />
        <path d="M54 84h52l-1.500 9H55.500Z" fill="#000" fillOpacity="0.14" />
        <rect x="50" y="78" width="60" height="9" rx="3" fill="var(--accent)" />
        <rect x="50" y="78" width="60" height="9" rx="3" fill="#fff" fillOpacity="0.16" />
        <path d="M66 100c8 3 20 3 28 0" stroke={IVORY} strokeOpacity="0.5" strokeWidth="1.400" fill="none" strokeLinecap="round" />
      </svg>
    );
  if (id === 'first-page')
    return (
      <svg viewBox="0 0 160 140" className={className} aria-hidden="true">
        <ellipse cx="80" cy="126" rx="50" ry="6" fill={INK} fillOpacity="0.1" />
        <g transform="rotate(-8 80 74)">
          <rect x="46" y="28" width="66" height="90" rx="5" fill={IVORY} stroke={INK} strokeOpacity="0.25" />
          <rect x="42" y="24" width="66" height="90" rx="5" fill={INK} />
          <rect x="42" y="24" width="10" height="90" rx="5" fill="#000" fillOpacity="0.22" />
          <rect x="92" y="24" width="5" height="90" fill="var(--accent)" />
          <rect x="58" y="46" width="26" height="15" rx="2" fill={IVORY} fillOpacity="0.92" />
          <path d="M62 51.500h18M62 55.500h11" stroke={INK} strokeOpacity="0.5" strokeWidth="1.200" strokeLinecap="round" />
          <path d="M70 114v9l4-3 4 3v-9" fill="var(--accent)" />
        </g>
        <g transform="rotate(34 118 72)">
          <rect x="114" y="30" width="8" height="70" rx="3.500" fill="#C9A45C" />
          <rect x="114" y="30" width="3" height="70" rx="1.500" fill="#fff" fillOpacity="0.35" />
          <rect x="114" y="44" width="8" height="3" fill={INK} fillOpacity="0.4" />
          <path d="M114 100h8l-4 12Z" fill={INK} />
          <rect x="122" y="32" width="2.500" height="22" rx="1.200" fill="#A8843F" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 160 140" className={className} aria-hidden="true">
      <ellipse cx="78" cy="126" rx="50" ry="6" fill={INK} fillOpacity="0.1" />
      <g fill="none" stroke="var(--accent)" strokeWidth="2.600" strokeLinecap="round">
        <path d="M64 42c-5-7 5-11 0-19" />
        <path d="M78 40c-5-8 5-12 0-21" />
        <path d="M92 42c-5-7 5-11 0-19" />
      </g>
      <ellipse cx="78" cy="116" rx="46" ry="8" fill={IVORY} stroke={INK} strokeOpacity="0.25" />
      <ellipse cx="78" cy="114" rx="30" ry="4.500" fill={INK} fillOpacity="0.08" />
      <path d="M106 66h8a13 13 0 0 1 0 26h-10" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M46 54h64v30a30 30 0 0 1-30 30h-4a30 30 0 0 1-30-30Z" fill={INK} />
      <path d="M46 54h10v32a30 30 0 0 0 12 25 30 30 0 0 1-22-27Z" fill="#fff" fillOpacity="0.1" />
      <ellipse cx="78" cy="54" rx="32" ry="6.500" fill="#6B4630" />
      <path d="M62 54c6-3 12 2 16 0s10-3 16 0" fill="none" stroke="#E9D6BD" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="78" cy="54" rx="32" ry="6.500" fill="none" stroke={IVORY} strokeOpacity="0.9" strokeWidth="2" />
      <g transform="rotate(-24 128 108)">
        <ellipse cx="128" cy="108" rx="9" ry="6" fill="#6B4630" />
        <path d="M120 108c5-2 11 2 16 0" stroke="#E9D6BD" strokeWidth="1.300" fill="none" />
      </g>
    </svg>
  );
}

/* ---------- Open parcel: the hero composition ---------- */

export function Parcel({ gift, name, className = '' }: { gift: GiftId | null; name: string; className?: string }) {
  return (
    <svg viewBox="0 0 420 380" className={className} role="img" aria-label={`An open welcome parcel for ${name}${gift ? ', with your chosen gift inside' : ''}`}>
      <ellipse cx="210" cy="346" rx="168" ry="14" fill={INK} fillOpacity="0.1" />
      {/* tissue */}
      <path d="M92 196c14-26 30-8 46-28s26-10 42-22 30 6 48-4 30-6 44 10 34 14 52 44Z" fill="#fff" fillOpacity="0.85" />
      <path d="M92 196c14-26 30-8 46-28s26-10 42-22 30 6 48-4 30-6 44 10 34 14 52 44Z" fill="none" stroke={INK} strokeOpacity="0.12" />
      {/* welcome card */}
      <g transform="rotate(-9 150 130)">
        <rect x="96" y="60" width="118" height="150" rx="6" fill="#FCFAF5" stroke={INK} strokeOpacity="0.16" />
        <text x="155" y="96" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="7" fontWeight="600" letterSpacing="2" fill="var(--accent-strong)">
          WELCOME
        </text>
        <text x="155" y="124" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="19" fontStyle="italic" fill={INK}>
          You’re in.
        </text>
        <path d="M118 142h74M118 152h74M118 162h50" stroke={INK} strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* first-day pass */}
      <g transform="rotate(7 286 120)">
        <rect x="230" y="70" width="112" height="140" rx="8" fill={INK} />
        <path d="M230 112h112" stroke={IVORY} strokeOpacity="0.35" strokeDasharray="3 5" />
        <text x="244" y="96" fontFamily="var(--font-sans)" fontSize="6.500" fontWeight="600" letterSpacing="1.800" fill={IVORY} fillOpacity="0.75">
          FIRST-DAY PASS
        </text>
        <text x="244" y="146" fontFamily="var(--font-serif)" fontSize="26" fill={IVORY}>
          08:45
        </text>
        <circle cx="322" cy="190" r="7" fill="var(--accent)" />
      </g>
      {/* gift slot */}
      {gift ? (
        <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <svg x="150" y="74" width="140" height="124" viewBox="0 0 160 140">
            <GiftArt id={gift} />
          </svg>
        </g>
      ) : (
        <g transform="rotate(-3 210 150)">
          <rect x="176" y="112" width="68" height="70" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeDasharray="4 4" />
          <path d="M176 136h68M210 112v70" stroke="var(--accent)" strokeWidth="5" />
          <path d="M210 112c-6-14-22-12-20-3s14 5 20 3Zm0 0c6-14 22-12 20-3s-14 5-20 3Z" fill="none" stroke="var(--accent)" strokeWidth="3.500" strokeLinejoin="round" />
        </g>
      )}
      {/* box */}
      <path d="M70 196h280v124a12 12 0 0 1-12 12H82a12 12 0 0 1-12-12Z" fill="#DCC3A1" />
      <path d="M70 196h280v22H70Z" fill="#000" fillOpacity="0.1" />
      <path d="M70 196 34 232a6 6 0 0 0 4 10h54l-22-46Z" fill="#CDB18B" />
      <path d="M350 196l36 36a6 6 0 0 1-4 10h-54l22-46Z" fill="#CDB18B" />
      <rect x="196" y="196" width="28" height="136" fill="var(--accent)" />
      <rect x="196" y="196" width="28" height="22" fill="#000" fillOpacity="0.14" />
      <path d="M70 320a12 12 0 0 0 12 12h256a12 12 0 0 0 12-12" fill="none" stroke={INK} strokeOpacity="0.12" />
      {/* tag */}
      <path d="M224 232c20 4 34 16 44 30" fill="none" stroke={INK} strokeOpacity="0.5" strokeWidth="1.200" />
      <g transform="rotate(14 286 280)">
        <path d="M252 262h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5h-58l-12-18Z" fill={IVORY} stroke={INK} strokeOpacity="0.2" />
        <circle cx="253" cy="280" r="3" fill="#DCC3A1" stroke={INK} strokeOpacity="0.3" />
        <text x="263" y="277" fontFamily="var(--font-sans)" fontSize="6" fontWeight="600" letterSpacing="1.400" fill={INK} fillOpacity="0.6">
          FOR
        </text>
        <text x="263" y="291" fontFamily="var(--font-serif)" fontSize="13" fontStyle="italic" fill={INK}>
          {name.length > 9 ? name.slice(0, 8) + '…' : name}
        </text>
      </g>
    </svg>
  );
}

/* ---------- Journey marks ---------- */

export function JourneyMark({ step, className = '' }: { step: 0 | 1 | 2 | 3; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.700, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {step === 0 && (
        <g {...common}>
          <rect x="7" y="11" width="26" height="19" rx="2.500" />
          <path d="m8 13 12 10 12-10" />
          <circle cx="20" cy="23.500" r="3" fill="var(--accent)" stroke="none" />
        </g>
      )}
      {step === 1 && (
        <g {...common}>
          <path d="M11 33V10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v23M7 33h26" />
          <circle cx="24.500" cy="21" r="1.600" fill="var(--accent)" stroke="none" />
          <path d="M16 13h8" />
        </g>
      )}
      {step === 2 && (
        <g {...common}>
          <path d="M8 27.500 9.500 22A11 11 0 1 1 14 27l-6 .5Z" />
          <path d="M15.500 18.500h9M15.500 22.500h5.500" stroke="var(--accent)" />
        </g>
      )}
      {step === 3 && (
        <g {...common}>
          <path d="M5 32 15 16l6 9 4-6 10 13Z" />
          <path d="M15 16V7l7 2.500-7 2.500" stroke="var(--accent)" />
        </g>
      )}
    </svg>
  );
}
