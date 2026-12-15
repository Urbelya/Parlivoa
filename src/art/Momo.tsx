/**
 * Momo — panda roux, mascotte originale de Parlivoa. SVG animable, 10 états.
 * Animations CSS légères (désactivées automatiquement par « réduire les animations »).
 * Ne jamais utiliser d'état moqueur : même l'erreur est accueillie par « encourage ».
 */
import { useId } from 'react';

export type MomoMood = 'welcome' | 'explain' | 'think' | 'encourage' | 'success' | 'surprise' | 'celebrate' | 'rest' | 'listen' | 'talk';

export interface MomoProps {
  mood?: MomoMood;
  size?: number;
  talking?: boolean;
  scarf?: string;
  hat?: string | null;
  bag?: boolean;
  glasses?: boolean;
  className?: string;
  title?: string;
}

const FUR = '#D9622B';
const FUR_DARK = '#B14A1E';
const FACE = '#FFF4E6';
const LIMB = '#3A2218';
const INK = '#1C1210';

export const SCARF_COLORS: Record<string, string> = { 'scarf.turquoise': '#0D9997', 'scarf.orange': '#FF9B42', 'scarf.plum': '#6B4E9B' };

export function Momo({ mood = 'welcome', size = 160, talking = false, scarf = '#0D9997', hat = null, bag = false, glasses = false, className, title }: MomoProps) {
  const uid = useId().replace(/:/g, '');
  const tilt = mood === 'listen' ? -8 : mood === 'think' ? 6 : mood === 'surprise' ? -3 : 0;
  const eyesClosed = mood === 'rest';
  const happyEyes = mood === 'success' || mood === 'celebrate';
  const bigEyes = mood === 'surprise';
  const isTalking = talking || mood === 'talk' || mood === 'explain';

  return (
    <svg viewBox="0 0 200 240" width={size} height={(size * 240) / 200} className={className} role="img" aria-label={title ?? 'Momo'}>
      <defs>
        <clipPath id={`tail-${uid}`}>
          <path d="M118 200 C164 204 194 170 186 126 C181 100 160 96 152 114 C166 130 162 170 124 178 Z" />
        </clipPath>
        <radialGradient id={`cheek-${uid}`}>
          <stop offset="0" stopColor="#F28C6B" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F28C6B" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Ombre au sol */}
      <ellipse cx="100" cy="232" rx="58" ry="7" fill="#10233F" opacity="0.12" />

      {/* Queue annelée */}
      <g className="anim-tail">
        <path d="M118 200 C164 204 194 170 186 126 C181 100 160 96 152 114 C166 130 162 170 124 178 Z" fill={FUR} />
        <g clipPath={`url(#tail-${uid})`} fill="#F4B37E">
          <rect x="150" y="104" width="50" height="9" transform="rotate(-20 175 108)" />
          <rect x="150" y="132" width="50" height="10" transform="rotate(-8 175 137)" />
          <rect x="140" y="160" width="50" height="11" transform="rotate(18 165 165)" />
          <rect x="118" y="178" width="40" height="12" transform="rotate(50 138 184)" />
        </g>
        <path d="M152 114 C160 100 180 102 186 126" fill="none" stroke={FUR_DARK} strokeWidth="2" opacity="0.4" />
      </g>

      {/* Pattes */}
      <ellipse cx="80" cy="222" rx="16" ry="10" fill={LIMB} />
      <ellipse cx="120" cy="222" rx="16" ry="10" fill={LIMB} />

      {/* Corps */}
      <g className="anim-breathe">
        <path d="M58 200 C54 160 72 130 100 130 C128 130 146 160 142 200 C140 216 122 226 100 226 C78 226 60 216 58 200 Z" fill={FUR} />
        <path d="M78 172 C80 150 120 150 122 172 C124 200 112 218 100 218 C88 218 76 200 78 172 Z" fill="#4A2A1C" />
        {bag && (
          <g>
            <path d="M68 140 L134 204" stroke="#7A4A2A" strokeWidth="5" strokeLinecap="round" />
            <rect x="122" y="192" width="30" height="24" rx="6" fill="#9C6136" />
            <rect x="122" y="192" width="30" height="10" rx="5" fill="#7A4A2A" />
            <circle cx="137" cy="203" r="2.5" fill="#F5C04A" />
          </g>
        )}
        {/* Écharpe */}
        <path d="M64 138 C80 152 120 152 136 138 L134 126 C118 138 82 138 66 126 Z" fill={scarf} />
        <path d="M110 146 L124 178 L110 177 L102 148 Z" fill={scarf} />
        <path d="M112 175 l0 6 M116 175 l0 6 M120 176 l0 6" stroke={scarf} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M70 134 C86 144 114 144 130 134" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="2" fill="none" />
      </g>

      <Arms mood={mood} />

      {/* Tête */}
      <g transform={`rotate(${tilt} 100 120)`} className={mood === 'rest' ? '' : 'anim-bob'}>
        {/* Oreilles */}
        <path d="M46 66 C34 34 52 18 76 34 Z" fill={FUR} />
        <path d="M50 60 C44 38 56 28 70 36 Z" fill={FACE} />
        <path d="M54 56 C50 42 58 36 66 40 Z" fill="#5A2E1C" />
        <path d="M154 66 C166 34 148 18 124 34 Z" fill={FUR} />
        <path d="M150 60 C156 38 144 28 130 36 Z" fill={FACE} />
        <path d="M146 56 C150 42 142 36 134 40 Z" fill="#5A2E1C" />

        <path d="M38 94 C38 54 68 36 100 36 C132 36 162 54 162 94 C162 124 134 142 100 142 C66 142 38 124 38 94 Z" fill={FUR} />
        {/* Masque facial clair */}
        <path d="M56 110 C60 92 80 90 92 100 L100 104 L108 100 C120 90 140 92 144 110 C142 130 124 140 100 140 C76 140 58 130 56 110 Z" fill={FACE} />
        <ellipse cx="74" cy="62" rx="10" ry="6.5" fill={FACE} transform="rotate(-12 74 62)" />
        <ellipse cx="126" cy="62" rx="10" ry="6.5" fill={FACE} transform="rotate(12 126 62)" />
        {/* Marques « larmes » caractéristiques */}
        <path d="M76 92 C70 102 68 110 70 120 C74 112 78 104 84 96 Z" fill={FUR_DARK} />
        <path d="M124 92 C130 102 132 110 130 120 C126 112 122 104 116 96 Z" fill={FUR_DARK} />
        <ellipse cx="62" cy="114" rx="12" ry="8" fill={`url(#cheek-${uid})`} />
        <ellipse cx="138" cy="114" rx="12" ry="8" fill={`url(#cheek-${uid})`} />

        <Eyes closed={eyesClosed} happy={happyEyes} big={bigEyes} look={mood === 'think' ? 'up' : 'front'} />
        {(mood === 'encourage' || mood === 'explain') && (
          <g stroke={FUR_DARK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M68 70 Q76 66 84 70" />
            <path d="M116 70 Q124 66 132 70" />
          </g>
        )}
        {mood === 'surprise' && (
          <g stroke={FUR_DARK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M68 64 Q76 58 84 64" />
            <path d="M116 64 Q124 58 132 64" />
          </g>
        )}

        {glasses && (
          <g fill="none" stroke="#10233F" strokeWidth="3">
            <circle cx="80" cy="86" r="13" />
            <circle cx="120" cy="86" r="13" />
            <path d="M93 86 Q100 81 107 86" />
          </g>
        )}

        {/* Truffe */}
        <path d="M91 104 Q100 97 109 104 Q105 113 100 114 Q95 113 91 104 Z" fill={INK} />
        <ellipse cx="97" cy="103" rx="3" ry="1.6" fill="#fff" opacity="0.5" />
        <Mouth mood={mood} talking={isTalking} />

        {hat && (
          <g>
            <path d="M54 58 C58 22 142 22 146 58 C130 50 70 50 54 58 Z" fill={hat} />
            <path d="M52 60 C70 50 130 50 148 60 L148 52 C130 42 70 42 52 52 Z" fill="#FFF8EE" opacity="0.9" />
            <path d="M70 34 l6 14 M86 28 l3 16 M100 26 l0 16 M114 28 l-3 16 M130 34 l-6 14" stroke="#000" strokeOpacity="0.12" strokeWidth="3" />
            <circle cx="100" cy="22" r="9" fill="#FFF8EE" />
          </g>
        )}
      </g>

      {mood === 'think' && (
        <g fill="#10233F">
          <circle className="anim-think-dot" cx="164" cy="44" r="4" />
          <circle className="anim-think-dot" style={{ animationDelay: '0.2s' }} cx="176" cy="32" r="5" />
          <circle className="anim-think-dot" style={{ animationDelay: '0.4s' }} cx="190" cy="18" r="6" />
        </g>
      )}
      {mood === 'rest' && (
        <text x="150" y="40" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="22" fill="#2E4C78" opacity="0.7">
          z<tspan dy="-8" fontSize="16">z</tspan>
        </text>
      )}
    </svg>
  );
}

function Eyes({ closed, happy, big, look }: { closed: boolean; happy: boolean; big: boolean; look: 'up' | 'front' }) {
  if (closed)
    return (
      <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path d="M72 86 Q80 92 88 86" />
        <path d="M112 86 Q120 92 128 86" />
      </g>
    );
  if (happy)
    return (
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M72 88 Q80 78 88 88" />
        <path d="M112 88 Q120 78 128 88" />
      </g>
    );
  const ry = big ? 10.5 : 8.5;
  const rx = big ? 8.5 : 7;
  const dy = look === 'up' ? -3 : 0;
  const dx = look === 'up' ? 2 : 0;
  return (
    <g className="anim-blink">
      <ellipse cx={80 + dx} cy={86 + dy} rx={rx} ry={ry} fill={INK} />
      <ellipse cx={120 + dx} cy={86 + dy} rx={rx} ry={ry} fill={INK} />
      <circle cx={83 + dx} cy={82 + dy} r="2.6" fill="#fff" />
      <circle cx={123 + dx} cy={82 + dy} r="2.6" fill="#fff" />
      <circle cx={78 + dx} cy={90 + dy} r="1.2" fill="#fff" opacity="0.7" />
      <circle cx={118 + dx} cy={90 + dy} r="1.2" fill="#fff" opacity="0.7" />
    </g>
  );
}

function Mouth({ mood, talking }: { mood: MomoMood; talking: boolean }) {
  if (talking)
    return (
      <g>
        <ellipse className="anim-talk" cx="100" cy="123" rx="7" ry="5.5" fill="#5A1E14" />
      </g>
    );
  if (mood === 'surprise') return <ellipse cx="100" cy="124" rx="5" ry="6" fill="#5A1E14" />;
  if (mood === 'success' || mood === 'celebrate' || mood === 'welcome')
    return (
      <g>
        <path d="M88 118 Q100 134 112 118 Z" fill="#5A1E14" />
        <path d="M94 126 Q100 131 106 126 Q100 122 94 126 Z" fill="#E86A6A" />
      </g>
    );
  if (mood === 'think') return <path d="M94 122 Q100 120 106 123" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />;
  return <path d="M92 118 Q100 126 108 118" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />;
}

function Arms({ mood }: { mood: MomoMood }) {
  const left = <path d="M66 152 C52 164 50 186 58 196 C66 200 74 188 76 170 Z" fill={LIMB} />;
  const right = <path d="M134 152 C148 164 150 186 142 196 C134 200 126 188 124 170 Z" fill={LIMB} />;
  switch (mood) {
    case 'welcome':
      return (
        <g>
          {left}
          <g className="anim-wave">
            <path d="M130 156 C144 140 152 120 156 104 C160 96 170 98 168 108 C164 126 154 146 140 164 Z" fill={LIMB} />
            <circle cx="162" cy="102" r="9" fill={LIMB} />
          </g>
        </g>
      );
    case 'celebrate':
      return (
        <g>
          <path d="M70 156 C56 140 48 120 44 104 C40 96 30 98 32 108 C36 126 46 146 60 164 Z" fill={LIMB} />
          <circle cx="38" cy="102" r="9" fill={LIMB} />
          <path d="M130 156 C144 140 152 120 156 104 C160 96 170 98 168 108 C164 126 154 146 140 164 Z" fill={LIMB} />
          <circle cx="162" cy="102" r="9" fill={LIMB} />
        </g>
      );
    case 'explain':
    case 'talk':
      return (
        <g>
          {left}
          <path d="M132 156 C150 160 166 156 176 146 C182 140 190 146 186 154 C176 168 154 174 136 172 Z" fill={LIMB} />
          <circle cx="182" cy="148" r="8" fill={LIMB} />
        </g>
      );
    case 'think':
      return (
        <g>
          {left}
          <path d="M132 160 C126 150 118 142 112 136 C108 132 114 126 118 130 C126 138 136 146 142 158 Z" fill={LIMB} />
          <circle cx="114" cy="132" r="8" fill={LIMB} />
        </g>
      );
    case 'encourage':
      return (
        <g>
          {left}
          <path d="M132 158 C146 150 154 140 158 128 C160 120 170 122 168 130 C164 146 152 160 138 170 Z" fill={LIMB} />
          <rect x="155" y="112" width="13" height="18" rx="6" fill={LIMB} />
          <rect x="164" y="104" width="6" height="14" rx="3" fill={LIMB} />
        </g>
      );
    case 'listen':
      return (
        <g>
          {left}
          <path d="M134 154 C150 140 158 112 152 84 C150 76 160 74 162 82 C168 112 160 142 142 164 Z" fill={LIMB} />
          <circle cx="156" cy="80" r="8" fill={LIMB} />
        </g>
      );
    case 'success':
      return (
        <g>
          <path d="M68 156 C56 146 50 132 48 120 C46 112 38 114 38 122 C40 140 50 156 62 166 Z" fill={LIMB} />
          <circle cx="44" cy="116" r="8" fill={LIMB} />
          {right}
        </g>
      );
    default:
      return (
        <g>
          {left}
          {right}
        </g>
      );
  }
}

/** Convertit l'équipement du portefeuille en propriétés visuelles de Momo. */
export function momoGear(eq: { scarf: string; hat: string | null; bag: string | null; glasses: string | null }) {
  return { scarf: SCARF_COLORS[eq.scarf] ?? '#0D9997', hat: eq.hat ? '#E86A6A' : null, bag: !!eq.bag, glasses: !!eq.glasses };
}
