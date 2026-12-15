import { describe, expect, it } from 'vitest';
import { applyAttempt, completeLesson, completeScene, cefrEstimate, errorNotebook, explorerLevel, isMastered, skillEstimates, totals, weekActivity } from './learning';
import { emptyData, type Attempt } from './model';
import { mergeData, parseImport, toExport } from '../sync/merge';
import { DAY } from '../srs/fsrs';

const T0 = Date.UTC(2026, 11, 7, 10); // lundi
let n = 0;
const att = (p: Partial<Attempt>): Attempt => ({
  id: `a${n++}`,
  at: T0,
  source: 'lesson',
  refId: 'l.c1.01',
  exerciseId: 'ex.1',
  exerciseType: 'picture_choice',
  knowledge: ['v.bonjour'],
  dimension: 'recognition',
  skill: 'vocabulary',
  verdict: 'correct',
  firstTry: true,
  ...p,
});

describe('progression et récompenses', () => {
  it('une tentative met à jour la connaissance et donne de l’XP une seule fois par exercice et par jour', () => {
    let d = emptyData('dev');
    d = applyAttempt(d, att({})).data;
    d = applyAttempt(d, att({ at: T0 + 60_000 })).data; // même exercice, même jour
    expect(d.knowledge['v.bonjour']!.attempts).toBe(2);
    expect(totals(d).xp).toBe(5);
    expect(d.trophies['trophy.first-word']).toBe(T0);
  });

  it('les erreurs ne retirent rien et n’empêchent rien', () => {
    let d = emptyData('dev');
    d = applyAttempt(d, att({ verdict: 'correct' })).data;
    const before = totals(d);
    d = applyAttempt(d, att({ verdict: 'wrong', exerciseId: 'ex.2' })).data;
    expect(totals(d)).toEqual(before);
    expect(d.knowledge['v.bonjour']!.errors).toBe(1);
  });

  it('première fin de leçon récompensée une seule fois (idempotent)', () => {
    let d = emptyData('dev');
    d = completeLesson(d, 'l.c1.01', 0.8, 1, T0).data;
    const first = totals(d);
    d = completeLesson(d, 'l.c1.01', 0.9, 1, T0 + 1000).data;
    expect(totals(d).xp).toBe(first.xp + 10); // bonus de révision du jour seulement
    d = completeLesson(d, 'l.c1.01', 0.9, 1, T0 + 2000).data;
    expect(totals(d).xp).toBe(first.xp + 10);
    expect(d.lessons['l.c1.01']).toMatchObject({ timesCompleted: 3, bestScore: 0.9, completedAt: T0 });
  });

  it('conversation sans aide : trophée et bonus', () => {
    const r = completeScene(emptyData('dev'), 'sc.bakery.1', { xp: 50, shards: 15 }, true, T0);
    expect(r.newTrophies).toContain('trophy.unaided-conversation');
    expect(totals(r.data)).toEqual({ xp: 70, shards: 25 });
  });

  it('révision réussie après plusieurs jours : récompense de rétention', () => {
    let d = applyAttempt(emptyData('dev'), att({})).data;
    const r = applyAttempt(d, att({ at: T0 + 4 * DAY, exerciseId: 'ex.9' }));
    expect(r.newTrophies).toContain('trophy.retention');
    d = r.data;
    expect(d.ledger.some((e) => e.reason === 'retention')).toBe(true);
  });

  it('un mot n’est pas maîtrisé après une seule bonne réponse', () => {
    const d = applyAttempt(emptyData('dev'), att({})).data;
    expect(isMastered(d.knowledge['v.bonjour']!)).toBe(false);
  });

  it('l’XP ne fait pas monter le niveau de langue (deux systèmes indépendants)', () => {
    let d = emptyData('dev');
    for (let i = 0; i < 100; i++) d = completeLesson(d, `l.fake.${i}`, 1, 1, T0).data;
    expect(explorerLevel(totals(d).xp).level).toBeGreaterThan(5);
    expect(cefrEstimate(d, ['l.c1.01'], ['v.bonjour'])).toBeNull();
    expect(skillEstimates(d).vocabulary).toBeNull(); // « Évaluation insuffisante »
  });

  it('statistiques de compétence uniquement avec assez de données réelles', () => {
    let d = emptyData('dev');
    for (let i = 0; i < 8; i++) d = applyAttempt(d, att({ exerciseId: `e${i}`, verdict: i < 6 ? 'correct' : 'wrong' })).data;
    expect(skillEstimates(d).vocabulary).toMatchObject({ rate: 0.75, n: 8 });
    expect(skillEstimates(d).listening).toBeNull();
  });

  it('régularité souple : jours actifs dans la semaine', () => {
    let d = emptyData('dev');
    d = applyAttempt(d, att({})).data;
    d = applyAttempt(d, att({ at: T0 + DAY, exerciseId: 'x' })).data;
    expect(weekActivity(d, T0 + 2 * DAY).activeDays).toBe(2);
  });

  it('carnet des erreurs : regroupe et marque comme résolu après deux réussites', () => {
    let d = emptyData('dev');
    d = applyAttempt(d, att({ verdict: 'wrong', given: 'bonsoir', expected: 'bonjour' })).data;
    d = applyAttempt(d, att({ verdict: 'wrong', at: T0 + 10 })).data;
    expect(errorNotebook(d)[0]).toMatchObject({ id: 'v.bonjour', count: 2, resolved: false });
    d = applyAttempt(d, att({ at: T0 + 20 })).data;
    d = applyAttempt(d, att({ at: T0 + 30 })).data;
    expect(errorNotebook(d)[0]!.resolved).toBe(true);
  });
});

describe('synchronisation / import', () => {
  it('fusionner deux fois la même donnée ne double pas les récompenses', () => {
    const a = completeLesson(emptyData('A'), 'l.c1.01', 1, 1, T0).data;
    const b = completeScene(a, 'sc.bakery.1', { xp: 50, shards: 15 }, false, T0 + 5).data;
    const merged = mergeData(mergeData(a, b), b);
    expect(merged.ledger).toHaveLength(b.ledger.length);
    expect(totals(merged)).toEqual(totals(b));
  });

  it('conflit sur une connaissance : la révision la plus récente gagne', () => {
    const a = applyAttempt(emptyData('A'), att({ verdict: 'wrong' })).data;
    const b = applyAttempt(emptyData('B'), att({ id: 'zz', at: T0 + DAY, verdict: 'correct' })).data;
    const m = mergeData(a, b);
    expect(m.knowledge['v.bonjour']!.srs.lastReview).toBe(T0 + DAY);
    expect(m.attempts).toHaveLength(2);
  });

  it('export puis import : aller-retour fidèle ; fichier invalide refusé', () => {
    const d = completeLesson(emptyData('A'), 'l.c1.01', 1, 1, T0).data;
    const back = parseImport(JSON.stringify(toExport(d, T0)));
    expect(back.lessons).toEqual(d.lessons);
    expect(() => parseImport('{"format":"autre"}')).toThrow('invalid-format');
    expect(() => parseImport('pas du json')).toThrow('invalid-json');
  });
});
