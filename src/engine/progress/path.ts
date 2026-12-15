import { CHAPTERS, LESSONS_BY_ID } from '../../content';
import type { AppData } from './model';

export type NextStep = { kind: 'lesson'; id: string } | { kind: 'scene'; id: string } | { kind: 'done' };

/** Parcours ordonné du contenu disponible : leçon → scène associée → leçon suivante… */
export function pathSteps(): NextStep[] {
  const steps: NextStep[] = [];
  for (const c of CHAPTERS) {
    if (!c.available) continue;
    const ids = c.districts.flatMap((d) => d.lessonIds).sort((a, b) => (LESSONS_BY_ID.get(a)?.order ?? 0) - (LESSONS_BY_ID.get(b)?.order ?? 0));
    for (const id of ids) {
      steps.push({ kind: 'lesson', id });
      const sc = LESSONS_BY_ID.get(id)?.sceneId;
      if (sc) steps.push({ kind: 'scene', id: sc });
    }
  }
  return steps;
}

/** Prochaine étape recommandée (tient compte du test de positionnement, sans jamais bloquer). */
export function nextStep(d: AppData): NextStep {
  const steps = pathSteps();
  const rec = d.placement?.recommendedLessonId;
  const startIdx = rec ? Math.max(0, steps.findIndex((s) => s.kind === 'lesson' && s.id === rec)) : 0;
  const isDone = (s: NextStep) => (s.kind === 'lesson' ? !!d.lessons[s.id]?.completedAt : s.kind === 'scene' ? !!d.scenes[s.id]?.completedAt : true);
  const after = steps.slice(startIdx).find((s) => !isDone(s));
  if (after) return after;
  const before = steps.slice(0, startIdx).find((s) => !isDone(s));
  return before ?? { kind: 'done' };
}

export const stepPath = (s: NextStep) => (s.kind === 'lesson' ? `/lesson/${s.id}` : s.kind === 'scene' ? `/scene/${s.id}` : '/review');
