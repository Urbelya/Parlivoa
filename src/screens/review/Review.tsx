import { useTranslation } from 'react-i18next';
import { useData } from '../../storage/store';
import { dueItems, errorNotebook, isMastered } from '../../engine/progress/learning';
import { Momo } from '../../art/Momo';
import { Button, Card } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';
import { VOCAB_BY_ID, NOTES_BY_ID } from '../../content';

export const knowledgeLabel = (id: string) => VOCAB_BY_ID.get(id)?.fr ?? NOTES_BY_ID.get(id)?.title.fr ?? id;

export default function Review() {
  const { t, i18n } = useTranslation();
  const data = useData((d) => d);
  const now = Date.now();
  const due = dueItems(data, now);
  const records = Object.values(data.knowledge);
  const upcoming = records.filter((k) => k.srs.due > now && k.srs.state !== 'new').sort((a, b) => a.srs.due - b.srs.due)[0];
  const errors = errorNotebook(data).filter((e) => !e.resolved).length;
  const mastered = records.filter(isMastered).length;

  return (
    <main className="pb-tabbar min-h-dvh bg-cream px-4 pt-[calc(var(--safe-top)+12px)]">
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-3xl font-extrabold">{t('review.title')}</h1>
        <Card className="mt-4 flex flex-col items-center text-center">
          <Momo mood={due.length ? 'encourage' : 'rest'} size={120} />
          {due.length ? (
            <>
              <p className="mt-2 font-display text-2xl font-extrabold">{t('review.due', { count: due.length })}</p>
              <p className="mt-1 text-night/70" lang="fr">
                {due.slice(0, 6).map(knowledgeLabel).join(' · ')}
                {due.length > 6 ? '…' : ''}
              </p>
              <Button block className="mt-4" icon="play" onClick={() => navigate('/review/session')} data-testid="review-start">
                {t('review.start')}
              </Button>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg">{t('review.none')}</p>
              {upcoming && <p className="mt-1 text-night/70">{t('review.nextAt', { when: new Date(upcoming.srs.due).toLocaleString(i18n.language === 'fr' ? 'fr-FR' : undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' }) })}</p>}
              {records.length > 0 && (
                <Button variant="secondary" className="mt-4" onClick={() => navigate('/review/session?all=1')}>
                  {t('review.practiceAnyway')}
                </Button>
              )}
            </>
          )}
        </Card>
        <p className="mt-3 flex gap-2 text-sm text-night/70">
          <Icon name="info" size={18} className="shrink-0" />
          {t('review.how')}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Card>
            <p className="font-display text-3xl font-extrabold text-turquoise-ink">{mastered}</p>
            <p className="text-sm">{t('profile.wordsMastered')}</p>
          </Card>
          <Card>
            <p className="font-display text-3xl font-extrabold text-orange-ink">{records.length - mastered}</p>
            <p className="text-sm">{t('profile.wordsLearning')}</p>
          </Card>
        </div>

        <button type="button" onClick={() => navigate('/review/errors')} className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-3xl bg-white p-4 text-left shadow-soft">
          <Icon name="book" className="text-orange-ink" />
          <span className="flex-1 font-semibold">{t('review.errors')}</span>
          {errors > 0 && <span className="rounded-full bg-orange-light px-2 font-bold">{errors}</span>}
          <Icon name="back" className="rotate-180" />
        </button>
      </div>
    </main>
  );
}
