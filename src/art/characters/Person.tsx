/**
 * Rig SVG générique pour les personnages humains adultes.
 * Un seul dessin paramétré (peau, cheveux, tenue, accessoires) × expressions × gestes :
 * on crée un nouveau personnage en ajoutant des données, pas un nouveau dessin.
 */
import type { PersonLook } from '../../content/characters';
import type { CharacterAction } from '../../content/types';

export type Expression = 'neutral' | 'smile' | 'happy' | 'confused' | 'think' | 'surprised';

export interface PersonProps {
  look: PersonLook;
  action?: CharacterAction;
  talking?: boolean;
  look_at?: 'front' | 'left' | 'right';
  holding?: 'bag' | 'baguette' | 'cup' | 'ticket' | null;
  muted?: boolean; // figurants d'arrière-plan
  title?: string;
  className?: string;
}

function expressionFor(a: CharacterAction): Expression {
  switch (a) {
    case 'smile':
    case 'wave':
    case 'give':
    case 'point':
      return 'smile';
    case 'happy':
      return 'happy';
    case 'confused':
      return 'confused';
    case 'think':
      return 'think';
    default:
      return 'neutral';
  }
}

const INK = '#1C1A24';
const PANTS = '#2B3A55';

export function Person({ look, action = 'idle', talking = false, look_at = 'front', holding = null, muted = false, title, className }: PersonProps) {
  const exp = expressionFor(action);
  const px = look_at === 'left' ? -2.5 : look_at === 'right' ? 2.5 : 0;
  const L = look;
  return (
    <svg viewBox="0 0 200 400" className={className} role="img" aria-label={title} style={muted ? { filter: 'saturate(0.45) brightness(0.98)' } : undefined}>
      <ellipse cx="100" cy="392" rx="52" ry="6" fill="#10233F" opacity="0.14" />
      {/* Cheveux arrière */}
      <BackHair look={L} />
      {/* Jambes */}
      <path d="M66 250 L64 380 L94 380 L98 262 L102 262 L106 380 L136 380 L134 250 Z" fill={PANTS} />
      <path d="M58 372 h40 v12 a6 6 0 0 1 -6 6 h-34 Z M102 372 h40 v12 a6 6 0 0 1 -6 6 h-34 Z" fill="#1C1A24" />
      {/* Cou */}
      <rect x="88" y="116" width="24" height="22" rx="6" fill={L.skinShade} />
      {/* Buste */}
      <g className="anim-breathe">
        <path d="M50 158 C50 138 70 128 100 128 C130 128 150 138 150 158 L154 258 L46 258 Z" fill={L.outfit} />
        <path d="M86 130 L100 150 L114 130" fill="none" stroke={L.outfitShade} strokeWidth="4" strokeLinejoin="round" />
        {L.apron && (
          <g>
            <path d="M68 160 L132 160 L140 258 L60 258 Z" fill={L.apron} />
            <path d="M68 160 C72 146 80 134 88 130 M132 160 C128 146 120 134 112 130" stroke={L.apron} strokeWidth="4" fill="none" />
            <rect x="84" y="200" width="32" height="20" rx="4" fill="#000" opacity="0.08" />
            <path d="M60 230 L140 230" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
          </g>
        )}
        <path d="M50 158 C50 140 60 132 72 130 L66 258 L46 258 Z" fill={L.outfitShade} opacity="0.35" />
      </g>
      <Arms look={L} action={action} holding={holding} />
      {/* Tête */}
      <g className="anim-bob">
        <circle cx="62" cy="84" r="9" fill={L.skin} />
        <circle cx="138" cy="84" r="9" fill={L.skin} />
        {L.earrings && (
          <g fill="#F5C04A">
            <circle cx="60" cy="96" r="3.5" />
            <circle cx="140" cy="96" r="3.5" />
          </g>
        )}
        <path d="M62 78 C62 46 80 32 100 32 C120 32 138 46 138 78 C138 106 122 124 100 124 C78 124 62 106 62 78 Z" fill={L.skin} />
        <path d="M62 78 C62 100 72 116 86 121 C74 110 68 94 68 78 Z" fill={L.skinShade} opacity="0.35" />
        {L.beard && <path d="M66 90 C70 116 86 126 100 126 C114 126 130 116 134 90 C128 104 116 112 100 112 C84 112 72 104 66 90 Z" fill={L.hair} opacity="0.9" />}
        <FrontHair look={L} />
        {/* Sourcils */}
        <Brows exp={exp} color={L.hairStyle === 'bald' ? '#3A2A22' : L.hair} />
        {/* Yeux */}
        <g className="anim-blink">
          {exp === 'happy' ? (
            <g stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round">
              <path d="M78 80 Q85 73 92 80" />
              <path d="M108 80 Q115 73 122 80" />
            </g>
          ) : (
            <g>
              <ellipse cx="85" cy="80" rx="5.5" ry={exp === 'surprised' ? 7.5 : 6.5} fill="#fff" />
              <ellipse cx="115" cy="80" rx="5.5" ry={exp === 'surprised' ? 7.5 : 6.5} fill="#fff" />
              <circle cx={85 + px} cy={exp === 'think' ? 77 : 81} r="4" fill={INK} />
              <circle cx={115 + px} cy={exp === 'think' ? 77 : 81} r="4" fill={INK} />
              <circle cx={86.5 + px} cy={exp === 'think' ? 75.5 : 79.5} r="1.3" fill="#fff" />
              <circle cx={116.5 + px} cy={exp === 'think' ? 75.5 : 79.5} r="1.3" fill="#fff" />
            </g>
          )}
        </g>
        {L.glasses && (
          <g fill="none" stroke="#10233F" strokeWidth="2.5">
            <rect x="73" y="70" width="24" height="20" rx="8" />
            <rect x="103" y="70" width="24" height="20" rx="8" />
            <path d="M97 80 h6" />
          </g>
        )}
        {/* Nez */}
        <path d="M100 86 Q96 96 99 99 Q102 100 104 98" fill="none" stroke={L.skinShade} strokeWidth="2.5" strokeLinecap="round" />
        {/* Joues */}
        <ellipse cx="76" cy="96" rx="7" ry="4" fill="#E8836B" opacity="0.25" />
        <ellipse cx="124" cy="96" rx="7" ry="4" fill="#E8836B" opacity="0.25" />
        <PersonMouth exp={exp} talking={talking} beard={!!L.beard} />
        {L.cap && (
          <g>
            <path d="M62 60 C62 30 138 30 138 60 Z" fill={L.cap} />
            <path d="M60 60 L150 60 C150 68 120 70 60 66 Z" fill={L.cap} />
            <rect x="92" y="42" width="16" height="10" rx="2" fill="#F5C04A" />
          </g>
        )}
      </g>
    </svg>
  );
}

