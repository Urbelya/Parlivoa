import { useTranslation } from 'react-i18next';
import { LESSONS_BY_ID, SCENES_BY_ID } from '../content';
import { useData } from '../storage/store';
import { nextStep, stepPath } from '../engine/progress/path';
import { dueItems, explorerLevel, totals, weekActivity } from '../engine/progress/learning';
import { Momo, momoGear } from '../art/Momo';
import { LogoHorizontal } from '../art/logo/Logo';
import { Button, Card, ProgressBar, TrText } from '../components/ui';
import { Icon } from '../components/icons';
import { navigate } from '../app/router';

const isStandalone = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

export function Home() {
  const { t } = useTranslation();
  const data = useData((d) => d);
  const step = nextStep(data);
  const due = dueItems(data, Date.now()).length;
  const { xp, shards } = totals(data);
  const lvl = explorerLevel(xp);
  const week = weekActivity(data, Date.now());
  const name = data.profile?.displayName;
  const eq = data.wallet.equipped;
  const lesson = step.kind === 'lesson' ? LESSONS_BY_ID.get(step.id) : undefined;
  const scene = step.kind === 'scene' ? SCENES_BY_ID.get(step.id) : undefined;
  const title = lesson?.title ?? scene?.title;

  return (
    <main className="pb-tabbar min-h-dvh bg-cream px-4 pt-[calc(var(--safe-top)+12px)]">
      <div className="mx-auto max-w-xl">
        <header className="flex items-center justify-between">
          <LogoHorizontal size={34} />
          <button type="button" onClick={() => navigate('/profile/rewards')} className="flex min-h-11 items-center gap-1 rounded-full bg-white px-3 font-bold shadow-soft" aria-label={`${shards} ${t('common.shards')}`}>
            <Icon name="sparkle" size={18} className="text-orange-ink" /> {shards}
          </button>
        </header>

        <section className="mt-4 flex items-center gap-3">
          <Momo mood={step.kind === 'done' ? 'celebrate' : 'welcome'} size={110} {...momoGear(eq)} />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold">{name ? t('home.helloName', { name }) : t('home.hello')}</h1>
            <p className="text-night/70">{t('app.slogan')}</p>
          </div>
        </section>

        <section className="mt-4 rounded-[var(--radius-card)] bg-night p-4 text-cream shadow-soft">
          {step.kind === 'done' ? (
            <p className="text-lg">{t('home.allDone')}</p>
          ) : (
            <>
              <p className="text-sm font-bold uppercase tracking-wide text-orange">{t('home.nextLesson')}</p>
              {title && (
                <>
                  <p className="mt-1 font-display text-2xl font-extrabold" lang="fr">
                    {title.fr}
                  </p>
                  <TrText tr={title.tr} as="p" className="text-cream/80" />
                </>
              )}
              {lesson && <p className="mt-1 text-sm text-cream/70">{t('common.minutes', { count: lesson.minutes })}</p>}
            </>
          )}
          <Button block className="mt-4" icon="play" onClick={() => navigate(stepPath(step))} data-testid="home-continue">
            {step.kind === 'done' ? t('review.title') : t('home.continue')}
          </Button>
        </section>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Card as="section" className="flex flex-col">
            <Icon name="review" className="text-turquoise-ink" />
            <p className="mt-1 font-semibold">{due ? t('home.reviewsDue', { count: due }) : t('home.noReviews')}</p>
            {due > 0 && (
              <Button variant="turquoise" className="mt-auto" onClick={() => navigate('/review/session')}>
                {t('review.start')}
              </Button>
            )}
          </Card>
          <Card as="section">
            <Icon name="flag" className="text-orange-ink" />
            <p className="mt-1 font-semibold">{week.activeDays >= week.target ? t('home.weekGoalDone') : t('home.weekGoal', { done: week.activeDays, target: week.target })}</p>
            <div className="mt-2 flex gap-1" aria-hidden="true">
              {Array.from({ length: week.target }, (_, i) => (
                <span key={i} className={`h-2 flex-1 rounded-full ${i < week.activeDays ? 'bg-orange' : 'bg-night/10'}`} />
              ))}
            </div>
          </Card>
        </div>

        <Card className="mt-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{t('profile.explorer', { level: lvl.level })}</p>
            <p className="text-sm text-night/70">
              {xp} {t('common.xp')}
            </p>
          </div>
          <div className="mt-2">
            <ProgressBar value={lvl.progress} label={t('profile.toNext', { xp: lvl.toNext })} />
          </div>
          <p className="mt-1 text-sm text-night/65">{t('profile.toNext', { xp: lvl.toNext })}</p>
        </Card>

        <div className="mt-3 grid gap-3">
          <button type="button" onClick={() => navigate('/missions')} className="flex min-h-14 items-center gap-3 rounded-3xl bg-white p-4 text-left shadow-soft">
            <Icon name="flag" className="text-turquoise-ink" />
            <span className="flex-1 font-semibold">{t('home.missions')}</span>
            <Icon name="back" className="rotate-180" />
          </button>
          {!isStandalone() && (
            <button type="button" onClick={() => navigate('/profile/install')} className="flex min-h-14 items-center gap-3 rounded-3xl bg-turquoise-light p-4 text-left">
              <Icon name="download" className="text-turquoise-ink" />
              <span className="flex-1">
                <span className="block font-semibold">{t('home.installTitle')}</span>
                <span className="block text-sm text-night/75">{t('home.installBody')}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
