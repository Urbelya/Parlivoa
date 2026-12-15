import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CONTENT_VERSION } from '../../content';
import { translationStats } from '../../content/stats';
import { UI_TRANSLATION_STATUS } from '../../i18n';
import { Card, Screen } from '../../components/ui';
import { LogoHorizontal } from '../../art/logo/Logo';

export default function About() {
  const { t } = useTranslation();
  const st = useMemo(() => translationStats(), []);
  return (
    <Screen title={t('about.title')} back="/profile">
      <LogoHorizontal size={44} />
      <p className="mt-3">{t('about.version', { version: __APP_VERSION__, content: CONTENT_VERSION })}</p>
      <p className="mt-1">{t('about.free')}</p>
      <Card className="mt-4">
        <p className="font-semibold">{t('about.translations')}</p>
        <ul className="mt-1 text-sm">
          {(['ne', 'bo'] as const).map((l) => (
            <li key={l}>
              {l === 'ne' ? 'नेपाली' : 'བོད་སྐད།'} : {st[l].machine} {t('about.machine')} · {st[l].validated} {t('about.validated')} · UI : {UI_TRANSLATION_STATUS[l]}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-night/70">{t('about.audio')}</p>
      </Card>
      <Card className="mt-3 space-y-2 text-sm">
        <p className="font-semibold">{t('about.licenses')}</p>
        <p>{t('about.fonts')}</p>
        <p>{t('about.art')}</p>
        <p>{t('about.algo')}</p>
        <p>React, i18next, idb, Vite, Workbox — MIT. Tailwind CSS — MIT.</p>
        <p className="text-night/60">{t('about.legalNote')}</p>
      </Card>
    </Screen>
  );
}
