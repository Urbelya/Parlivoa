import { useId } from 'react';
import { MARK } from './mark';

/** Symbole Parlivoa en React (même géométrie que les fichiers générés). */
export function LogoMark({ size = 48, dark = false, className }: { size?: number; dark?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox={MARK.viewBox} width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <clipPath id={`lm-${id}`}>
          <path d={MARK.bubbleInner} />
        </clipPath>
      </defs>
      <path d={MARK.bubble} fill="#0D9997" />
      <g clipPath={`url(#lm-${id})`}>
        <circle cx={MARK.sun.cx} cy={MARK.sun.cy} r={MARK.sun.r} fill="#FF9B42" />
        <path d={MARK.backMountain} fill={dark ? '#1B3558' : '#2E4C78'} />
        <path d={MARK.frontMountain} fill={dark ? '#FFF8EE' : '#10233F'} />
        <path d={MARK.snow} fill={dark ? '#10233F' : '#FFF8EE'} />
        <path d={MARK.path} fill="none" stroke={dark ? '#FF9B42' : '#FFF8EE'} strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 6" />
      </g>
    </svg>
  );
}

/** Logo horizontal : symbole + nom. */
export function LogoHorizontal({ dark = false, size = 40 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Parlivoa">
      <LogoMark size={size} dark={dark} />
      <span className={`font-display font-extrabold tracking-tight ${dark ? 'text-cream' : 'text-night'}`} style={{ fontSize: size * 0.72, lineHeight: 1 }} lang="fr">
        Parlivoa
      </span>
    </span>
  );
}
