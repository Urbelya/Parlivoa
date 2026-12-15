/**
 * Décor animé de la boulangerie — 3 plans (fond, personnage, premier plan) avec effet de profondeur,
 * clients en arrière-plan, objets interactifs (vitrine, sachet, caisse). Piloté par l'état de la scène.
 */
import type { CharacterAction } from '../../content/types';
import { CHARACTERS } from '../../content/characters';
import { Person } from '../characters/Person';
import { Baguette, Croissant, PainChocolat } from '../props/Illustration';
import { priceWritten } from '../../audio/speech';

export type PropState = 'shelf' | 'counter' | 'bag' | 'hidden' | 'customer';
export interface BakeryStageProps {
  shot: 'wide' | 'medium' | 'close';
  camille: { action: CharacterAction; talking: boolean };
  props: Record<string, PropState>;
  price: number | null;
  onTapItem?: (vocabId: string) => void;
  paused?: boolean;
  title: string;
}

const SHOTS = { wide: 1, medium: 1.18, close: 1.36 };

export function BakeryStage({ shot, camille, props, price, onTapItem, paused, title }: BakeryStageProps) {
  const s = SHOTS[shot];
  const layer = (k: number) => ({
    transform: `scale(${1 + (s - 1) * k})`,
    transformOrigin: '200px 170px',
    transition: 'transform 900ms cubic-bezier(0.22,1,0.36,1)',
  });
  const bagGone = props.bag === 'customer';
  const tap = (id: string) => (onTapItem ? { onClick: () => onTapItem(id), style: { cursor: 'pointer' } as const, role: 'button', 'aria-label': id } : {});

  return (
    <svg viewBox="0 0 400 320" className={`block h-full w-full ${paused ? '[&_*]:![animation-play-state:paused]' : ''}`} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bk-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8EAD3" />
          <stop offset="1" stopColor="#F1D9B5" />
        </linearGradient>
        <linearGradient id="bk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#E6F4F8" />
        </linearGradient>
        <radialGradient id="bk-glow">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bk-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.4" />
        </linearGradient>
        <clipPath id="bk-window">
          <rect x="16" y="42" width="102" height="126" rx="8" />
        </clipPath>
      </defs>

      {/* ===== Plan du fond ===== */}
      <g style={layer(0.5)}>
        <rect width="400" height="320" fill="url(#bk-wall)" />
        <g opacity="0.25" stroke="#E2C394" strokeWidth="1">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${30 + i * 22} H400`} />
          ))}
        </g>
        {/* Fenêtre sur la rue */}
        <rect x="10" y="36" width="114" height="138" rx="12" fill="#7A4A2A" />
        <g clipPath="url(#bk-window)">
          <rect x="16" y="42" width="102" height="126" fill="url(#bk-sky)" />
          <path d="M16 120 L40 92 L58 108 L84 78 L118 116 L118 168 L16 168 Z" fill="#9CCBE0" opacity="0.6" />
          <rect x="20" y="110" width="34" height="58" fill="#F3D9B1" />
          <rect x="58" y="96" width="30" height="72" fill="#FFE3C7" />
          <rect x="90" y="116" width="28" height="52" fill="#F3D9B1" />
          {[26, 40, 64, 76, 96].map((x, i) => (
            <rect key={i} x={x} y={i % 2 ? 106 : 122} width="8" height="10" rx="1" fill="#2E4C78" opacity="0.5" />
          ))}
          <rect x="16" y="156" width="102" height="12" fill="#C9CED6" />
          {/* Passant qui marche dehors */}
          <g className="anim-drift" style={{ animationDuration: '9s' }}>
            <circle cx="66" cy="132" r="5" fill="#2E4C78" />
            <rect x="61" y="137" width="10" height="18" rx="4" fill="#6B4E9B" />
          </g>
        </g>
        <path d="M67 42 V168 M16 105 H118" stroke="#7A4A2A" strokeWidth="5" />
        <rect x="6" y="170" width="122" height="8" rx="3" fill="#5E3820" />
        <text x="67" y="30" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="11" fill="#A84E07" letterSpacing="1">BOULANGERIE</text>

        {/* Ardoise des prix (lecture réelle de prix) */}
        <g>
          <rect x="138" y="8" width="126" height="76" rx="6" fill="#8A5A34" />
          <rect x="143" y="13" width="116" height="66" rx="4" fill="#26333F" />
          <g fontFamily="Baloo 2, sans-serif" fontWeight="600" fontSize="9" fill="#FFF8EE">
            <text x="149" y="28">Baguette</text>
            <text x="253" y="28" textAnchor="end">1,20 €</text>
            <text x="149" y="43">Croissant</text>
            <text x="253" y="43" textAnchor="end">1,10 €</text>
            <text x="149" y="58">Pain au chocolat</text>
            <text x="253" y="58" textAnchor="end">1,30 €</text>
            <text x="149" y="73" fontSize="8" fill="#FF9B42">Bonne journée !</text>
          </g>
        </g>

        {/* Étagères à pain */}
        <g>
          <rect x="272" y="40" width="122" height="150" rx="6" fill="#B07A4A" />
          <rect x="278" y="46" width="110" height="140" fill="#8A5A34" />
          {[90, 136, 182].map((y) => (
            <rect key={y} x="274" y={y} width="118" height="7" rx="2" fill="#C98A55" />
          ))}
          {/* Panier de baguettes */}
          <g {...tap('v.baguette')}>
            {props.baguette === 'shelf' && <Baguette x={275} y={39} s={0.42} r={-72} />}
            <Baguette x={287} y={39} s={0.42} r={-66} />
            <Baguette x={299} y={39} s={0.42} r={-76} />
            <Baguette x={311} y={39} s={0.42} r={-68} />
            <path d="M286 74 h52 l-6 18 h-40 Z" fill="#D7A86E" />
            <path d="M290 80 h44 M292 86 h40" stroke="#A8763E" strokeWidth="2" />
          </g>
          {/* Boules de pain */}
          <g {...tap('v.pain')}>
            {[300, 328, 356].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="126" rx="13" ry="9" fill="#D9A05B" />
                <path d={`M${x - 6} 122 q3 4 0 8 M${x + 2} 120 q3 5 0 10`} stroke="#B5773A" strokeWidth="2" fill="none" />
              </g>
            ))}
          </g>
          {[300, 340].map((x) => (
            <g key={x}>
              <rect x={x - 14} y="160" width="28" height="22" rx="4" fill="#E7CFA6" />
              <path d={`M${x - 14} 166 h28`} stroke="#D7B988" strokeWidth="3" />
            </g>
          ))}
        </g>

        {/* Lampes suspendues */}
        {[110, 300].map((x) => (
          <g key={x}>
            <path d={`M${x} 0 V18`} stroke="#3A2A22" strokeWidth="2" />
            <path d={`M${x - 14} 30 Q${x} 10 ${x + 14} 30 Z`} fill="#FF9B42" />
            <circle cx={x} cy="44" r="46" fill="url(#bk-glow)" />
          </g>
        ))}

        {/* Clients qui attendent (figurants) */}
        <g className="anim-bob" style={{ animationDuration: '4.2s' }}>
          <svg x="18" y="118" width="62" height="124">
            <Person look={CHARACTERS.thomas.look} action="idle" look_at="right" muted />
          </svg>
        </g>
        <g className="anim-bob" style={{ animationDuration: '5s', animationDelay: '0.8s' }}>
          <svg x="68" y="124" width="56" height="112">
            <Person look={CHARACTERS.nora.look} action="think" look_at="right" muted />
          </svg>
        </g>
      </g>

      {/* ===== Plan du personnage ===== */}
      <g style={layer(1)}>
        <svg x="126" y="78" width="148" height="296">
          <Person look={CHARACTERS.camille.look} action={camille.action} talking={camille.talking} title="Camille" />
        </svg>
      </g>

      {/* ===== Premier plan : comptoir ===== */}
      <g style={layer(1.35)}>
        {/* Comptoir */}
        <rect x="-20" y="232" width="440" height="100" fill="#A8683A" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${-20 + i * 40} 240 V320`} stroke="#8E5530" strokeWidth="2" />
        ))}
        <rect x="-20" y="224" width="440" height="14" rx="4" fill="#C98A55" />
        <rect x="-20" y="236" width="440" height="4" fill="#000" opacity="0.08" />

        {/* Vitrine des viennoiseries (objets interactifs : toucher pour entendre le mot) */}
        <g>
          <rect x="14" y="180" width="200" height="48" rx="6" fill="#FFF8EE" opacity="0.6" />
          <g {...tap('v.croissant')}>
            <Croissant x={18} y={176} s={0.48} />
            <Croissant x={58} y={176} s={0.48} />
            {props.croissant === 'shelf' && <Croissant x={38} y={192} s={0.48} />}
          </g>
          <g {...tap('v.pain-chocolat')}>
            <PainChocolat x={104} y={180} s={0.46} />
            <PainChocolat x={136} y={180} s={0.46} />
            <PainChocolat x={120} y={194} s={0.46} />
          </g>
          {/* Tartes */}
          <g>
            <ellipse cx="190" cy="214" rx="16" ry="6" fill="#D9A05B" />
            <ellipse cx="190" cy="212" rx="13" ry="4.5" fill="#E86A6A" />
          </g>
          <rect x="14" y="170" width="200" height="58" rx="6" fill="url(#bk-glass)" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2" />
          <path d="M28 176 L60 222 M44 176 L70 214" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" />
        </g>

        {/* Sachet en papier */}
        <g
          style={{
            transform: bagGone ? 'translate(-60px, 90px) scale(1.5)' : 'none',
            opacity: bagGone ? 0 : 1,
            transformOrigin: '258px 210px',
            transition: 'transform 1100ms cubic-bezier(0.65,0,0.35,1), opacity 1100ms ease',
          }}
        >
          {props.baguette === 'bag' || props.baguette === 'customer' ? <Baguette x={238} y={154} s={0.5} r={-80} /> : null}
          {props.croissant === 'bag' || props.croissant === 'customer' ? <Croissant x={233} y={174} s={0.34} /> : null}
          <path d="M236 192 L282 192 L278 232 L240 232 Z" fill="#E7CFA6" />
          <path d="M236 192 L282 192 L280 200 L238 200 Z" fill="#D7B988" />
          <text x="259" y="219" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="7" fill="#A84E07">Camille</text>
        </g>

        {/* Caisse enregistreuse avec affichage du prix */}
        <g>
          <path d="M300 188 L374 188 L380 230 L294 230 Z" fill="#2E4C78" />
          <rect x="312" y="164" width="52" height="26" rx="4" fill="#1B3558" />
          <rect x="316" y="168" width="44" height="18" rx="2" fill={price !== null ? '#0F2A1C' : '#26333F'} />
          {price !== null && (
            <text x="338" y="181" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="11" fill="#7CF0A8" className="anim-pop">
              {priceWritten(price)}
            </text>
          )}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={306 + c * 16} y={196 + r * 10} width="12" height="7" rx="2" fill="#8A9BB6" />),
          )}
        </g>
      </g>
    </svg>
  );
}
