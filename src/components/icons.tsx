/** Jeu d'icônes SVG originales (trait 2px, coins arrondis). Décoratives par défaut (aria-hidden). */
import type { SVGProps } from 'react';

const P: Record<string, string> = {
  home: 'M4 11 L12 4 L20 11 V20 A1 1 0 0 1 19 21 H15 V15 H9 V21 H5 A1 1 0 0 1 4 20 Z',
  map: 'M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20',
  review: 'M4 12 A8 8 0 1 0 7 6 M4 4 V9 H9',
  practice: 'M12 3 A4 4 0 0 1 16 7 V12 A4 4 0 0 1 8 12 V7 A4 4 0 0 1 12 3 Z M5 11 A7 7 0 0 0 19 11 M12 18 V21',
  profile: 'M12 12 A4 4 0 1 0 12 4 A4 4 0 0 0 12 12 Z M4 21 C4 16 8 14 12 14 C16 14 20 16 20 21',
  speaker: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 A4 4 0 0 1 16 15 M18.5 6.5 A8 8 0 0 1 18.5 17.5',
  snail: 'M3 18 H19 A2 2 0 0 0 21 16 L20 11 M12 18 A6 6 0 1 1 12 6 A4 4 0 1 1 12 14 A2 2 0 1 1 12 10',
  pause: 'M8 5 V19 M16 5 V19',
  play: 'M7 4 L19 12 L7 20 Z',
  translate: 'M3 5 H13 M8 3 V5 M5 5 C6 10 9 13 13 14 M11 5 C10 9 7 12 3 14 M13 21 L17 11 L21 21 M14.5 18 H19.5',
  back: 'M15 5 L8 12 L15 19',
  close: 'M6 6 L18 18 M18 6 L6 18',
  mic: 'M12 3 A3 3 0 0 1 15 6 V12 A3 3 0 0 1 9 12 V6 A3 3 0 0 1 12 3 Z M5 11 A7 7 0 0 0 19 11 M12 18 V21',
  check: 'M5 12 L10 17 L19 7',
  star: 'M12 3 L14.6 8.6 L20.5 9.2 L16 13.2 L17.3 19 L12 16 L6.7 19 L8 13.2 L3.5 9.2 L9.4 8.6 Z',
  gear: 'M12 15 A3 3 0 1 0 12 9 A3 3 0 0 0 12 15 Z M19.4 13 A7.5 7.5 0 0 0 19.4 11 L21.5 9.5 L19.5 6 L17 7 A7.5 7.5 0 0 0 15.3 6 L15 3.4 H9 L8.7 6 A7.5 7.5 0 0 0 7 7 L4.5 6 L2.5 9.5 L4.6 11 A7.5 7.5 0 0 0 4.6 13 L2.5 14.5 L4.5 18 L7 17 A7.5 7.5 0 0 0 8.7 18 L9 20.6 H15 L15.3 18 A7.5 7.5 0 0 0 17 17 L19.5 18 L21.5 14.5 Z',
  book: 'M4 4 H10 A2 2 0 0 1 12 6 V20 A2 2 0 0 0 10 18 H4 Z M20 4 H14 A2 2 0 0 0 12 6 V20 A2 2 0 0 1 14 18 H20 Z',
  ear: 'M7 9 A5 5 0 0 1 17 9 C17 13 13 13 13 17 A3 3 0 0 1 7 17 M10 9 A2 2 0 0 1 14 9',
  chat: 'M4 5 H20 V16 H10 L5 20 V16 H4 Z',
  flag: 'M5 21 V4 M5 4 H17 L15 8 L17 12 H5',
  trophy: 'M8 4 H16 V10 A4 4 0 0 1 8 10 Z M8 6 H4 A4 4 0 0 0 8 11 M16 6 H20 A4 4 0 0 1 16 11 M12 14 V18 M8 20 H16',
  download: 'M12 4 V15 M7 10 L12 15 L17 10 M5 20 H19',
  upload: 'M12 20 V9 M7 14 L12 9 L17 14 M5 4 H19',
  heart: 'M12 20 C5 15 3 11 4 8 C5 5 9 4 12 8 C15 4 19 5 20 8 C21 11 19 15 12 20 Z',
  info: 'M12 21 A9 9 0 1 0 12 3 A9 9 0 0 0 12 21 Z M12 11 V16 M12 8 V8.5',
  share: 'M12 3 V15 M7 8 L12 3 L17 8 M5 12 V20 H19 V12',
  plus: 'M12 5 V19 M5 12 H19',
  trash: 'M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7',
  lightbulb: 'M9 18 H15 M10 21 H14 M12 3 A6 6 0 0 1 16 13.5 C15 14.5 15 16 15 16 H9 C9 16 9 14.5 8 13.5 A6 6 0 0 1 12 3 Z',
  lock: 'M6 11 H18 V20 H6 Z M8 11 V8 A4 4 0 0 1 16 8 V11',
  search: 'M11 18 A7 7 0 1 0 11 4 A7 7 0 0 0 11 18 Z M16 16 L21 21',
  shield: 'M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z',
  sparkle: 'M12 3 L13.5 10.5 L21 12 L13.5 13.5 L12 21 L10.5 13.5 L3 12 L10.5 10.5 Z',
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 24, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={P[name]} />
    </svg>
  );
}
