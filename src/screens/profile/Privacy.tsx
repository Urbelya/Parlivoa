import { useTranslation } from 'react-i18next';
import { Card, Screen } from '../../components/ui';

export default function Privacy() {
  const { t } = useTranslation();
  return (
    <Screen title={t('privacy.title')} back="/profile">
      <Card className="space-y-3">
        {(['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] as const).map((k) => (
          <p key={k}>{t(`privacy.${k}`)}</p>
        ))}
        <p className="text-sm text-night/60">{t('privacy.p7')}</p>
      </Card>
    </Screen>
  );
}
