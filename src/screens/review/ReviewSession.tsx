import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getData } from '../../storage/store';
import { dueItems } from '../../engine/progress/learning';
import { buildReviewSession } from '../../engine/review/generate';
import { recordAttempt } from '../../engine/progress/actions';
import { ExerciseView, type ExerciseResult } from '../exercise/ExerciseView';
import { Momo } from '../../art/Momo';
import { Button, Confetti, IconButton, ProgressBar } from '../../components/ui';
import { navigate, useRoute } from '../../app/router';
import { randomId } from '../../storage/db';

export default function ReviewSession() {
  const { t } = useTranslation();
  const route = useRoute();
  const all = route.includes('all=1');
  // La séance est figée au démarrage : les éléments révisés ne disparaissent pas en cours de route.
  const [sessionId] = useState(() => `rs.${randomId()}`);
  const exercises = useMemo(() => {
    const d = getData();
    const ids = all ? Object.values(d.knowledge).sort((a, b) => a.srs.stability - b.srs.stability).map((k) => k.id) : dueItems(d, Date.now());
    return buildReviewSession(ids, d.knowledge, Date.now() % 1000);
  }, [all]);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);

  if (!exercises.length)
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
        <Momo mood="rest" size={140} />
        <p className="text-lg">{t('review.none')}</p>
        <Button onClick={() => navigate('/review', { replace: true })}>{t('nav.back')}</Button>
      </div>
    );

  if (i >= exercises.length)
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center gap-3 bg-cream p-6 text-center">
        <Confetti />
        <Momo mood="celebrate" size={150} />
        <h1 className="font-display text-3xl font-extrabold">{t('review.sessionDone')}</h1>
        <p>{t('lesson.score', { ok, total: exercises.length })}</p>
        <Button onClick={() => navigate('/review', { replace: true })}>{t('common.done')}</Button>
      </div>
    );

  const ex = exercises[i]!;
  const onDone = (r: ExerciseResult) => {
    if (!r.skipped)
      recordAttempt({
        source: 'review',
        refId: sessionId,
        exerciseId: ex.id,
        exerciseType: r.selfAssessed ? 'self_assessment' : ex.type,
        knowledge: ex.knowledge,
        dimension: ex.dimension,
        skill: ex.skill,
        verdict: r.verdict,
        given: r.given,
        expected: r.expected,
        firstTry: true,
        selfAssessed: r.selfAssessed,
      });
    if (r.verdict !== 'wrong') setOk((n) => n + 1);
    setI(i + 1);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="flex items-center gap-3 px-3 pb-2 pt-[calc(var(--safe-top)+8px)]">
        <IconButton icon="close" label={t('nav.close')} onClick={() => navigate('/review')} />
        <div className="flex-1">
          <ProgressBar value={i / exercises.length} label={t('lesson.progress')} />
        </div>
        <span className="text-sm font-semibold">
          {i + 1}/{exercises.length}
        </span>
      </header>
      <main className="flex flex-1 flex-col px-4 pb-safe">
        <ExerciseView key={ex.id + i} ex={ex} onDone={onDone} attemptKey={i} />
      </main>
    </div>
  );
}