function Brows({ exp, color }: { exp: Expression; color: string }) {
  const d =
    exp === 'confused'
      ? ['M76 66 Q85 60 94 66', 'M106 62 Q115 66 124 64']
      : exp === 'surprised'
        ? ['M76 62 Q85 56 94 62', 'M106 62 Q115 56 124 62']
        : exp === 'think'
          ? ['M76 66 Q85 62 94 66', 'M106 64 Q115 58 124 64']
          : ['M76 67 Q85 63 94 67', 'M106 67 Q115 63 124 67'];
  return (
    <g stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none">
      <path d={d[0]} />
      <path d={d[1]} />
    </g>
  );
}

function PersonMouth({ exp, talking, beard }: { exp: Expression; talking: boolean; beard: boolean }) {
  const lip = beard ? '#5A2A22' : '#8A3B32';
  if (talking) return <ellipse className="anim-talk" cx="100" cy="108" rx="7" ry="5" fill={lip} />;
  switch (exp) {
    case 'happy':
      return (
        <g>
          <path d="M88 104 Q100 120 112 104 Z" fill={lip} />
          <path d="M91 105 L109 105 L108 108 L92 108 Z" fill="#fff" />
        </g>
      );
    case 'smile':
      return <path d="M89 105 Q100 115 111 105" stroke={lip} strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'confused':
      return <path d="M90 109 Q95 105 100 109 Q105 113 110 108" stroke={lip} strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'surprised':
      return <ellipse cx="100" cy="109" rx="4.5" ry="5.5" fill={lip} />;
    case 'think':
      return <path d="M93 109 L107 107" stroke={lip} strokeWidth="3" strokeLinecap="round" />;
    default:
      return <path d="M92 107 Q100 111 108 107" stroke={lip} strokeWidth="3" fill="none" strokeLinecap="round" />;
  }
}

