import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Momo } from '../../art/Momo';
import { LogoMark } from '../../art/logo/Logo';
import { Button, IconButton, ProgressBar, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { UI_LOCALES, setUiLocale } from '../../i18n';
import { setData } from '../../storage/store';
import { randomId } from '../../storage/db';
import { navigate } from '../../app/router';
import { LESSONS } from '../../content';
import type { Goal, Profile, Situation } from '../../engine/progress/model';
import type { UiLocale } from '../../content/types';

type Draft = Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>;

const GOALS: Goal[] = ['live', 'work', 'study', 'travel', 'family', 'friends', 'pronunciation', 'autonomy'];
const SITUATIONS: Situation[] = ['shops', 'transport', 'work', 'admin', 'health', 'social', 'phone', 'housing'];
const MINUTES = [5, 10, 15, 20, 30] as const;

/** Parcours d'accueil : court, illustré, dans la langue de l'apprenant. Aucun compte requis. */
export function Onboarding() {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>({
    uiLocale: 'ne',
    helpLocale: 'ne',
    tibetanVariety: 'standard',
    frenchLevel: 'none',
    latinAlphabet: 'some',
    goals: [],
    minutesPerDay: 10,
    situations: [],
    weeklyTarget: 4,
  });
  const steps = ['lang', 'welcome', 'level', 'alphabet', 'goals', 'time', 'situations', ...(d.helpLocale === 'bo' ? ['variety'] : []), 'placement', 'path'] as const;
  const key = steps[step]!;
  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  const finish = (goTo: string) => {
    const now = Date.now();
    setData((data) => ({
      ...data,
      profile: { id: randomId(), createdAt: now, updatedAt: now, onboardedAt: now, ...d },
    }));
    navigate(goTo, { replace: true });
  };

  const chooseLang = (code: UiLocale) => {
    setUiLocale(code);
    setD((x) => ({ ...x, uiLocale: code, helpLocale: code === 'bo' ? 'bo' : 'ne' }));
    next();
  };

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const firstLesson = LESSONS[0]!;
  const showProgress = step > 0;

  return (
    <div className="flex min-h-dvh flex-col bg-cream px-5 pb-safe pt-[calc(var(--safe-top)+12px)]">
      {showProgress && (
        <div className="mb-4 flex items-center gap-3">
          <IconButton icon="back" label={t('nav.back')} onClick={prev} />
          <div className="flex-1">
            <ProgressBar value={step / (steps.length - 1)} label={t('onboarding.step', { n: step, total: steps.length - 1 })} />
          </div>
        </div>
      )}

      {key === 'lang' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <LogoMark size={88} />
          <div className="flex items-center gap-4">
            <Momo mood="welcome" size={130} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold">Parlivoa</h1>
            <p className="text-night/70">Un mot aujourd’hui, un monde demain</p>
          </div>
          <div className="w-full max-w-sm space-y-3" role="group" aria-label="Langue · भाषा · སྐད་ཡིག">
            {UI_LOCALES.map((l) => (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                onClick={() => chooseLang(l.code)}
                className="flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 border-night/10 bg-white px-5 text-2xl font-bold shadow-soft active:scale-[0.99]"
              >
                <span>{l.native}</span>
                <span className="text-base font-semibold text-night/60" lang="fr">
                  {l.latin}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {key === 'welcome' && (
        <Step momo={<Momo mood="welcome" size={170} />} title={t('onboarding.welcomeTitle')} body={t('onboarding.welcomeBody')}>
          <Button block onClick={next}>
            {t('common.continue')}
          </Button>
        </Step>
      )}

      {key === 'level' && (
        <Step momo={<Momo mood="listen" size={120} />} title={t('onboarding.levelQ')}>
          <Choices
            options={(['none', 'few', 'basic', 'more'] as const).map((v) => ({ v, label: t(`onboarding.level.${v}`) }))}
            selected={[d.frenchLevel]}
            onPick={(v) => {
              setD({ ...d, frenchLevel: v });
              next();
            }}
          />
        </Step>
      )}

      {key === 'alphabet' && (
        <Step momo={<Momo mood="think" size={120} />} title={t('onboarding.alphabetQ')}>
          <div className="mb-4 flex justify-center gap-2 font-display text-4xl font-extrabold text-turquoise-ink" aria-hidden="true">
            A b C é
          </div>
          <Choices
            options={(['no', 'some', 'yes'] as const).map((v) => ({ v, label: t(`onboarding.alphabet.${v}`) }))}
            selected={[d.latinAlphabet]}
            onPick={(v) => {
              setD({ ...d, latinAlphabet: v });
              next();
            }}
          />
          {d.latinAlphabet === 'no' && <p className="mt-3 text-night/75">{t('onboarding.alphabetNote')}</p>}
        </Step>
      )}

      {key === 'goals' && (
        <Step momo={<Momo mood="explain" size={110} />} title={t('onboarding.goalsQ')} hint={t('onboarding.multi')}>
          <Choices multi options={GOALS.map((v) => ({ v, label: t(`onboarding.goals.${v}`) }))} selected={d.goals} onPick={(v) => setD({ ...d, goals: toggle(d.goals, v) })} />
          <Button block className="mt-5" onClick={next}>
            {t('common.continue')}
          </Button>
        </Step>
      )}

      {key === 'time' && (
        <Step momo={<Momo mood="encourage" size={110} />} title={t('onboarding.timeQ')} hint={t('onboarding.timeRecommended')}>
          <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={t('onboarding.timeQ')}>
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={d.minutesPerDay === m}
                onClick={() => setD({ ...d, minutesPerDay: m })}
                className={`min-h-[64px] rounded-2xl border-2 font-display text-xl font-extrabold ${d.minutesPerDay === m ? 'border-turquoise-ink bg-turquoise-light' : 'border-night/10 bg-white'}`}
              >
                {m}
                <span className="block text-xs font-semibold">{t('common.minutes', { count: m }).replace(String(m), '').trim()}</span>
              </button>
            ))}
          </div>
          <h2 className="mt-6 font-display text-xl font-extrabold">{t('onboarding.weeklyQ')}</h2>
          <p className="text-sm text-night/70">{t('onboarding.weeklyHelp')}</p>
          <div className="mt-2 flex items-center gap-3">
            <button type="button" aria-label="−1" className="h-12 w-12 rounded-full bg-white text-2xl font-bold shadow-soft disabled:opacity-40" disabled={d.weeklyTarget <= 1} onClick={() => setD({ ...d, weeklyTarget: d.weeklyTarget - 1 })}>−</button>
            <span className="flex-1 text-center text-lg font-bold">{t('onboarding.weeklyN', { count: d.weeklyTarget })}</span>
            <button type="button" aria-label="+1" className="h-12 w-12 rounded-full bg-white text-2xl font-bold shadow-soft disabled:opacity-40" disabled={d.weeklyTarget >= 7} onClick={() => setD({ ...d, weeklyTarget: d.weeklyTarget + 1 })}>+</button>
          </div>
          <Button block className="mt-6" onClick={next}>
            {t('common.continue')}
          </Button>
        </Step>
      )}

      {key === 'situations' && (
        <Step momo={<Momo mood="talk" size={110} />} title={t('onboarding.situationsQ')} hint={t('onboarding.multi')}>
          <Choices multi options={SITUATIONS.map((v) => ({ v, label: t(`onboarding.situations.${v}`) }))} selected={d.situations} onPick={(v) => setD({ ...d, situations: toggle(d.situations, v) })} />
          <Button block className="mt-5" onClick={next}>
            {t('common.continue')}
          </Button>
        </Step>
      )}

      {key === 'variety' && (
        <Step momo={<Momo mood="listen" size={110} />} title={t('onboarding.varietyQ')} hint={t('onboarding.varietyNote')}>
          <Choices
            options={(['standard', 'lhasa', 'amdo', 'kham'] as const).map((v) => ({ v, label: t(`onboarding.variety.${v}`) }))}
            selected={[d.tibetanVariety]}
            onPick={(v) => {
              setD({ ...d, tibetanVariety: v });
              next();
            }}
          />
        </Step>
      )}

      {key === 'placement' && (
        <Step momo={<Momo mood="think" size={120} />} title={t('onboarding.placementQ')} body={t('onboarding.placementBody')}>
          <div className="space-y-3">
            <Button block onClick={next}>
              {t('onboarding.placementSkip')}
            </Button>
            <Button block variant="secondary" icon="flag" onClick={() => finish('/placement')}>
              {t('onboarding.placementTake')}
            </Button>
          </div>
        </Step>
      )}

      {key === 'path' && (
        <Step momo={<Momo mood="celebrate" size={140} />} title={t('onboarding.pathTitle')} body={t('onboarding.pathBody', { minutes: d.minutesPerDay, weekly: d.weeklyTarget })}>
          <ol className="mb-6 space-y-2">
            {LESSONS.map((l, i) => (
              <li key={l.id} className={`flex items-center gap-3 rounded-2xl p-3 ${i === 0 ? 'bg-turquoise-light' : 'bg-white'}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-night font-bold text-cream">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block font-bold" lang="fr">
                    {l.title.fr}
                  </span>
                  <TrText tr={l.title.tr} className="block text-sm text-night/75" />
                </span>
                {i === 0 && <Icon name="star" className="ml-auto shrink-0 text-orange-ink" />}
              </li>
            ))}
          </ol>
          <Button block onClick={() => finish(`/lesson/${firstLesson.id}`)}>
            {t('onboarding.pathStart')}
          </Button>
        </Step>
      )}
    </div>
  );
}

function Step({ momo, title, body, hint, children }: { momo: ReactNode; title: string; body?: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col anim-pop" aria-labelledby="ob-title">
      <div className="flex justify-center">{momo}</div>
      <h1 id="ob-title" className="mt-2 text-center font-display text-2xl font-extrabold">
        {title}
      </h1>
      {body && <p className="mt-2 text-center text-lg text-night/80">{body}</p>}
      {hint && <p className="mt-1 text-center text-sm text-night/65">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Choices<T extends string>({ options, selected, onPick, multi }: { options: { v: T; label: string }[]; selected: T[]; onPick: (v: T) => void; multi?: boolean }) {
  return (
    <div className={`grid gap-2 ${options.length > 4 ? 'grid-cols-2' : 'grid-cols-1'}`} role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const on = selected.includes(o.v);
        return (
          <button
            key={o.v}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={on}
            onClick={() => onPick(o.v)}
            className={`flex min-h-[56px] items-center gap-2 rounded-2xl border-2 px-4 py-2 text-left font-semibold transition ${on ? 'border-turquoise-ink bg-turquoise-light' : 'border-night/10 bg-white'}`}
          >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${multi ? 'rounded-md' : 'rounded-full'} border-2 ${on ? 'border-turquoise-ink bg-turquoise-ink text-white' : 'border-night/30'}`}>{on && <Icon name="check" size={16} />}</span>
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
