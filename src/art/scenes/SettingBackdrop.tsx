/** Décors d'introduction de leçon (gare, café, boulangerie) — réutilisent la bibliothèque de bâtiments et de personnages. */
import { Landmark } from './CityMap';
import { Person } from '../characters/Person';
import { CHARACTERS } from '../../content/characters';

export function SettingBackdrop({ setting }: { setting: string }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#FFF8EE" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#sb-sky)" />
      <g className="anim-drift" style={{ animationDuration: '30s' }}>
        <ellipse cx="80" cy="40" rx="30" ry="9" fill="#fff" opacity="0.9" />
        <ellipse cx="300" cy="28" rx="36" ry="10" fill="#fff" opacity="0.8" />
      </g>
      <path d="M0 120 L60 80 L100 104 L160 60 L220 100 L270 76 L330 106 L400 70 L400 160 L0 160 Z" fill="#8A9BB6" opacity="0.45" />
      <path d="M160 60 L150 72 L160 70 L168 74 Z" fill="#fff" />
      <rect y="170" width="400" height="50" fill="#E7D3AE" />
      <path d="M0 176 H400" stroke="#FFF8EE" strokeWidth="2" strokeDasharray="10 10" />
      {setting === 'station' && (
        <>
          <g transform="translate(250 172) scale(1.9)">
            <Landmark kind="station" />
          </g>
          <svg x="120" y="96" width="44" height="88">
            <Person look={CHARACTERS.daniel.look} action="wave" />
          </svg>
        </>
      )}
      {setting === 'cafe' && (
        <>
          <g transform="translate(260 172) scale(1.9)">
            <Landmark kind="cafe" />
          </g>
          <svg x="150" y="90" width="48" height="96">
            <Person look={CHARACTERS.thomas.look} action="wave" />
          </svg>
        </>
      )}
      {setting === 'bakery' && (
        <>
          <g transform="translate(260 174) scale(2)">
            <Landmark kind="bakery" />
          </g>
          <svg x="150" y="90" width="48" height="96">
            <Person look={CHARACTERS.camille.look} action="smile" />
          </svg>
        </>
      )}
    </svg>
  );
}