function BackHair({ look }: { look: PersonLook }) {
  const c = look.hair;
  switch (look.hairStyle) {
    case 'long':
      return <path d="M56 70 C52 120 54 168 66 196 L134 196 C146 168 148 120 144 70 Z" fill={c} />;
    case 'braids':
      return (
        <g fill={c}>
          <path d="M60 80 C56 120 58 160 62 200 L72 200 C70 160 70 120 72 84 Z" />
          <path d="M140 80 C144 120 142 160 138 200 L128 200 C130 160 130 120 128 84 Z" />
          {[110, 130, 150, 170, 190].map((y) => (
            <g key={y}>
              <ellipse cx="66" cy={y} rx="7" ry="9" />
              <ellipse cx="134" cy={y} rx="7" ry="9" />
            </g>
          ))}
        </g>
      );
    case 'bob':
      return <path d="M58 70 C54 100 56 118 64 126 L136 126 C144 118 146 100 142 70 Z" fill={c} />;
    case 'bun':
      return <circle cx="100" cy="26" r="17" fill={c} />;
    default:
      return null;
  }
}

function FrontHair({ look }: { look: PersonLook }) {
  const c = look.hair;
  switch (look.hairStyle) {
    case 'bald':
      return <path d="M76 44 Q88 36 100 36" stroke="#fff" strokeOpacity="0.25" strokeWidth="4" fill="none" strokeLinecap="round" />;
    case 'short':
      return <path d="M60 76 C56 40 80 26 104 28 C128 30 144 46 140 76 C136 62 128 54 116 50 C100 58 80 56 70 52 C64 58 62 66 60 76 Z" fill={c} />;
    case 'curly':
      return (
        <g fill={c}>
          {[
            [66, 60], [74, 46], [88, 36], [104, 34], [120, 38], [132, 50], [136, 64], [62, 72], [140, 76],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="13" />
          ))}
        </g>
      );
    case 'bun':
      return <path d="M62 74 C60 42 80 30 100 30 C120 30 140 42 138 74 C132 56 116 46 100 48 C84 46 68 56 62 74 Z" fill={c} />;
    case 'long':
    case 'bob':
      return <path d="M60 80 C56 42 80 28 100 28 C120 28 144 42 140 80 C134 60 122 48 110 46 C104 56 84 60 72 58 C66 64 62 72 60 80 Z" fill={c} />;
    case 'braids':
      return <path d="M60 74 C58 42 80 28 100 28 C120 28 142 42 140 74 C130 54 116 46 100 46 C84 46 70 54 60 74 Z" fill={c} />;
  }
}

