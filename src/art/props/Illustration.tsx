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
  'baguette', 'croissant', 'pain-chocolat', 'bread', 'sun', 'moon', 'wave', 'door', 'heart', 'please', 'raise-hand', 'yes', 'no', 'question', 'repeat', 'snail', 'badge', 'handshake', 'cake', 'globe', 'coins', 'give',
  'coffee', 'tea', 'hot-chocolate', 'juice', 'water', 'sugar', 'with', 'without', 'table', 'takeaway', 'bill',
  'where', 'ticket', 'train', 'platform', 'one-way', 'return', 'left', 'right', 'straight', 'toilets', 'clock',
  ...Object.keys(DIGITS),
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

const cup = (liquid: string, steam = true) => (
  <g>
    {steam && <path d="M42 26 q-6 -8 0 -16 M56 26 q-6 -8 0 -16" stroke="#9AA6B8" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
    <ellipse cx="48" cy="80" rx="34" ry="7" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
    <path d="M24 36 h48 l-5 40 h-38 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
    <path d="M72 44 c16 0 16 22 0 22" stroke="#C9CED6" strokeWidth="5" fill="none" />
    <ellipse cx="48" cy="37" rx="23" ry="5" fill={liquid} />
  </g>
);
const arrow = (rot: number, color = T) => (
  <g transform={`rotate(${rot} 50 50)`}>
    <rect x="8" y="8" width="84" height="84" rx="18" fill={C} stroke={color} strokeWidth="4" />
    <path d="M24 50 H70 M56 34 L74 50 L56 66" stroke={color} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const ART_MORE: Record<string, ReactNode> = {
  coffee: cup('#5B3A24'),
  tea: (
    <g>
      {cup('#C98A3A')}
      <path d="M62 34 L74 12" stroke="#9AA6B8" strokeWidth="2" />
      <rect x="70" y="6" width="12" height="10" rx="2" fill="#0D9997" />
    </g>
  ),
  'hot-chocolate': (
    <g>
      {cup('#7A4A2A')}
      <ellipse cx="44" cy="35" rx="10" ry="4" fill="#FFF8EE" />
      <ellipse cx="56" cy="36" rx="8" ry="3.5" fill="#FFF8EE" />
    </g>
  ),
  juice: (
    <g>
      <path d="M30 18 h40 l-6 70 h-28 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
      <path d="M32 36 h36 l-4.5 50 h-27 Z" fill={O} />
      <circle cx="70" cy="22" r="12" fill="#F5C04A" stroke="#E0A020" strokeWidth="2" />
      <path d="M70 12 v20 M60 22 h20" stroke="#E0A020" strokeWidth="1.5" />
      <path d="M52 12 L60 36" stroke="#E86A6A" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  water: (
    <g>
      <rect x="36" y="8" width="14" height="10" rx="2" fill="#2E4C78" />
      <path d="M34 18 h18 v8 l6 8 v52 a6 6 0 0 1 -6 6 h-18 a6 6 0 0 1 -6 -6 v-52 l6 -8 Z" fill="#9CCBE0" />
      <rect x="28" y="48" width="30" height="16" fill="#FFFFFF" opacity="0.85" />
      <path d="M66 46 h22 l-4 40 h-14 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2" />
      <path d="M67 58 h20 l-3 27 h-14 Z" fill="#9CCBE0" />
    </g>
  ),
  sugar: (
    <g>
      {[[20, 50], [44, 50], [68, 50], [32, 26], [56, 26]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="22" height="22" rx="3" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
          <path d={`M${x! + 4} ${y! + 6} h6`} stroke="#E7E9EF" strokeWidth="2" />
        </g>
      ))}
      <ellipse cx="50" cy="82" rx="38" ry="6" fill="#E7D3AE" />
    </g>
  ),
  with: (
    <g>
      <g transform="translate(-14 6) scale(0.8)">{cup('#5B3A24', false)}</g>
      <circle cx="74" cy="28" r="16" fill={T} />
      <path d="M74 19 v18 M65 28 h18" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      <rect x="62" y="58" width="20" height="20" rx="3" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
    </g>
  ),
  without: (
    <g>
      <g transform="translate(-14 6) scale(0.8)">{cup('#5B3A24', false)}</g>
      <rect x="62" y="58" width="20" height="20" rx="3" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
      <circle cx="72" cy="68" r="20" fill="none" stroke="#E86A6A" strokeWidth="5" />
      <path d="M58 82 L86 54" stroke="#E86A6A" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  table: (
    <g>
      <ellipse cx="50" cy="56" rx="40" ry="12" fill="#C98A55" />
      <rect x="46" y="62" width="8" height="30" fill="#8A5A34" />
      <rect x="32" y="88" width="36" height="5" rx="2" fill="#8A5A34" />
      <g transform="translate(26 16) scale(0.5)">{cup('#5B3A24')}</g>
      <path d="M8 40 v48 M8 62 h16 v26" stroke={N} strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  takeaway: (
    <g>
      <path d="M30 26 h40 l-6 62 h-28 Z" fill="#E7CFA6" />
      <rect x="27" y="18" width="46" height="10" rx="3" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2" />
      <rect x="33" y="46" width="34" height="14" fill={T} />
      <path d="M78 54 h16 m-6 -7 l7 7 l-7 7" stroke={O} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  bill: (
    <g>
      <path d="M24 10 h52 v80 l-8 -6 l-9 6 l-9 -6 l-9 6 l-9 -6 l-8 6 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2.5" />
      <path d="M34 26 h24 M34 38 h32 M34 50 h20" stroke="#9AA6B8" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M34 66 h32" stroke={N} strokeWidth="4.5" strokeLinecap="round" />
      <text x="66" y="62" textAnchor="end" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="12" fill={N}>€</text>
    </g>
  ),
  where: (
    <g>
      <rect x="8" y="14" width="84" height="72" rx="10" fill="#DFF2E6" />
      <path d="M8 60 C30 50 50 70 92 54" stroke="#E7D3AE" strokeWidth="8" fill="none" />
      <path d="M50 80 C34 60 30 50 30 40 A20 20 0 0 1 70 40 C70 50 66 60 50 80 Z" fill="#E86A6A" />
      <circle cx="50" cy="40" r="8" fill="#FFFFFF" />
      <text x="82" y="34" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="22" fill={N}>?</text>
    </g>
  ),
  ticket: (
    <g transform="rotate(-8 50 50)">
      <path d="M10 28 h80 v14 a8 8 0 0 0 0 16 v14 h-80 v-14 a8 8 0 0 0 0 -16 Z" fill={C} stroke={T} strokeWidth="4" />
      <path d="M64 30 v40" stroke={T} strokeWidth="2.5" strokeDasharray="4 4" />
      <path d="M20 42 h34 M20 54 h26" stroke={N} strokeWidth="4" strokeLinecap="round" />
      <rect x="70" y="40" width="12" height="20" rx="2" fill={O} />
    </g>
  ),
  train: (
    <g>
      <rect x="18" y="14" width="64" height="62" rx="14" fill={T} />
      <rect x="26" y="24" width="48" height="22" rx="4" fill="#E6F4F8" />
      <circle cx="32" cy="62" r="5" fill="#F5C04A" />
      <circle cx="68" cy="62" r="5" fill="#F5C04A" />
      <rect x="18" y="50" width="64" height="5" fill={O} />
      <path d="M30 76 L20 92 M70 76 L80 92 M24 86 h52" stroke={N} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  platform: (
    <g>
      <rect x="6" y="62" width="88" height="14" fill="#C9CED6" />
      <rect x="6" y="62" width="88" height="4" fill="#F5C04A" />
      <path d="M6 88 H94 M6 82 H94" stroke="#8A9BB6" strokeWidth="3" />
      <rect x="60" y="14" width="30" height="30" rx="6" fill="#2E4C78" />
      <text x="75" y="37" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="22" fill="#FFFFFF">7</text>
      <rect x="73" y="44" width="4" height="18" fill="#2E4C78" />
      <circle cx="28" cy="34" r="7" fill="#5C3A28" />
      <rect x="21" y="41" width="14" height="21" rx="5" fill={O} />
    </g>
  ),
  'one-way': (
    <g>
      <rect x="8" y="8" width="84" height="84" rx="18" fill={C} stroke={T} strokeWidth="4" />
      <circle cx="22" cy="50" r="7" fill={N} />
      <path d="M30 50 H70 M58 38 L72 50 L58 62" stroke={O} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 30 v40" stroke={N} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  return: (
    <g>
      <rect x="8" y="8" width="84" height="84" rx="18" fill={C} stroke={T} strokeWidth="4" />
      <path d="M22 38 H72 M62 28 L74 38 L62 48" stroke={O} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M78 64 H28 M38 54 L26 64 L38 74" stroke={T} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  left: arrow(180),
  right: arrow(0),
  straight: arrow(-90),
  toilets: (
    <g>
      <rect x="8" y="8" width="84" height="84" rx="18" fill="#2E4C78" />
      <circle cx="34" cy="28" r="7" fill="#FFFFFF" />
      <rect x="28" y="38" width="12" height="22" rx="3" fill="#FFFFFF" />
      <rect x="28" y="58" width="5" height="22" rx="2" fill="#FFFFFF" />
      <rect x="35" y="58" width="5" height="22" rx="2" fill="#FFFFFF" />
      <path d="M50 18 V82" stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="66" cy="28" r="7" fill="#FFFFFF" />
      <path d="M66 36 L56 64 H76 Z" fill="#FFFFFF" />
      <rect x="60" y="62" width="5" height="18" rx="2" fill="#FFFFFF" />
      <rect x="67" y="62" width="5" height="18" rx="2" fill="#FFFFFF" />
    </g>
  ),
  clock: (
    <g>
      <circle cx="50" cy="50" r="40" fill={C} stroke={N} strokeWidth="5" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="48.5" y="14" width="3" height={i % 3 ? 5 : 9} fill={N} transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <path d="M50 50 V24 M50 50 L32 60" stroke={N} strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="4" fill="#E86A6A" />
    </g>
  ),
};
Object.assign(ART, ART_MORE);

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
