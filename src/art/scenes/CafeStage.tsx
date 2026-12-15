/**
 * Décor animé du café du parc — 3 plans : salle et vitrine sur le parc (fond), Karim derrière le bar,
 * comptoir et petite table au premier plan. Objets touchables pour entendre leur nom.
 */
import { CHARACTERS } from '../../content/characters';
import { Person } from '../characters/Person';
import { priceWritten } from '../../audio/speech';
import { stageLayer, tappable, type StageProps } from './stage';

function Cup({ x, y, s = 1, steam = true, paper = false }: { x: number; y: number; s?: number; steam?: boolean; paper?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {steam && (
        <g opacity="0.7">
          <path d="M-5 -20 q-5 -8 0 -16 q5 -8 0 -16" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" className="anim-steam" />
          <path d="M5 -18 q-5 -8 0 -16 q5 -8 0 -16" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" className="anim-steam" style={{ animationDelay: '0.6s' }} />
        </g>
      )}
      {paper ? (
        <g>
          <path d="M-13 -16 h26 l-4 34 h-18 Z" fill="#E7CFA6" />
          <rect x="-15" y="-20" width="30" height="6" rx="2" fill="#FFFFFF" />
          <rect x="-11" y="-2" width="22" height="8" fill="#0D9997" />
        </g>
      ) : (
        <g>
          <ellipse cx="0" cy="16" rx="24" ry="5" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="1.5" />
          <path d="M-14 -12 h28 l-3 26 h-22 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="1.5" />
          <path d="M14 -6 c10 0 10 12 0 12" stroke="#C9CED6" strokeWidth="3" fill="none" />
          <ellipse cx="0" cy="-12" rx="13" ry="3" fill="#7A4A2A" />
        </g>
      )}
    </g>
  );
}

