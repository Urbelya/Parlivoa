/**
 * Géométrie du logo Parlivoa (création originale) — partagée entre le composant React et
 * le script de génération des fichiers (SVG, PNG, icônes iPhone, favicon).
 * Symboles : bulle de dialogue (communication), montagnes enneigées (Himalaya, origine des apprenants),
 * soleil levant (nouveau départ), chemin pointillé (voyage vers le monde francophone).
 */
export const MARK = {
  viewBox: '0 0 120 120',
  bubble: 'M34 14 H86 A22 22 0 0 1 108 36 V70 A22 22 0 0 1 86 92 H52 L30 110 L34 92 A22 22 0 0 1 12 70 V36 A22 22 0 0 1 34 14 Z',
  bubbleInner: 'M34 14 H86 A22 22 0 0 1 108 36 V70 A22 22 0 0 1 86 92 H34 A22 22 0 0 1 12 70 V36 A22 22 0 0 1 34 14 Z',
  sun: { cx: 78, cy: 46, r: 12 },
  backMountain: 'M46 92 L74 50 L106 92 Z',
  frontMountain: 'M14 92 L50 40 L88 92 Z',
  snow: 'M50 40 L40.5 53.7 L45 51 L49 56 L53 51 L58 54.3 Z',
  path: 'M62 92 C58 84 66 80 60 72 C55 66 58 62 54 58',
};

export type MarkVariant = 'color' | 'mono' | 'dark' | 'simple';

const COLORS = {
  color: { bubble: '#0D9997', sun: '#FF9B42', back: '#2E4C78', front: '#10233F', snow: '#FFF8EE', path: '#FFF8EE' },
  dark: { bubble: '#0D9997', sun: '#FF9B42', back: '#1B3558', front: '#FFF8EE', snow: '#10233F', path: '#FF9B42' },
  mono: { bubble: '#10233F', sun: '#FFF8EE', back: '#FFF8EE', front: '#FFF8EE', snow: '#10233F', path: '#10233F' },
  simple: { bubble: '#0D9997', sun: '#FF9B42', back: '#FFF8EE', front: '#10233F', snow: '#FFF8EE', path: '#FFF8EE' },
};

/** SVG du symbole seul (chaîne), pour les fichiers statiques. */
export function markSvg(variant: MarkVariant = 'color', opts: { size?: number; bg?: string; pad?: number } = {}): string {
  const c = COLORS[variant];
  const pad = opts.pad ?? 0;
  const vb = `${-pad} ${-pad} ${120 + pad * 2} ${120 + pad * 2}`;
  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  const bg = opts.bg ? `<rect x="${-pad}" y="${-pad}" width="${120 + pad * 2}" height="${120 + pad * 2}" fill="${opts.bg}"/>` : '';
  const detail =
    variant === 'simple'
      ? `<path d="${MARK.frontMountain}" fill="${c.front}"/><path d="${MARK.snow}" fill="${c.snow}"/>`
      : `<path d="${MARK.backMountain}" fill="${c.back}"/><path d="${MARK.frontMountain}" fill="${c.front}"/><path d="${MARK.snow}" fill="${c.snow}"/><path d="${MARK.path}" fill="none" stroke="${c.path}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size}><defs><clipPath id="pv-clip"><path d="${MARK.bubbleInner}"/></clipPath></defs>${bg}<path d="${MARK.bubble}" fill="${c.bubble}"/><g clip-path="url(#pv-clip)"><circle cx="${MARK.sun.cx}" cy="${MARK.sun.cy}" r="${MARK.sun.r}" fill="${c.sun}"/>${detail}</g></svg>`;
}
