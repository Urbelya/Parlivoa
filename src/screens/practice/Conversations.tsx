import { useTranslation } from 'react-i18next';
import { SCENES } from '../../content';
import { useData } from '../../storage/store';
import { Button, Card, Screen, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';

export default function Conversations() {
  const { t } = useTranslation();
  const scenes = useData((d) => d.scenes);
  return (
    <Screen title={t('practice.conversations')} back="/practice">
      <ul className="space-y-3">
        {SCENES.map((s) => {
          const p = scenes[s.id];
          return (
            <Card as="li" key={s.id} className="flex items-center gap-3">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${p?.completedAt ? 'bg-success text-white' : 'bg-turquoise-light text-turquoise-ink'}`}>
                <Icon name={p?.completedAt ? 'check' : 'chat'} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold" lang="fr">
                  {s.title.fr}
                </p>
                <TrText tr={s.title.tr} className="text-sm text-night/70" showStatus={false} />
                {p?.unaided && <p className="text-xs font-semibold text-turquoise-ink">{t('scene.unaided')}</p>}
              </div>
              <Button variant="secondary" onClick={() => navigate(`/scene/${s.id}`)}>
                {t('adventure.play')}
              </Button>
            </Card>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-night/60">{t('common.comingSoon')} : {t('adventure.chapter', { n: '2–5' })}</p>
    </Screen>
  );
}
