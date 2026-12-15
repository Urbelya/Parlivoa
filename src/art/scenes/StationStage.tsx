/**
 * Décor animé de la gare — hall avec tableau des départs, horloge, panneaux (quais, toilettes),
 * train visible par la verrière, Inès derrière la vitre du guichet. Objets touchables.
 */
import { CHARACTERS } from '../../content/characters';
import { Person } from '../characters/Person';
import { priceWritten } from '../../audio/speech';
import { stageLayer, tappable, type StageProps } from './stage';

const DEPARTURES = [
  { time: '10:00', city: 'Lyon', quai: '7' },
  { time: '10:15', city: 'Nice', quai: '2' },
  { time: '10:40', city: 'Paris', quai: '4' },
];

export function StationStage({ shot, actor, props, price, onTapItem, paused, title }: StageProps) {
  const layer = (k: number) => stageLayer(shot, k);
  const tap = (id: string) => tappable(onTapItem, id);
  const ticket = props.ticket ?? 'hidden';

  return (
    <svg viewBox="0 0 400 320" className={`block h-full w-full ${paused ? '[&_*]:![animation-play-state:paused]' : ''}`} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="st-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EDE7DB" />
          <stop offset="1" stopColor="#DCD3C2" />
        </linearGradient>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#E6F4F8" />
        </linearGradient>
        <clipPath id="st-arch">
          <path d="M10 170 V70 A56 56 0 0 1 122 70 V170 Z" />
        </clipPath>
        <linearGradient id="st-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* ===== Fond : hall, verrière, tableau des départs ===== */}
      <g style={layer(0.5)}>
        <rect width="400" height="320" fill="url(#st-wall)" />
        {/* Verrière avec un train à quai */}
        <path d="M4 172 V70 A62 62 0 0 1 128 70 V172 Z" fill="#5B6B84" />
        <g clipPath="url(#st-arch)">
          <rect x="10" y="10" width="112" height="160" fill="url(#st-sky)" />
          <rect x="10" y="150" width="112" height="20" fill="#9AA0A6" />
          <g {...tap('v.train')}>
            <g className="anim-drift" style={{ animationDuration: '16s' }}>
              <rect x="20" y="112" width="96" height="38" rx="10" fill="#0D9997" />
              <rect x="28" y="120" width="16" height="12" rx="2" fill="#E6F4F8" />
              <rect x="50" y="120" width="16" height="12" rx="2" fill="#E6F4F8" />
              <rect x="72" y="120" width="16" height="12" rx="2" fill="#E6F4F8" />
              <rect x="20" y="138" width="96" height="5" fill="#FF9B42" />
            </g>
          </g>
          <path d="M10 70 H122 M66 14 V170 M30 30 L66 70 L102 30" stroke="#5B6B84" strokeWidth="3" fill="none" />
        </g>

        {/* Horloge */}
        <g {...tap('v.a-quelle-heure')} transform="translate(160 26)">
          <circle r="18" fill="#FFF8EE" stroke="#10233F" strokeWidth="3" />
          <path d="M0 0 V-11 M0 0 L-8 4" stroke="#10233F" strokeWidth="2.5" strokeLinecap="round" />
          <circle r="2" fill="#E86A6A" />
        </g>

        {/* Tableau des départs (lecture réelle : heure, destination, quai) */}
        <g transform="translate(190 8)">
          <rect width="200" height="80" rx="6" fill="#10233F" />
          <g fontFamily="ui-monospace, monospace" fontSize="9" fontWeight="700">
            <text x="10" y="16" fill="#9CCBE0">Départs</text>
            <text x="190" y="16" textAnchor="end" fill="#9CCBE0">Quai</text>
            {DEPARTURES.map((d, i) => (
              <g key={d.city} fill={i === 0 ? '#F5C04A' : '#FFF8EE'}>
                <text x="10" y={34 + i * 15}>{d.time}</text>
                <text x="52" y={34 + i * 15}>{d.city}</text>
                <text x="190" y={34 + i * 15} textAnchor="end">{d.quai}</text>
              </g>
            ))}
          </g>
        </g>

        {/* Panneaux d'orientation */}
        <g {...tap('v.quai')}>
          <rect x="132" y="100" width="76" height="20" rx="4" fill="#2E4C78" />
          <text x="170" y="114" textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight="700" fontSize="9" fill="#FFF8EE">← Quais 1 – 7</text>
        </g>
        <g {...tap('v.toilettes')}>
          <rect x="318" y="100" width="74" height="20" rx="4" fill="#2E4C78" />
          <text x="355" y="114" textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight="700" fontSize="9" fill="#FFF8EE">Toilettes →</text>
        </g>

        {/* Voyageurs (figurants) */}
        <g className="anim-bob" style={{ animationDuration: '4.6s' }}>
          <svg x="330" y="128" width="58" height="116">
            <Person look={CHARACTERS.thomas.look} action="think" look_at="left" muted />
          </svg>
          <rect x="374" y="208" width="18" height="24" rx="3" fill="#E86A6A" />
          <path d="M378 208 v-6 h10 v6" stroke="#10233F" strokeWidth="2" fill="none" />
        </g>
      </g>

      {/* ===== Guichet : Inès derrière la vitre ===== */}
      <g style={layer(1)}>
        <rect x="126" y="122" width="168" height="120" rx="8" fill="#5B6B84" />
        <rect x="132" y="128" width="156" height="110" rx="4" fill="#C9D8E3" />
        <svg x="136" y="88" width="148" height="296">
          <Person look={CHARACTERS.ines.look} action={actor.action} talking={actor.talking} holding={ticket === 'shown' ? 'ticket' : null} title={CHARACTERS.ines.name} />
        </svg>
        <rect x="132" y="128" width="156" height="110" rx="4" fill="url(#st-glass)" />
        <path d="M150 140 L176 186 M166 140 L186 172" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" />
        <rect x="126" y="108" width="168" height="18" rx="4" fill="#0D9997" />
        <text x="210" y="121" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="10" fill="#FFFFFF" letterSpacing="1">GUICHET · BILLETS</text>
      </g>

      {/* ===== Premier plan : tablette du guichet, écran, billet ===== */}
      <g style={layer(1.35)}>
        <rect x="-20" y="232" width="440" height="100" fill="#8A9BB6" />
        <rect x="-20" y="224" width="440" height="14" rx="4" fill="#C9CED6" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${-20 + i * 48} 244 V320`} stroke="#7A8AA4" strokeWidth="2" />
        ))}
        {/* Écran du montant à payer, tourné vers le voyageur */}
        <g>
          <rect x="300" y="186" width="78" height="40" rx="6" fill="#1B3558" />
          <rect x="306" y="192" width="66" height="22" rx="3" fill={price !== null ? '#0F2A1C' : '#26333F'} />
          {price !== null && (
            <text x="339" y="207" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="11" fill="#7CF0A8" className="anim-pop">
              {priceWritten(price)}
            </text>
          )}
        </g>
        {/* Billet posé sur la tablette */}
        {(ticket === 'counter' || ticket === 'customer') && (
          <g
            {...tap('v.billet')}
            className="anim-pop"
            style={{
              transform: ticket === 'customer' ? 'translate(-40px, 70px) scale(1.4)' : 'none',
              opacity: ticket === 'customer' ? 0 : 1,
              transformOrigin: '210px 214px',
              transition: 'transform 1000ms cubic-bezier(0.65,0,0.35,1), opacity 1000ms ease',
            }}
          >
            <rect x="180" y="202" width="60" height="26" rx="3" fill="#FFF8EE" stroke="#0D9997" strokeWidth="2" transform="rotate(-4 210 215)" />
            <text x="208" y="215" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="7" fontWeight="700" fill="#10233F" transform="rotate(-4 210 215)">
              LYON · 10:00
            </text>
            <text x="208" y="224" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="6" fill="#08706E" transform="rotate(-4 210 215)">
              QUAI 7
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
