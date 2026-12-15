import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LESSONS_BY_ID, VOCAB_BY_ID } from '../../content';
import type { Skill } from '../../content/types';
import { setData } from '../../storage/store';
import { speak } from '../../audio/speech';
import { shuffle } from '../../engine/exercises/check';
import { Momo } from '../../art/Momo';
import { Button, IconButton, ProgressBar, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';
import type { PlacementResult } from '../../engine/progress/model';

/** Questions graduées : `level` = leçon dont la question vérifie les acquis. Aucune note affichée. */
interface Q {
  id: string;
  level: 1 | 2 | 3;
  skill: Skill;
  kind: 'listen' | 'read';
  /** Phrase française écoutée (listen) ou lue (read). */
  fr: string;
  /** Réponse : id de vocabulaire dont la traduction est la bonne. */
  answer: string;
  distractors: string[];
}

const ALL_QUESTIONS: Q[] = [
  { id: 'p1', level: 1, skill: 'listening', kind: 'listen', fr: 'Bonjour', answer: 'v.bonjour', distractors: ['v.merci', 'v.au-revoir'] },
  { id: 'p2', level: 1, skill: 'reading', kind: 'read', fr: 'Merci', answer: 'v.merci', distractors: ['v.pardon', 'v.bonsoir'] },
  { id: 'p3', level: 1, skill: 'vocabulary', kind: 'read', fr: 'Je ne comprends pas.', answer: 'v.je-ne-comprends-pas', distractors: ['v.au-revoir', 'v.bonjour'] },
  { id: 'p4', level: 2, skill: 'listening', kind: 'listen', fr: 'Comment vous appelez-vous ?', answer: 'v.comment-vous-appelez-vous', distractors: ['v.c-est-combien', 'v.je-ne-comprends-pas'] },
  { id: 'p5', level: 2, skill: 'reading', kind: 'read', fr: 'Je viens du Népal.', answer: 'v.je-viens-de', distractors: ['v.je-m-appelle', 'v.enchante'] },
  { id: 'p6', level: 2, skill: 'listening', kind: 'listen', fr: 'sept', answer: 'v.n7', distractors: ['v.n6', 'v.n10'] },
  { id: 'p7', level: 3, skill: 'reading', kind: 'read', fr: 'Je voudrais une baguette.', answer: 'v.je-voudrais', distractors: ['v.c-est-tout', 'v.merci'] },
  { id: 'p8', level: 3, skill: 'listening', kind: 'listen', fr: 'C’est combien ?', answer: 'v.c-est-combien', distractors: ['v.c-est-tout', 'v.comment-vous-appelez-vous'] },
  { id: 'p9', level: 3, skill: 'vocabulary', kind: 'read', fr: 'un croissant', answer: 'v.croissant', distractors: ['v.baguette', 'v.pain-chocolat'] },
];
const QUESTIONS = ALL_QUESTIONS.filter((q) => [q.answer, ...q.distractors].every((id) => VOCAB_BY_ID.has(id)));

/** Recommandation : on saute une leçon seulement si ses questions sont toutes réussies (prudence). */
export function recommend(answers: Record<string, boolean>): string {
  const levelOk = (lv: number) => QUESTIONS.filter((q) => q.level === lv).every((q) => answers[q.id]);
  if (levelOk(1) && levelOk(2)) return 'l.c1.03';
  if (levelOk(1)) return 'l.c1.02';
  return 'l.c1.01';
}

export default function Placement() {
  const { t } = useTranslation();
  const [i, setI] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const q = QUESTIONS[i];
  const options = useMemo(() => (q ? shuffle([q.answer, ...q.distractors], i * 13 + 5) : []), [q, i]);

  const answer = (id: string | null) => {
    const next = { ...answers, [q!.id]: id === q!.answer };
    setAnswers(next);
    if (i + 1 < QUESTIONS.length) {
      setI(i + 1);
      const nq = QUESTIONS[i + 1]!;
      if (nq.kind === 'listen') setTimeout(() => void speak(nq.fr), 300);
    } else {
      const scores: PlacementResult['scores'] = {};
      for (const qq of QUESTIONS) {
        const s = (scores[qq.skill] ??= { ok: 0, total: 0 });
        s.total++;
        if (next[qq.id]) s.ok++;
      }
      setData((d) => ({ ...d, placement: { at: Date.now(), scores, recommendedLessonId: recommend(next) } }));
      setI(QUESTIONS.length);
    }
  };

  if (i < 0)
    return (
      <Shell onClose={() => navigate('/', { replace: true })}>
        <Momo mood="think" size={140} className="mx-auto" />
        <h1 className="mt-3 text-center font-display text-3xl font-extrabold">{t('placement.title')}</h1>
        <p className="mt-2 text-center">{t('placement.intro')}</p>
        <Button block className="mt-auto" onClick={() => { setI(0); if (QUESTIONS[0]!.kind === 'listen') void speak(QUESTIONS[0]!.fr); }}>
          {t('common.start')}
        </Button>
      </Shell>
    );

  if (!q) {
    const rec = LESSONS_BY_ID.get(recommend(answers))!;
    return (
      <Shell onClose={() => navigate('/', { replace: true })}>
        <Momo mood="success" size={140} className="mx-auto" />
        <h1 className="mt-3 text-center font-display text-3xl font-extrabold">{t('placement.resultTitle')}</h1>
        <p className="mt-2 text-center">{t('placement.resultBody')}</p>
        <p className="mt-4 font-semibold">{t('placement.startAt')}</p>
        <div className="mt-2 rounded-2xl bg-white p-4 shadow-soft">
          <p className="font-display text-xl font-extrabold" lang="fr">
            {rec.title.fr}
          </p>
          <TrText tr={rec.title.tr} as="p" />
        </div>
        <Button block className="mt-auto" onClick={() => navigate(`/lesson/${rec.id}`, { replace: true })}>
          {t('onboarding.pathStart')}
        </Button>
      </Shell>
    );
  }

  return (
    <Shell onClose={() => navigate('/', { replace: true })} progress={i / QUESTIONS.length}>
      <p className="text-sm text-night/60">{t('placement.question', { n: i + 1, total: QUESTIONS.length })}</p>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft">
        {q.kind === 'listen' ? (
          <button type="button" onClick={() => void speak(q.fr)} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-turquoise-ink text-white" aria-label={t('common.listen')}>
            <Icon name="speaker" size={36} />
          </button>
        ) : (
          <p className="font-display text-2xl font-extrabold" lang="fr">
            {q.fr}
          </p>
        )}
      </div>
      <div className="mt-4 space-y-2">
        {options.map((id) => (
          <button key={id} type="button" onClick={() => answer(id)} className="min-h-14 w-full rounded-2xl border-2 border-night/10 bg-white px-4 text-left">
            <TrText tr={VOCAB_BY_ID.get(id)!.tr} showStatus={false} />
          </button>
        ))}
        <button type="button" onClick={() => answer(null)} className="min-h-14 w-full rounded-2xl bg-night/5 px-4 text-left font-semibold">
          {t('placement.dontKnow')}
        </button>
      </div>
    </Shell>
  );
}

function Shell({ children, onClose, progress }: { children: React.ReactNode; onClose: () => void; progress?: number }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh flex-col bg-cream px-4 pb-safe pt-[calc(var(--safe-top)+8px)]">
      <header className="flex items-center gap-3">
        <IconButton icon="close" label={t('nav.close')} onClick={onClose} />
        {progress !== undefined && (
          <div className="flex-1">
            <ProgressBar value={progress} label={t('placement.title')} />
          </div>
        )}
      </header>
      <main className="mx-auto mt-4 flex w-full max-w-xl flex-1 flex-col pb-4">{children}</main>
    </div>
  );
}