function Arms({ look, action, holding }: { look: PersonLook; action: CharacterAction; holding: PersonProps['holding'] }) {
  const sleeve = look.outfit;
  const skin = look.skin;
  const leftDown = (
    <g>
      <path d="M54 150 C42 180 40 214 46 240 L62 240 C60 214 62 186 70 160 Z" fill={sleeve} />
      <circle cx="54" cy="246" r="10" fill={skin} />
    </g>
  );
  const rightDown = (
    <g>
      <path d="M146 150 C158 180 160 214 154 240 L138 240 C140 214 138 186 130 160 Z" fill={sleeve} />
      <circle cx="146" cy="246" r="10" fill={skin} />
    </g>
  );
  const item =
    holding === 'bag' ? (
      <g>
        <path d="M78 196 L122 196 L118 250 L82 250 Z" fill="#E7CFA6" />
        <path d="M78 196 L122 196 L120 206 L80 206 Z" fill="#D7B988" />
        <rect x="90" y="166" width="9" height="40" rx="4" fill="#D9A05B" transform="rotate(-8 94 186)" />
      </g>
    ) : holding === 'baguette' ? (
      <rect x="120" y="150" width="12" height="80" rx="6" fill="#D9A05B" transform="rotate(30 126 190)" />
    ) : holding === 'cup' ? (
      <g>
        <ellipse cx="100" cy="226" rx="30" ry="6" fill="#FFFFFF" />
        <path d="M86 200 h28 l-3 24 h-22 Z" fill="#FFFFFF" stroke="#C9CED6" strokeWidth="2" />
        <path d="M114 206 c10 0 10 12 0 12" stroke="#C9CED6" strokeWidth="3" fill="none" />
        <ellipse cx="100" cy="201" rx="13" ry="3" fill="#7A4A2A" />
      </g>
    ) : holding === 'ticket' ? (
      <g transform="rotate(-6 100 210)">
        <rect x="76" y="198" width="48" height="24" rx="3" fill="#FFF8EE" stroke="#0D9997" strokeWidth="2" />
        <path d="M84 206 h22 M84 213 h30" stroke="#10233F" strokeWidth="2" />
      </g>
    ) : null;

  switch (action) {
    case 'wave':
      return (
        <g>
          {leftDown}
          <g className="anim-wave" style={{ transformOrigin: '140px 150px' }}>
            <path d="M140 150 C156 130 164 104 162 80 L176 80 C180 108 170 140 152 164 Z" fill={sleeve} />
            <circle cx="170" cy="72" r="11" fill={skin} />
          </g>
        </g>
      );
    case 'point':
      return (
        <g>
          {rightDown}
          <path d="M54 150 C44 156 34 160 24 160 L24 174 C36 174 48 170 64 164 Z" fill={sleeve} />
          <circle cx="20" cy="167" r="9" fill={skin} />
          <rect x="3" y="163" width="14" height="7" rx="3.5" fill={skin} />
        </g>
      );
    case 'give':
    case 'show':
      return (
        <g>
          <path d="M54 150 C44 170 50 196 70 214 L80 202 C68 188 64 172 70 160 Z" fill={sleeve} />
          <path d="M146 150 C156 170 150 196 130 214 L120 202 C132 188 136 172 130 160 Z" fill={sleeve} />
          {item ?? (
            <g>
              <path d="M78 196 L122 196 L118 250 L82 250 Z" fill="#E7CFA6" />
              <path d="M78 196 L122 196 L120 206 L80 206 Z" fill="#D7B988" />
            </g>
          )}
          <circle cx="76" cy="210" r="10" fill={skin} />
          <circle cx="124" cy="210" r="10" fill={skin} />
        </g>
      );
    case 'think':
      return (
        <g>
          {leftDown}
          <path d="M146 150 C160 168 150 196 120 200 L116 188 C134 184 140 170 130 160 Z" fill={sleeve} />
          <path d="M118 196 C112 170 108 140 108 124 L120 124 C122 140 124 166 128 190 Z" fill={sleeve} />
          <circle cx="114" cy="120" r="10" fill={skin} />
        </g>
      );
    case 'talk':
    case 'confused':
      return (
        <g>
          {leftDown}
          <path d="M146 150 C162 170 166 190 160 206 L146 204 C148 192 144 176 132 162 Z" fill={sleeve} />
          <path d="M150 206 C160 204 172 196 178 186 L168 178 C162 186 156 192 148 194 Z" fill={sleeve} />
          <ellipse cx="176" cy="180" rx="11" ry="9" fill={skin} />
        </g>
      );
    case 'happy':
      return (
        <g>
          <path d="M54 150 C44 170 50 196 70 210 L80 200 C68 188 64 172 70 160 Z" fill={sleeve} />
          <path d="M146 150 C156 170 150 196 130 210 L120 200 C132 188 136 172 130 160 Z" fill={sleeve} />
          <circle cx="100" cy="206" r="12" fill={skin} />
          <circle cx="90" cy="206" r="9" fill={skin} />
          <circle cx="110" cy="206" r="9" fill={skin} />
        </g>
      );
    default:
      return (
        <g>
          {leftDown}
          {rightDown}
          {item}
        </g>
      );
  }
}