export function CafeStage({ shot, actor, props, price, onTapItem, paused, title }: StageProps) {
  const layer = (k: number) => stageLayer(shot, k);
  const tap = (id: string) => tappable(onTapItem, id);
  const cup = props.cup ?? 'hidden';

  return (
    <svg viewBox="0 0 400 320" className={`block h-full w-full ${paused ? '[&_*]:![animation-play-state:paused]' : ''}`} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cf-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3F1EC" />
          <stop offset="1" stopColor="#CFE6DE" />
        </linearGradient>
        <linearGradient id="cf-park" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#DFF2E6" />
        </linearGradient>
        <clipPath id="cf-window">
          <rect x="14" y="30" width="118" height="132" rx="10" />
        </clipPath>
        <radialGradient id="cf-glow">
          <stop offset="0" stopColor="#FFE2B0" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFE2B0" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ===== Fond : salle, vitrine sur le parc, ardoise, machine à café ===== */}
      <g style={layer(0.5)}>
        <rect width="400" height="320" fill="url(#cf-wall)" />
        <rect y="196" width="400" height="40" fill="#B98B5E" opacity="0.35" />
        {/* Vitrine sur le parc */}
        <rect x="8" y="24" width="130" height="144" rx="14" fill="#2E4C78" />
        <g clipPath="url(#cf-window)">
          <rect x="14" y="30" width="118" height="132" fill="url(#cf-park)" />
          <g className="anim-drift" style={{ animationDuration: '26s' }}>
            <ellipse cx="50" cy="52" rx="20" ry="6" fill="#FFFFFF" opacity="0.9" />
          </g>
          {[[34, 112], [70, 100], [108, 116]].map(([x, y], i) => (
            <g key={i}>
              <rect x={x! - 3} y={y} width="6" height="30" fill="#8A5A34" />
              <circle cx={x} cy={y! - 6} r="20" fill={i === 1 ? '#5FB79A' : '#7FC7B2'} />
            </g>
          ))}
          <rect x="14" y="140" width="118" height="22" fill="#9FD39A" />
          {/* Joggeuse qui passe */}
          <g className="anim-drift" style={{ animationDuration: '11s' }}>
            <circle cx="60" cy="126" r="4.5" fill="#5C3A28" />
            <rect x="56" y="131" width="9" height="15" rx="4" fill="#FF9B42" />
          </g>
        </g>
        <path d="M73 30 V162" stroke="#2E4C78" strokeWidth="5" />
        <text x="73" y="18" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="11" fill="#08706E" letterSpacing="1">CAFÉ DU PARC</text>

        {/* Ardoise des boissons (prix lisibles) */}
        <g>
          <rect x="146" y="8" width="132" height="86" rx="6" fill="#8A5A34" />
          <rect x="151" y="13" width="122" height="76" rx="4" fill="#26333F" />
          <g fontFamily="Baloo 2, sans-serif" fontWeight="600" fontSize="9" fill="#FFF8EE">
            <text x="157" y="28">Café</text>
            <text x="267" y="28" textAnchor="end">1,80 €</text>
            <text x="157" y="42">Thé</text>
            <text x="267" y="42" textAnchor="end">2,20 €</text>
            <text x="157" y="56">Chocolat chaud</text>
            <text x="267" y="56" textAnchor="end">2,50 €</text>
            <text x="157" y="70">Jus d’orange</text>
            <text x="267" y="70" textAnchor="end">3,00 €</text>
            <text x="157" y="84" fontSize="8" fill="#FF9B42">Sur place ou à emporter</text>
          </g>
        </g>

        {/* Étagère et machine à café */}
        <g>
          <rect x="286" y="52" width="108" height="6" rx="2" fill="#8A5A34" />
          {[296, 314, 332, 350, 368].map((x) => (
            <g key={x}>
              <path d={`M${x} 40 h12 l-2 12 h-8 Z`} fill="#FFFFFF" stroke="#C9CED6" strokeWidth="1" />
            </g>
          ))}
          <g {...tap('v.cafe')}>
            <rect x="298" y="96" width="84" height="70" rx="8" fill="#9AA6B8" />
            <rect x="304" y="102" width="72" height="24" rx="4" fill="#C9CED6" />
            <circle cx="322" cy="114" r="6" fill="#26333F" />
            <circle cx="358" cy="114" r="6" fill="#26333F" />
            <rect x="314" y="128" width="16" height="10" rx="2" fill="#26333F" />
            <rect x="350" y="128" width="16" height="10" rx="2" fill="#26333F" />
            <path d="M320 150 h8 l-1 10 h-6 Z M356 150 h8 l-1 10 h-6 Z" fill="#FFFFFF" />
            <path d="M324 140 v8 M360 140 v8" stroke="#7A4A2A" strokeWidth="2" className="anim-breathe" />
          </g>
        </g>

        {/* Lampes */}
        {[200, 330].map((x) => (
          <g key={x}>
            <path d={`M${x} 0 V14`} stroke="#3A2A22" strokeWidth="2" />
            <circle cx={x} cy="22" r="9" fill="#FF9B42" />
            <circle cx={x} cy="34" r="44" fill="url(#cf-glow)" />
          </g>
        ))}

        {/* Clients du café (figurants) */}
        <g className="anim-bob" style={{ animationDuration: '5.2s' }}>
          <svg x="26" y="140" width="56" height="112">
            <Person look={CHARACTERS.sarah.look} action="think" look_at="right" muted />
          </svg>
        </g>
        <rect x="16" y="196" width="80" height="6" rx="2" fill="#7A4A2A" />
        <rect x="52" y="200" width="6" height="34" fill="#7A4A2A" />
        <Cup x={74} y={186} s={0.45} steam={false} />
      </g>

      {/* ===== Personnage principal ===== */}
      <g style={layer(1)}>
        <svg x="132" y="80" width="148" height="296">
          <Person look={CHARACTERS.karim.look} action={actor.action} talking={actor.talking} holding={cup === 'shown' ? 'cup' : null} title={CHARACTERS.karim.name} />
        </svg>
      </g>

      {/* ===== Premier plan : bar, boissons, petite table ===== */}
      <g style={layer(1.35)}>
        <rect x="-20" y="232" width="440" height="100" fill="#2E4C78" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${-20 + i * 40} 242 V320`} stroke="#1B3558" strokeWidth="2" />
        ))}
        <rect x="-20" y="224" width="440" height="14" rx="4" fill="#C98A55" />

        {/* Boissons sur le bar : toucher pour entendre */}
        <g {...tap('v.the')}>
          <path d="M150 196 h36 a4 4 0 0 1 4 4 v14 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14 v-14 a4 4 0 0 1 4 -4 Z" fill="#E86A6A" />
          <path d="M190 204 c12 0 12 14 0 14" stroke="#E86A6A" strokeWidth="4" fill="none" />
          <path d="M146 206 l-12 -6" stroke="#E86A6A" strokeWidth="5" strokeLinecap="round" />
          <rect x="160" y="190" width="16" height="6" rx="3" fill="#C55555" />
        </g>
        <g {...tap('v.sucre')}>
          <rect x="204" y="206" width="22" height="18" rx="4" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="1.5" />
          <rect x="208" y="200" width="6" height="6" fill="#FFFFFF" stroke="#C9CED6" />
          <rect x="216" y="198" width="6" height="6" fill="#FFFFFF" stroke="#C9CED6" />
        </g>
        <g {...tap('v.jus-orange')}>
          <path d="M238 188 h18 l-2 36 h-14 Z" fill="#FFFFFF" opacity="0.7" stroke="#C9CED6" />
          <path d="M239 198 h16 l-1.5 25 h-13 Z" fill="#FF9B42" />
          <circle cx="256" cy="188" r="6" fill="#F5C04A" />
        </g>
        <g {...tap('v.eau')}>
          <rect x="266" y="176" width="16" height="48" rx="5" fill="#9CCBE0" opacity="0.85" />
          <rect x="270" y="168" width="8" height="10" rx="2" fill="#2E4C78" />
          <rect x="266" y="196" width="16" height="10" fill="#FFFFFF" opacity="0.8" />
        </g>

        {/* Gobelet à emporter / tasse servie */}
        {cup === 'customer' && (
          <g className="anim-pop">
            <Cup x={118} y={206} s={0.7} paper />
          </g>
        )}

        {/* Caisse */}
        <g>
          <rect x="306" y="178" width="70" height="50" rx="6" fill="#1B3558" />
          <rect x="312" y="184" width="58" height="20" rx="3" fill={price !== null ? '#0F2A1C' : '#26333F'} />
          {price !== null && (
            <text x="341" y="198" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="11" fill="#7CF0A8" className="anim-pop">
              {priceWritten(price)}
            </text>
          )}
          {[0, 1].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={314 + c * 14} y={208 + r * 9} width="10" height="6" rx="2" fill="#8A9BB6" />))}
        </g>

        {/* Petite table du client, au tout premier plan */}
        <g>
          <ellipse cx="70" cy="300" rx="78" ry="16" fill="#FFF8EE" stroke="#E7D3AE" strokeWidth="3" />
          {cup === 'table' && (
            <g className="anim-pop">
              <Cup x={70} y={284} s={0.9} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
