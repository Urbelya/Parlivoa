/**
 * Bibliothèque d'illustrations vectorielles originales (pas d'émojis) — viewBox 0 0 100 100.
 * Chaque clé est référencée par le contenu (VocabItem.image) et vérifiée par le validateur.
 */
import type { ReactNode } from 'react';

const N = '#10233F';
const T = '#0D9997';
const O = '#FF9B42';
const C = '#FFF8EE';
const CRUST = '#D9A05B';
const CRUST_D = '#B5773A';

const DIGITS: Record<string, { n: number; dev: string; tib: string }> = {
  n1: { n: 1, dev: '१', tib: '༡' }, n2: { n: 2, dev: '२', tib: '༢' }, n3: { n: 3, dev: '३', tib: '༣' }, n4: { n: 4, dev: '४', tib: '༤' }, n5: { n: 5, dev: '५', tib: '༥' },
  n6: { n: 6, dev: '६', tib: '༦' }, n7: { n: 7, dev: '७', tib: '༧' }, n8: { n: 8, dev: '८', tib: '༨' }, n9: { n: 9, dev: '९', tib: '༩' }, n10: { n: 10, dev: '१०', tib: '༡༠' },
  n20: { n: 20, dev: '२०', tib: '༢༠' }, n30: { n: 30, dev: '३०', tib: '༣༠' }, n40: { n: 40, dev: '४०', tib: '༤༠' },
};

export const ILLUSTRATION_KEYS = [
  'baguette', 'croissant', 'pain-chocolat', 'bread', 'sun', 'moon', 'wave', 'door', 'heart', 'please', 'raise-hand', 'yes', 'no', 'question', 'repeat', 'snail', 'badge', 'handshake', 'cake', 'globe', 'coins', 'give', ...Object.keys(DIGITS),
] as const;

const hand = (x: number, y: number, r = 0, fill = '#C98B62') => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x="-9" y="-4" width="18" height="22" rx="8" fill={fill} />
    <rect x="-9" y="-16" width="5" height="16" rx="2.5" fill={fill} />
    <rect x="-3.5" y="-19" width="5" height="18" rx="2.5" fill={fill} />
    <rect x="2" y="-17" width="5" height="16" rx="2.5" fill={fill} />
    <rect x="7" y="-6" width="5" height="12" rx="2.5" fill={fill} transform="rotate(30 9 0)" />
  </g>
);

