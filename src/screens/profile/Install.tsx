import { useTranslation } from 'react-i18next';
import { Card, Screen } from '../../components/ui';
import { Icon } from '../../components/icons';
import { LogoMark } from '../../art/logo/Logo';

export default function Install() {
  const { t } = useTranslation();
  const steps = t('install.steps', { returnObjects: true }) as readonly string[];
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return (
    <Screen title={t('install.title')} back="/profile">
      <div className="flex items-center gap-3">
        <LogoMark size={64} />
        <p>{t('install.intro')}</p>
      </div>
      {standalone ? (
        <Card className="mt-4 bg-success-light">{t('install.already')}</Card>
      ) : (
        <ol className="mt-4 space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-soft">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-turquoise-ink font-bold text-white">{i + 1}</span>
              <span className="pt-1">
                {s}
                {i === 1 && <Icon name="share" className="ml-2 inline text-turquoise-ink" />}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-sm text-night/70">{t('install.note')}</p>
    </Screen>
  );
}
