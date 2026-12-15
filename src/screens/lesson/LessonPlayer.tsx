/**
 * Lecteur de leçon : introduction illustrée → découverte du vocabulaire → explication dans la langue
 * de l'apprenant → exercices (reconnaissance → production) → bilan et programmation des révisions.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LESSONS, LESSONS_BY_ID, NOTES_BY_ID, vocab, type Exercise, type Lesson, type VocabItem } from '../../content';
import { Momo } from '../../art/Momo';
import { Illustration } from '../../art/props/Illustration';
import { SettingBackdrop } from '../../art/scenes/SettingBackdrop';
import { Button, Confetti, IconButton, ProgressBar, SpeakButton, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';
import { ExerciseView, type ExerciseResult } from '../exercise/ExerciseView';
import { finishLesson, recordAttempt } from '../../engine/progress/actions';
import { useData } from '../../storage/store';
import { sfx } from '../../audio/sfx';

type Phase = 'intro' | 'discover' | 'explain' | 'practice' | 'summary';

export default function LessonPlayer({ id }: { id: string }) {
  const lesson = LESSONS_BY_ID.get(id);
  const { t } = useTranslation();
  if (!lesson)
    return (
      <div className="p-6">
        <p>404</p>
        <Button onClick={() => navigate('/adventure')}>{t('lesson.backToMap')}</Button>
      </div>
    );
  return <LessonInner lesson={lesson} key={lesson.id} />;
}

function LessonInner({ lesson }: { lesson: Lesson }) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>('intro');
  const [cardIdx, setCardIdx] = useState(0);
  const [queue, setQueue] = useState<{ ex: Exercise; retry: boolean }[]>(() => lesson.exercises.map((ex) => ({ ex, retry: false })));
  const [qi, setQi] = useState(0);
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [summary, setSummary] = useState<{ xp: number; shards: number; trophies: string[] } | null>(null);
  const celebrations = useData((d) => d.settings.celebrations);

  // Cartes de découverte : les nombres sont regroupés dans une grille interactive.
  const cards = useMemo(() => {
    const items = lesson.vocab.map(vocab);
    const nums = items.filter((v) => v.tags.includes('numbers'));
    const others = items.filter((v) => !v.tags.includes('numbers'));
    return [...others.map((v) => ({ kind: 'word' as const, v })), ...(nums.length ? [{ kind: 'numbers' as const, items: nums }] : [])];
  }, [lesson]);

  const quit = () => {
    if (phase === 'summary' || phase === 'intro' || confirm(t('lesson.quitConfirm'))) navigate('/adventure');
  };

  const onResult = (r: ExerciseResult) => {
    const item = queue[qi]!;
    if (!r.skipped) {
      recordAttempt({
        source: 'lesson',
        refId: lesson.id,
        exerciseId: item.ex.id,
        exerciseType: item.ex.type,
        knowledge: item.ex.knowledge,
        dimension: item.ex.dimension,
        skill: item.ex.skill,
        verdict: r.verdict,
        given: r.given,
        expected: r.expected,
        firstTry: !item.retry,
        selfAssessed: r.selfAssessed,
      });
      if (!item.retry) setFirstTry((f) => ({ ...f, [item.ex.id]: r.verdict !== 'wrong' }));
    }
    let q = queue;
    // Une erreur → l'exercice revient une fois à la fin (sans pénalité).
    if (r.verdict === 'wrong' && !item.retry && !r.selfAssessed) q = [...queue, { ex: item.ex, retry: true }];
    setQueue(q);
    if (qi + 1 >= q.length) {
      const scored = lesson.exercises.filter((e) => e.type !== 'repeat');
      const ok = scored.filter((e) => (e.id === item.ex.id && !item.retry ? r.verdict !== 'wrong' : firstTry[e.id])).length;
      const res = finishLesson(lesson.id, ok / scored.length, lesson.version);
      setSummary(res);
      if (celebrations) sfx.celebrate();
      setPhase('summary');
    } else setQi(qi + 1);
  };

  const progress = phase === 'intro' ? 0 : phase === 'discover' ? 0.1 + 0.2 * (cardIdx / cards.length) : phase === 'explain' ? 0.32 : phase === 'practice' ? 0.35 + 0.65 * (qi / queue.length) : 1;

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-cream px-3 pb-2 pt-[calc(var(--safe-top)+8px)]">
        <IconButton icon="close" label={t('lesson.quit')} onClick={quit} />
        <div className="flex-1">
          <ProgressBar value={progress} label={t('lesson.progress')} />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-safe">
        {phase === 'intro' && (
          <section className="flex flex-1 flex-col anim-pop">
            <div className="relative -mx-4 h-56 overflow-hidden">
              <SettingBackdrop setting={lesson.intro.setting} />
              <div className="absolute bottom-0 left-3">
                <Momo mood="explain" size={110} />
              </div>
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold" lang="fr">
              {lesson.title.fr}
            </h1>
            <TrText tr={lesson.title.tr} as="p" className="text-lg text-night/75" />
            <div className="mt-4 rounded-2xl bg-white p-4 shadow-soft">
              <TrText tr={lesson.intro.momo} as="p" className="text-lg" />
            </div>
            <h2 className="mt-5 font-semibold">{t('lesson.objectives')}</h2>
            <ul className="mt-2 space-y-2">
              {lesson.objectives.map((o) => (
                <li key={o.fr} className="flex gap-2">
                  <Icon name="check" className="mt-1 shrink-0 text-success" />
                  <span>
                    <TrText tr={o.tr} />
                    <span className="block text-sm text-night/60" lang="fr">
                      {o.fr}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <Button block onClick={() => setPhase('discover')}>
                {t('common.start')} · {t('common.minutes', { count: lesson.minutes })}
              </Button>
            </div>
          </section>
        )}

        {phase === 'discover' && (
          <section className="flex flex-1 flex-col" aria-roledescription="carousel">
            <p className="mb-2 font-semibold text-turquoise-ink">
              {t('lesson.discover')} · {t('lesson.wordOf', { n: cardIdx + 1, total: cards.length })}
            </p>
            {(() => {
              const c = cards[cardIdx]!;
              return c.kind === 'word' ? <WordCard v={c.v} key={c.v.id} /> : <NumbersCard items={c.items} />;
            })()}
            <div className="mt-auto flex gap-3 pt-6">
              <Button variant="secondary" disabled={cardIdx === 0} onClick={() => setCardIdx(cardIdx - 1)} aria-label={t('nav.back')}>
                <Icon name="back" />
              </Button>
              <Button block onClick={() => (cardIdx + 1 < cards.length ? setCardIdx(cardIdx + 1) : setPhase('explain'))}>
                {t('common.next')}
              </Button>
            </div>
          </section>
        )}

        {phase === 'explain' && (
          <section className="flex flex-1 flex-col anim-pop">
            <p className="mb-2 font-semibold text-turquoise-ink">{t('lesson.explanation')}</p>
            <div className="space-y-4">
              {lesson.notes.map((nid) => (
                <NoteCard key={nid} id={nid} />
              ))}
            </div>
            <div className="mt-auto pt-6">
              <Button block onClick={() => setPhase('practice')}>
                {t('lesson.practice')}
              </Button>
            </div>
          </section>
        )}

        {phase === 'practice' && queue[qi] && (
          <section className="flex flex-1 flex-col pt-2" key={`${queue[qi]!.ex.id}-${qi}`}>
            {queue[qi]!.retry && <p className="mb-2 inline-block self-start rounded-full bg-sky px-3 py-1 text-sm font-semibold">{t('lesson.retryLater')}</p>}
            <ExerciseView ex={queue[qi]!.ex} onDone={onResult} attemptKey={qi} />
          </section>
        )}

        {phase === 'summary' && summary && (
          <section className="relative flex flex-1 flex-col items-center pt-6 text-center anim-pop">
            {celebrations && <Confetti />}
            <Momo mood="celebrate" size={160} />
            <h1 className="mt-2 font-display text-3xl font-extrabold">{t('lesson.summaryTitle')}</h1>
            <p className="mt-2 text-lg">
              {t('lesson.score', {
                ok: lesson.exercises.filter((e) => e.type !== 'repeat' && firstTry[e.id]).length,
                total: lesson.exercises.filter((e) => e.type !== 'repeat').length,
              })}
            </p>
            <p className="mt-1 font-semibold text-turquoise-ink">{t('scene.xpEarned', { xp: summary.xp, shards: summary.shards })}</p>
            <p className="mt-1 text-night/75">{t('lesson.scheduled', { count: new Set(lesson.exercises.flatMap((e) => e.knowledge)).size })}</p>
            {summary.trophies.length > 0 && (
              <ul className="mt-4 flex flex-wrap justify-center gap-2">
                {summary.trophies.map((tr) => (
                  <li key={tr} className="flex items-center gap-1 rounded-full bg-gold/40 px-3 py-1 font-semibold">
                    <Icon name="trophy" size={18} /> {t(`trophy.${tr}.name`)}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto w-full space-y-3 pt-8">
              {lesson.sceneId ? (
                <>
                  <p className="font-semibold">{t('lesson.sceneUnlocked')}</p>
                  <Button block icon="play" onClick={() => navigate(`/scene/${lesson.sceneId}`)}>
                    {t('lesson.playScene')}
                  </Button>
                </>
              ) : (
                (() => {
                  const next = LESSONS.find((l) => l.order === lesson.order + 1);
                  return next ? (
                    <Button block onClick={() => navigate(`/lesson/${next.id}`)}>
                      {t('common.continue')} : <span lang="fr">{next.title.fr}</span>
                    </Button>
                  ) : null;
                })()
              )}
              <Button block variant="secondary" onClick={() => navigate('/adventure')}>
                {t('lesson.backToMap')}
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function WordCard({ v }: { v: VocabItem }) {
  const { t } = useTranslation();
  return (
    <article className="rounded-3xl bg-white p-5 shadow-soft anim-pop">
      <div className="flex justify-center">
        <Illustration name={v.image ?? ''} size={140} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <SpeakButton text={v.fr} size="lg" />
        <SpeakButton text={v.fr} slow />
        <div className="min-w-0">
          <p className="font-display text-3xl font-extrabold leading-tight" lang="fr">
            {v.fr}
          </p>
          {v.gender && (
            <p className="text-sm text-night/65">
              {t(`lesson.gender.${v.gender}`)}
              {v.plural && ` · ${t('lesson.plural')} : `}
              {v.plural && <span lang="fr">{v.plural}</span>}
            </p>
          )}
        </div>
      </div>
      <TrText tr={v.tr} as="p" className="mt-3 text-xl font-semibold" />
      {v.sayItLike && (
        <p className="mt-2 text-sm text-night/70">
          {t('lesson.sayItLike')} <span lang="fr">« {v.sayItLike} »</span>
        </p>
      )}
      {v.examples?.length ? (
        <div className="mt-4 space-y-2 border-t border-night/10 pt-3">
          {v.examples.map((e) => (
            <div key={e.fr} className="flex items-start gap-2">
              <SpeakButton text={e.fr} size="sm" />
              <div>
                <p className="font-semibold" lang="fr">
                  {e.fr}
                </p>
                <TrText tr={e.tr} as="p" className="text-sm text-night/75" />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function NumbersCard({ items }: { items: VocabItem[] }) {
  return (
    <article className="rounded-3xl bg-white p-4 shadow-soft anim-pop">
      <div className="grid grid-cols-3 gap-2">
        {items.map((v) => (
          <SpeakTile key={v.id} v={v} />
        ))}
      </div>
    </article>
  );
}

function SpeakTile({ v }: { v: VocabItem }) {
  return (
    <button
      type="button"
      onClick={() => void import('../../audio/speech').then((m) => m.speak(v.fr))}
      className="flex flex-col items-center rounded-2xl border-2 border-night/10 p-2 active:scale-95"
    >
      <Illustration name={v.image ?? ''} size={56} />
      <span className="font-display text-lg font-extrabold" lang="fr">
        {v.fr}
      </span>
      <TrText tr={v.tr} className="text-xs text-night/70" showStatus={false} />
    </button>
  );
}

function NoteCard({ id }: { id: string }) {
  const { t } = useTranslation();
  const n = NOTES_BY_ID.get(id);
  const [showFr, setShowFr] = useState(false);
  if (!n) return null;
  return (
    <article className="rounded-3xl bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <Momo mood="explain" size={56} />
        <div className="min-w-0">
          <h2 className="font-display text-xl font-extrabold" lang="fr">
            {n.title.fr}
          </h2>
          <TrText tr={n.title.tr} className="text-night/75" />
        </div>
      </div>
      <TrText tr={n.body} as="p" className="mt-3 text-lg" />
      <button type="button" onClick={() => setShowFr(!showFr)} className="mt-1 min-h-11 text-sm font-semibold underline" aria-expanded={showFr}>
        Français
      </button>
      {showFr && (
        <p className="text-night/75" lang="fr">
          {n.body.fr}
        </p>
      )}
      <div className="mt-2 space-y-2">
        {n.examples.map((e) => (
          <div key={e.fr} className="flex items-start gap-2 rounded-xl bg-cream p-2">
            <SpeakButton text={e.fr} size="sm" />
            <div>
              <p className="font-semibold" lang="fr">
                {e.fr}
              </p>
              <TrText tr={e.tr} as="p" className="text-sm text-night/75" />
            </div>
          </div>
        ))}
      </div>
      {n.contrast && (
        <div className="mt-3 rounded-xl border-l-4 border-orange bg-orange-light/60 p-3">
          <p className="text-sm font-semibold">{t('lesson.contrast')}</p>
          <TrText tr={n.contrast} as="p" />
        </div>
      )}
    </article>
  );
}
