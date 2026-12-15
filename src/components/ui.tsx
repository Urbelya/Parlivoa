import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from './icons';
import { navigate } from '../app/router';
import type { HelpLocale, Translations } from '../content/types';
import { useData } from '../storage/store';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'turquoise';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-orange text-night shadow-[0_4px_0_0_#C96A1A] active:translate-y-[2px] active:shadow-[0_2px_0_0_#C96A1A]',
  turquoise: 'bg-turquoise-ink text-white shadow-[0_4px_0_0_#05514F] active:translate-y-[2px] active:shadow-[0_2px_0_0_#05514F]',
  secondary: 'bg-white text-night border-2 border-night/15 shadow-[0_3px_0_0_rgb(16_35_63/0.12)] active:translate-y-[2px]',
  ghost: 'bg-transparent text-night underline-offset-4 hover:underline',
  danger: 'bg-error text-white shadow-[0_4px_0_0_#7A1913] active:translate-y-[2px]',
};

export function Button({ variant = 'primary', icon, children, className = '', block, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName; block?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        sfx.tap();
        rest.onClick?.(e);
      }}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-lg font-extrabold transition disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${block ? 'w-full' : ''} ${className}`}
    >
      {icon && <Icon name={icon} size={22} />}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, className = '', active, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      {...rest}
      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition disabled:opacity-40 ${active ? 'bg-night text-cream' : 'bg-white/90 text-night shadow-soft'} ${className}`}
    >
      <Icon name={icon} />
    </button>
  );
}

export function Card({ children, className = '', as: As = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'li' } & Record<string, unknown>) {
  return (
    <As className={`rounded-[var(--radius-card)] bg-white p-4 shadow-soft ${className}`} {...rest}>
      {children}
    </As>
  );
}

export function ProgressBar({ value, label, color = 'bg-turquoise' }: { value: number; label: string; color?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} className="h-3 w-full overflow-hidden rounded-full bg-night/10">
      <div className={`h-full rounded-full ${color} transition-[width] duration-500`} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block font-semibold">{label}</span>
        {description && <span className="block text-sm text-night/70">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-8 w-14 rounded-full bg-night/20 transition peer-checked:bg-turquoise-ink peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-orange" />
        <span className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition peer-checked:translate-x-6" />
      </span>
    </label>
  );
}

/** En-tête d'écran : titre + bouton retour explicite (l'utilisateur sait toujours où il est). */
export function Screen({ title, back, children, actions, className = '', tone = 'cream' }: { title: string; back?: string; children: ReactNode; actions?: ReactNode; className?: string; tone?: 'cream' | 'night' }) {
  const { t } = useTranslation();
  return (
    <div className={`min-h-dvh ${tone === 'night' ? 'bg-night text-cream' : 'bg-cream text-night'} ${className}`}>
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-inherit px-3 pb-2 pt-[calc(var(--safe-top)+8px)]" style={{ background: 'inherit' }}>
        {back && <IconButton icon="back" label={t('nav.back')} onClick={() => navigate(back)} />}
        <h1 className="min-w-0 flex-1 font-display text-2xl font-extrabold leading-tight">{title}</h1>
        {actions}
      </header>
      <main className="px-4 pb-tabbar">{children}</main>
    </div>
  );
}

/** Affiche une traduction dans la langue d'aide, avec son statut (jamais présentée comme vérifiée si elle ne l'est pas). */
export function TrText({ tr, className = '', showStatus = true, as: As = 'span' }: { tr: Translations | undefined; className?: string; showStatus?: boolean; as?: 'span' | 'p' | 'div' }) {
  const { t } = useTranslation();
  const help = useData((d) => d.profile?.helpLocale ?? 'ne') as HelpLocale;
  const showTranslit = useData((d) => d.settings.showTranslit);
  const x = tr?.[help];
  if (!x) return null;
  const unverified = x.status !== 'validated';
  return (
    <As className={className} lang={help}>
      {x.text}
      {showTranslit && x.translit && (
        <span className="ml-1 text-[0.85em] italic text-night/60" lang="und-Latn">
          ({x.translit})
        </span>
      )}
      {showStatus && unverified && (
        <span className="ml-1 inline-flex translate-y-[-1px] items-center rounded-full border border-dashed border-night/40 px-1.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-night/60" title={t('common.machineTranslation')} aria-label={t('common.machineTranslation')} lang="fr">
          auto
        </span>
      )}
    </As>
  );
}

/** Bouton d'écoute (lecture du français). */
export function SpeakButton({ text, slow = false, label, size = 'md', onStart, onEnd, prefer, pitch }: { text: string; slow?: boolean; label?: string; size?: 'sm' | 'md' | 'lg'; onStart?: () => void; onEnd?: () => void; prefer?: 'female' | 'male'; pitch?: number }) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);
  const dims = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  return (
    <button
      type="button"
      aria-label={label ?? (slow ? t('common.listenSlow') : t('common.listen'))}
      title={label ?? (slow ? t('common.listenSlow') : t('common.listen'))}
      onClick={() =>
        void speak(text, {
          rate: slow ? 0.65 : 1,
          prefer,
          pitch,
          onStart: () => {
            setPlaying(true);
            onStart?.();
          },
          onEnd: () => {
            setPlaying(false);
            onEnd?.();
          },
        })
      }
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full ${slow ? 'bg-sky text-night' : 'bg-turquoise-ink text-white'} shadow-soft transition active:scale-95 ${playing ? 'ring-4 ring-orange/60' : ''}`}
    >
      <Icon name={slow ? 'snail' : 'speaker'} size={size === 'lg' ? 30 : 22} />
    </button>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(id);
  }, [msg]);
  const node = msg ? (
    <div role="status" aria-live="polite" className="fixed inset-x-4 bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+16px)] z-50 mx-auto max-w-md rounded-2xl bg-night px-4 py-3 text-center font-semibold text-cream shadow-soft anim-pop">
      {msg}
    </div>
  ) : null;
  return { show: setMsg, node };
}

export function Confetti() {
  const pieces = Array.from({ length: 28 }, (_, i) => i);
  const colors = ['#FF9B42', '#0D9997', '#F5C04A', '#FFF8EE', '#E86A6A'];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden">
      {pieces.map((i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: colors[i % colors.length], animation: `confetti-fall ${1.4 + (i % 5) * 0.25}s ease-in ${(i % 7) * 0.08}s both` }}
        />
      ))}
    </div>
  );
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-2 mt-6 font-display text-xl font-extrabold">
      {children}
    </h2>
  );
}
