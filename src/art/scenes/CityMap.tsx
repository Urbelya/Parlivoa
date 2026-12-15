/**
 * Carte illustrée de la ville (aventure). Chaque quartier = un ensemble de compétences.
 * Les quartiers non développés sont dessinés dans la brume, clairement marqués « en préparation ».
 */
import type { District } from '../../content/types';

const W = 400;
const H = 560;
const px = (d: District) => ({ x: (d.x / 100) * W, y: (d.y / 100) * H });

export function Landmark({ kind, locked }: { kind: District['landmark']; locked?: boolean }) {
  const f = locked ? { filter: 'grayscale(0.85) opacity(0.6)' } : undefined;
  switch (kind) {
    case 'station':
      return (
        <g style={f}>
          <rect x="-34" y="-30" width="68" height="34" rx="3" fill="#F3D9B1" />
          <path d="M-40 -30 L0 -52 L40 -30 Z" fill="#2E4C78" />
          <circle cx="0" cy="-38" r="7" fill="#FFF8EE" stroke="#10233F" strokeWidth="2" />
          <path d="M0 -38 v-4 M0 -38 h3" stroke="#10233F" strokeWidth="1.5" />
          {[-24, -8, 8].map((x) => (
            <rect key={x} x={x} y="-22" width="12" height="26" rx="6" fill="#2E4C78" opacity="0.8" />
          ))}
          <path d="M-46 12 H46 M-46 18 H46" stroke="#8A9BB6" strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${-44 + i * 11} 10 v10`} stroke="#8A5A34" strokeWidth="2" />
          ))}
        </g>
      );
    case 'cafe':
      return (
        <g style={f}>
          <rect x="-30" y="-34" width="60" height="38" rx="3" fill="#FFE3C7" />
          <path d="M-34 -34 h68 l-4 12 h-60 Z" fill="#0D9997" />
          {[-30, -18, -6, 6, 18].map((x) => (
            <path key={x} d={`M${x} -22 q6 6 12 0`} fill="#FFF8EE" />
          ))}
          <rect x="-8" y="-16" width="16" height="20" rx="2" fill="#7A4A2A" />
          <circle cx="-38" cy="8" r="6" fill="#FF9B42" />
          <circle cx="38" cy="8" r="6" fill="#FF9B42" />
          <path d="M-38 8 v8 M38 8 v8" stroke="#10233F" strokeWidth="2" />
        </g>
      );
    case 'bakery':
      return (
        <g style={f}>
          <rect x="-32" y="-40" width="64" height="44" rx="3" fill="#F8EAD3" />
          <path d="M-36 -40 h72 l-4 12 h-64 Z" fill="#FF9B42" />
          {[-30, -16, -2, 12].map((x) => (
            <path key={x} d={`M${x} -28 q7 7 14 0`} fill="#FFF8EE" />
          ))}
          <rect x="-26" y="-20" width="22" height="18" rx="2" fill="#BFE3F2" />
          <rect x="6" y="-20" width="16" height="24" rx="2" fill="#7A4A2A" />
          <rect x="-24" y="-12" width="18" height="4" rx="2" fill="#D9A05B" transform="rotate(-20 -15 -10)" />
          <rect x="-20" y="-58" width="40" height="14" rx="4" fill="#10233F" />
          <rect x="-14" y="-54" width="28" height="6" rx="3" fill="#D9A05B" />
        </g>
      );
    case 'market':
      return (
        <g style={f}>
          {[-26, 0, 26].map((x, i) => (
            <g key={x}>
              <rect x={x - 11} y="-14" width="22" height="16" fill="#F3D9B1" />
              <path d={`M${x - 13} -14 h26 l-3 -10 h-20 Z`} fill={['#E86A6A', '#0D9997', '#FF9B42'][i]} />
              <circle cx={x - 4} cy="-6" r="3" fill="#E86A6A" />
              <circle cx={x + 4} cy="-6" r="3" fill="#7CB342" />
            </g>
          ))}
        </g>
      );
    case 'bus':
      return (
        <g style={f}>
          <rect x="-36" y="-26" width="64" height="28" rx="7" fill="#0D9997" />
          {[-30, -16, -2, 12].map((x) => (
            <rect key={x} x={x} y="-20" width="11" height="10" rx="2" fill="#BFE3F2" />
          ))}
          <circle cx="-22" cy="4" r="6" fill="#10233F" />
          <circle cx="16" cy="4" r="6" fill="#10233F" />
          <path d="M38 6 V-34" stroke="#10233F" strokeWidth="3" />
          <rect x="30" y="-46" width="16" height="14" rx="3" fill="#FF9B42" />
        </g>
      );
    case 'office':
      return (
        <g style={f}>
          <rect x="-20" y="-70" width="40" height="74" rx="2" fill="#2E4C78" />
          {Array.from({ length: 6 }, (_, r) =>
            [-12, 0, 12].map((x) => <rect key={`${r}${x}`} x={x - 4} y={-62 + r * 11} width="8" height="6" rx="1" fill="#BFE3F2" opacity="0.8" />),
          )}
          <rect x="22" y="-36" width="26" height="40" rx="2" fill="#1B3558" />
        </g>
      );
    case 'pharmacy':
      return (
        <g style={f}>
          <rect x="-26" y="-32" width="52" height="36" rx="3" fill="#FFF8EE" />
          <rect x="-8" y="-54" width="16" height="16" rx="3" fill="#0D9997" />
          <path d="M0 -51 v10 M-5 -46 h10" stroke="#FFF8EE" strokeWidth="3" />
          <rect x="-6" y="-14" width="12" height="18" rx="2" fill="#7A4A2A" />
        </g>
      );
    default:
      return <circle r="20" fill="#8A9BB6" />;
  }
}

export function CityMapBackground() {
  return (
    <g>
      <defs>
        <linearGradient id="map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#FFF8EE" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="#F6EEDB" />
      <rect width={W} height="70" fill="url(#map-sky)" />
      {/* Montagnes à l'horizon : rappel du logo et de l'origine des apprenants */}
      <path d="M0 70 L50 28 L86 56 L132 14 L176 52 L214 30 L262 62 L310 20 L352 50 L400 34 L400 80 L0 80 Z" fill="#8A9BB6" opacity="0.55" />
      <path d="M132 14 L122 26 L132 24 L140 28 Z M310 20 L300 32 L310 30 L318 34 Z" fill="#FFF8EE" />
      {/* Parc */}
      <path d="M240 260 C300 240 380 250 400 290 L400 400 C340 410 270 380 240 340 Z" fill="#CDEFEC" />
      {[[270, 300], [300, 330], [350, 300], [330, 360], [380, 340]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="12" fill="#7FC7B2" />
          <rect x={x! - 2} y={y! + 8} width="4" height="8" fill="#8A5A34" />
        </g>
      ))}
      {/* Rivière */}
      <path d="M-10 470 C80 440 120 500 200 470 C280 440 320 500 410 460 L410 490 C320 530 280 470 200 500 C120 530 80 470 -10 500 Z" fill="#9CCBE0" />
      <path d="M150 485 h40" stroke="#FFF8EE" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      {/* Rues */}
      <g stroke="#E7D3AE" strokeWidth="18" fill="none" strokeLinecap="round">
        <path d="M80 420 C120 360 100 260 120 200 C140 140 220 110 300 120" />
        <path d="M80 420 C160 360 220 340 256 330" />
        <path d="M120 200 C80 170 50 140 30 120" />
        <path d="M300 120 C330 200 330 360 336 440" />
      </g>
      <g stroke="#FFF8EE" strokeWidth="2" strokeDasharray="6 8" fill="none">
        <path d="M80 420 C120 360 100 260 120 200 C140 140 220 110 300 120" />
        <path d="M80 420 C160 360 220 340 256 330" />
      </g>
      {/* Maisons décoratives */}
      {[[180, 230], [200, 380], [40, 300], [360, 200], [170, 160]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-12" y="-12" width="24" height="18" fill={['#FFE3C7', '#F3D9B1', '#F8EAD3'][i % 3]} />
          <path d="M-15 -12 L0 -24 L15 -12 Z" fill={['#E86A6A', '#2E4C78', '#0D9997'][i % 3]} />
          <rect x="-4" y="-4" width="8" height="10" fill="#7A4A2A" />
        </g>
      ))}
    </g>
  );
}

export const MAP_SIZE = { W, H };
export { px as districtPoint };