export function Croissant({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M10 62 C14 40 36 28 50 28 C64 28 86 40 90 62 C80 58 74 64 70 70 C62 60 56 58 50 58 C44 58 38 60 30 70 C26 64 20 58 10 62 Z" fill={CRUST} />
      <path d="M36 34 C40 46 42 54 42 60 M50 28 L50 58 M64 34 C60 46 58 54 58 60" stroke={CRUST_D} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M22 44 C30 40 40 38 46 40" stroke="#F2C98A" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Baguette({ x = 0, y = 0, s = 1, r = -30 }: { x?: number; y?: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r} 50 50)`}>
      <rect x="4" y="40" width="92" height="22" rx="11" fill={CRUST} />
      <rect x="8" y="42" width="84" height="8" rx="4" fill="#F2C98A" opacity="0.6" />
      {[20, 38, 56, 74].map((cx) => (
        <path key={cx} d={`M${cx} 46 q8 3 12 10`} stroke={CRUST_D} strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

export function PainChocolat({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="16" y="34" width="68" height="34" rx="10" fill={CRUST} />
      <path d="M20 44 h60 M20 56 h60" stroke={CRUST_D} strokeWidth="2.5" />
      <rect x="12" y="40" width="9" height="8" rx="3" fill="#4A2A1C" />
      <rect x="79" y="40" width="9" height="8" rx="3" fill="#4A2A1C" />
      <rect x="12" y="54" width="9" height="8" rx="3" fill="#4A2A1C" />
      <rect x="79" y="54" width="9" height="8" rx="3" fill="#4A2A1C" />
    </g>
  );
}

const ART: Record<string, ReactNode> = {
  baguette: <Baguette />,
  croissant: <Croissant />,
  'pain-chocolat': <PainChocolat />,
  bread: (
    <g>
      <ellipse cx="50" cy="56" rx="38" ry="26" fill={CRUST} />
      <path d="M28 46 q10 10 4 22 M46 40 q10 12 4 28 M64 42 q10 12 4 26" stroke={CRUST_D} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  sun: (
    <g>
      <circle cx="50" cy="50" r="20" fill={O} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="47" y="10" width="6" height="14" rx="3" fill={O} transform={`rotate(${i * 45} 50 50)`} />
      ))}
    </g>
  ),
  moon: (
    <g>
      <rect x="6" y="6" width="88" height="88" rx="20" fill={N} />
      <path d="M58 22 A28 28 0 1 0 72 72 A22 22 0 1 1 58 22 Z" fill="#F5C04A" />
      <circle cx="26" cy="30" r="2.5" fill={C} />
      <circle cx="76" cy="40" r="2" fill={C} />
      <circle cx="34" cy="72" r="1.8" fill={C} />
    </g>
  ),
  wave: (
    <g>
      {hand(50, 56, -15)}
      <path d="M24 36 q-6 10 0 20 M16 30 q-10 16 0 32 M76 36 q6 10 0 20" stroke={T} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  door: (
    <g>
      <rect x="26" y="12" width="40" height="78" rx="4" fill={T} />
      <rect x="30" y="16" width="32" height="70" rx="3" fill="#0A7C7A" />
      <circle cx="56" cy="52" r="3.5" fill="#F5C04A" />
      <path d="M70 52 h20 m-8 -8 l8 8 l-8 8" stroke={O} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  heart: <path d="M50 84 C20 64 10 46 16 32 C22 18 42 16 50 32 C58 16 78 18 84 32 C90 46 80 64 50 84 Z" fill="#E86A6A" />,
  please: (
    <g>
      {hand(42, 58, 15)}
      {hand(58, 58, -15)}
      <path d="M50 18 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#F5C04A" />
    </g>
  ),
  'raise-hand': (
    <g>
      <circle cx="40" cy="70" r="14" fill="#8D5A3B" />
      <path d="M22 100 C22 84 58 84 58 100 Z" fill={T} />
      <path d="M52 82 L66 44" stroke={T} strokeWidth="9" strokeLinecap="round" />
      {hand(68, 36, 10, '#8D5A3B')}
    </g>
  ),
  yes: (
    <g>
      <circle cx="50" cy="50" r="38" fill="#D6F2E0" />
      <path d="M32 52 l12 12 24 -28" stroke="#1F7A43" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  no: (
    <g>
      <circle cx="50" cy="50" r="38" fill="#E7E9EF" />
      <path d="M36 36 l28 28 M64 36 l-28 28" stroke={N} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  question: (
    <g>
      <path d="M14 20 h72 a8 8 0 0 1 8 8 v40 a8 8 0 0 1 -8 8 h-40 l-16 14 v-14 h-16 a8 8 0 0 1 -8 -8 v-40 a8 8 0 0 1 8 -8 Z" fill={T} />
      <text x="50" y="64" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="44" fill={C}>?</text>
    </g>
  ),
  repeat: (
    <g>
      <path d="M14 20 h72 a8 8 0 0 1 8 8 v40 a8 8 0 0 1 -8 8 h-40 l-16 14 v-14 h-16 a8 8 0 0 1 -8 -8 v-40 a8 8 0 0 1 8 -8 Z" fill={O} />
      <path d="M34 50 a16 16 0 0 1 28 -10 M66 50 a16 16 0 0 1 -28 10" stroke={N} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M62 30 v10 h-10 M38 70 v-10 h10" stroke={N} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  snail: (
    <g>
      <path d="M10 78 C30 78 60 78 88 74 C84 66 76 64 70 66 L70 72 Z" fill="#9CCBE0" />
      <circle cx="46" cy="54" r="24" fill={O} />
      <path d="M46 54 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -16 0 a16 16 0 1 1 30 0" stroke="#A84E07" strokeWidth="3.5" fill="none" />
      <path d="M78 66 L84 46 M86 68 L94 50" stroke="#7AB2CC" strokeWidth="3" strokeLinecap="round" />
      <circle cx="84" cy="46" r="3" fill={N} />
      <circle cx="94" cy="50" r="3" fill={N} />
    </g>
  ),
  badge: (
    <g>
      <rect x="10" y="26" width="80" height="54" rx="10" fill={C} stroke={T} strokeWidth="4" />
      <rect x="10" y="26" width="80" height="18" rx="9" fill={T} />
      <rect x="20" y="54" width="50" height="6" rx="3" fill={N} />
      <rect x="20" y="66" width="34" height="6" rx="3" fill="#8A9BB6" />
      <rect x="44" y="14" width="12" height="16" rx="3" fill={O} />
    </g>
  ),
  handshake: (
    <g>
      <path d="M6 48 L30 40 L52 54 L40 64 Z" fill={T} />
      <path d="M94 48 L70 40 L48 54 L60 64 Z" fill={O} />
      <path d="M32 44 C44 40 56 40 68 46 L64 62 C56 70 44 70 36 62 Z" fill="#C98B62" />
      <path d="M44 50 l14 8 M40 56 l12 8" stroke="#A86B47" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  cake: (
    <g>
      <rect x="18" y="50" width="64" height="34" rx="8" fill="#F3D9B1" />
      <path d="M18 58 q8 8 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#E86A6A" strokeWidth="5" />
      <rect x="34" y="30" width="5" height="20" rx="2" fill={T} />
      <rect x="48" y="26" width="5" height="24" rx="2" fill={O} />
      <rect x="62" y="30" width="5" height="20" rx="2" fill={T} />
      <path d="M36 22 q3 4 0 8 q-3 -4 0 -8 M50 18 q3 4 0 8 q-3 -4 0 -8 M64 22 q3 4 0 8 q-3 -4 0 -8" fill="#F5C04A" />
    </g>
  ),
  globe: (
    <g>
      <circle cx="50" cy="50" r="38" fill="#9CCBE0" />
      <path d="M30 26 C40 30 44 40 38 48 C30 54 34 64 26 70 C18 60 16 40 30 26 Z M58 16 C66 22 76 22 82 32 C78 40 66 38 62 46 C58 56 70 62 66 76 C58 82 52 70 54 60 C56 48 48 40 52 30 Z" fill={T} />
      <path d="M50 12 v76 M12 50 h76" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
    </g>
  ),
  coins: (
    <g>
      <ellipse cx="38" cy="70" rx="24" ry="9" fill="#B98A2E" />
      <rect x="14" y="56" width="48" height="14" fill="#D9A93E" />
      <ellipse cx="38" cy="56" rx="24" ry="9" fill="#F5C04A" />
      <circle cx="66" cy="44" r="22" fill="#C9CED6" />
      <circle cx="66" cy="44" r="15" fill="#F5C04A" />
      <text x="66" y="51" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="20" fill={N}>€</text>
    </g>
  ),
  give: (
    <g>
      <path d="M34 28 L66 28 L62 72 L38 72 Z" fill="#E7CFA6" />
      <rect x="44" y="12" width="9" height="30" rx="4" fill={CRUST} transform="rotate(-10 48 26)" />
      {hand(30, 76, 70)}
      {hand(70, 76, -70)}
    </g>
  ),
};

for (const [k, d] of Object.entries(DIGITS)) {
  const dots = d.n <= 10 ? d.n : 0;
  ART[k] = (
    <g>
      <rect x="8" y="8" width="84" height="84" rx="18" fill={C} stroke={T} strokeWidth="4" />
      <text x="50" y={dots ? 52 : 62} textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize={dots ? 36 : 40} fill={N}>
        {d.n}
      </text>
      {dots > 0 &&
        Array.from({ length: dots }, (_, i) => {
          const row = Math.floor(i / 5);
          const col = i % 5;
          const perRow = Math.min(5, dots - row * 5);
          return <circle key={i} cx={50 + (col - (perRow - 1) / 2) * 12} cy={68 + row * 12} r="4.5" fill={O} />;
        })}
    </g>
  );
}

export function Illustration({ name, size = 96, label, className }: { name: string; size?: number; label?: string; className?: string }) {
  const art = ART[name];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role={label ? 'img' : undefined} aria-hidden={label ? undefined : true} aria-label={label} className={className}>
      {art ?? <circle cx="50" cy="50" r="30" fill="#E7E9EF" />}
    </svg>
  );
}

export function hasIllustration(name: string) {
  return name in ART;
}
