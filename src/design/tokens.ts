/**
 * Design tokens Parlivoa — source unique de vérité (miroir des variables CSS de styles.css).
 * Les contrastes indiqués sont mesurés sur fond crème #FFF8EE (WCAG 2.2).
 */
export const colors = {
  night: '#10233F', // texte principal — 14.9:1 sur crème
  night700: '#1B3558',
  night500: '#2E4C78',
  night300: '#8A9BB6',
  turquoise: '#0D9997', // fonds, icônes, grands textes (3.3:1 → usage ≥ 24px ou décoratif)
  turquoiseInk: '#08706E', // texte turquoise sur crème — 5.6:1
  turquoiseLight: '#CDEFEC',
  orange: '#FF9B42', // accent, boutons avec texte nuit (7.5:1)
  orangeInk: '#A84E07', // texte orange sur crème — 5.3:1
  orangeLight: '#FFE3C7',
  cream: '#FFF8EE',
  white: '#FFFFFF',
  // Secondaires
  success: '#1F7A43',
  successLight: '#D6F2E0',
  error: '#B3261E',
  errorLight: '#FBE1DE',
  gold: '#F5C04A',
  sky: '#BFE3F2',
  sand: '#F3D9B1',
  plum: '#6B4E9B',
} as const;

export const radii = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 } as const;
export const spacing = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;
/** Cible tactile minimale (WCAG 2.5.8 : 24px ; recommandations Apple : 44pt). Nous visons 48px. */
export const touchTarget = 48;
export const durations = { fast: 150, base: 250, slow: 450, scene: 700 } as const;
export const easing = { out: [0.22, 1, 0.36, 1], inOut: [0.65, 0, 0.35, 1] } as const;
