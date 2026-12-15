import { useTranslation } from 'react-i18next';
import { useData } from '../../storage/store';
import { errorNotebook } from '../../engine/progress/learning';
import { Card, Screen, SpeakButton, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { NOTES_BY_ID, VOCAB_BY_ID } from '../../content';

export default function ErrorNotebook() {
  const { t } = useTranslation();
  const list = errorNotebook(useData((d) => d));
  return (
    <Screen title={t('review.errors')} back="/review">
      {!list.length && <p className="text-night/70">{t('review.errorsEmpty')}</p>}
      <ul className="space-y-3">
        {list.map((e) => {
          const v = VOCAB_BY_ID.get(e.id);
          const n = NOTES_BY_ID.get(e.id);
          const label = v?.fr ?? n?.title.fr ?? e.id;
          return (
            <Card as="li" key={e.id} className={e.resolved ? 'opacity-70' : ''}>
              <div className="flex items-center gap-3">
                {v && <SpeakButton text={v.fr} size="sm" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold" lang="fr">
                    {label}
                  </p>
                  <TrText tr={v?.tr ?? n?.title.tr} className="text-sm text-night/70" />
                </div>
                <span className="text-sm text-night/70">{t('review.times', { count: e.count })}</span>
                {e.resolved && (
                  <span className="flex items-center gap-1 rounded-full bg-success-light px-2 text-sm font-semibold text-success">
                    <Icon name="check" size={14} />
                    {t('review.resolved')}
                  </span>
                )}
              </div>
              {e.samples.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm">
                  {e.samples.map((s, i) => (
                    <li key={i} lang="fr">
                      {s.given && <span className="line-through decoration-orange-ink/70">{s.given}</span>}
                      {s.expected && <span className="font-semibold"> → {s.expected}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </ul>
    </Screen>
  );
}
