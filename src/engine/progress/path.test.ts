import { describe, expect, it } from 'vitest';
import { emptyData } from './model';
import { nextStep, pathSteps } from './path';

describe('parcours', () => {
  it('enchaîne leçons et scènes du chapitre 1 jusqu’à la fin', () => {
    const d = emptyData('t');
    expect(nextStep(d)).toEqual({ kind: 'lesson', id: 'l.c1.01' });
    for (const id of ['l.c1.01', 'l.c1.02', 'l.c1.03']) d.lessons[id] = { completedAt: 1, timesCompleted: 1, bestScore: 1, contentVersion: 1 };
    expect(nextStep(d)).toEqual({ kind: 'scene', id: 'sc.bakery.1' });
    d.scenes['sc.bakery.1'] = { completedAt: 1, timesCompleted: 1, unaided: false };
    expect(nextStep(d)).toEqual({ kind: 'lesson', id: 'l.c1.04' });
    d.lessons['l.c1.04'] = { completedAt: 1, timesCompleted: 1, bestScore: 1, contentVersion: 1 };
    expect(nextStep(d)).toEqual({ kind: 'scene', id: 'sc.cafe.1' });
    d.scenes['sc.cafe.1'] = { completedAt: 1, timesCompleted: 1, unaided: false };
    d.lessons['l.c1.05'] = { completedAt: 1, timesCompleted: 1, bestScore: 1, contentVersion: 1 };
    expect(nextStep(d)).toEqual({ kind: 'scene', id: 'sc.station.1' });
    d.scenes['sc.station.1'] = { completedAt: 1, timesCompleted: 1, unaided: false };
    expect(nextStep(d)).toEqual({ kind: 'done' });
  });
  it('respecte la recommandation du test de positionnement', () => {
    const d = emptyData('t');
    d.placement = { at: 1, scores: {}, recommendedLessonId: 'l.c1.02' };
    expect(nextStep(d)).toEqual({ kind: 'lesson', id: 'l.c1.02' });
  });
  it('ne contient que du contenu disponible', () => {
    // 5 leçons + 3 scènes principales (la variante de la boulangerie est proposée en fin de scène).
    expect(pathSteps().length).toBe(8);
  });
});
