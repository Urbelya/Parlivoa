import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { allTranslations } from '../../content/stats';
import { Screen } from '../../components/ui';
import type { HelpLocale, TranslationStatus } from '../../content/types';

const STATUSES: (TranslationStatus | 'all')[] = ['all', 'machine', 'review', 'needs_fix', 'validated', 'draft'];

/**
 * Vue de relecture (lecture seule) des traductions et de leur statut.
 * L'édition et la validation passent par les fichiers de contenu + revue (docs/ADMIN.md, docs/TRANSLATION_GUIDE.md).
 */
export default function ContentAdmin() {
  const { t } = useTranslation();
  const rows = useMemo(() => allTranslations(), []);
  const [lang, setLang] = useState<HelpLocale>('ne');
  const [status, setStatus] = useState<TranslationStatus | 'all'>('all');
  const list = rows.filter((r) => r.tr[lang] && (status === 'all' || r.tr[lang]!.status === status));
  return (
    <Screen title={t('admin.title')} back="/profile">
      <p className="text-sm text-night/75">{t('admin.intro')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['ne', 'bo'] as const).map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`min-h-11 rounded-full px-4 font-semibold ${lang === l ? 'bg-night text-cream' : 'bg-white shadow-soft'}`}>
            {l === 'ne' ? 'नेपाली' : 'བོད་སྐད།'}
          </button>
        ))}
        <label className="flex items-center gap-2">
          <span className="text-sm">{t('admin.filter')}</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as TranslationStatus | 'all')} className="min-h-11 rounded-xl border-2 border-night/10 bg-white px-2">
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? '—' : t(`admin.status.${s}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-2 text-sm text-night/60">{t('admin.items', { count: list.length })}</p>
      <ul className="mt-2 space-y-2">
        {list.slice(0, 300).map((r) => {
          const x = r.tr[lang]!;
          return (
            <li key={r.key} className="rounded-2xl bg-white p-3 text-sm shadow-soft">
              <p className="font-mono text-xs text-night/55">{r.key}</p>
              {r.fr && (
                <p lang="fr" className="font-semibold">
                  {r.fr}
                </p>
              )}
              <p lang={lang}>{x.text}</p>
              {x.translit && <p className="text-night/60">{x.translit}</p>}
              <span className={`mt-1 inline-block rounded-full px-2 text-xs font-semibold ${x.status === 'validated' ? 'bg-success-light text-success' : x.status === 'needs_fix' ? 'bg-error-light text-error' : 'bg-orange-light text-orange-ink'}`}>{t(`admin.status.${x.status}`)}</span>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
