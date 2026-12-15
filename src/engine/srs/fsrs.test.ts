import { describe, expect, it } from 'vitest';
import { DAY, newSrsState, nextIntervalDays, retrievability, review, isDue } from './fsrs';

const T0 = Date.UTC(2026, 0, 1);

describe('FSRS-4.5', () => {
  it('R(S,S) ≈ 0.9 et intervalle = S pour une rétention de 90 %', () => {
    expect(retrievability(10, 10)).toBeCloseTo(0.9, 5);
    expect(nextIntervalDays(10)).toBe(10);
  });

  it('première bonne réponse : stabilité initiale du poids par défaut', () => {
    const s = review(newSrsState(T0), 3, T0);
    expect(s.stability).toBeCloseTo(3.7145, 4);
    expect(s.state).toBe('review');
    expect(s.due).toBe(T0 + 4 * DAY);
  });

  it('oubli à la première rencontre : à revoir dans la séance', () => {
    const s = review(newSrsState(T0), 1, T0);
    expect(s.state).toBe('learning');
    expect(s.due - T0).toBeLessThan(DAY);
    expect(s.lapses).toBe(1);
  });

  it('les intervalles augmentent avec les révisions réussies espacées', () => {
    let s = review(newSrsState(T0), 3, T0);
    const intervals: number[] = [];
    let now = T0;
    for (let i = 0; i < 4; i++) {
      now = s.due;
      const prevDue = s.due;
      s = review(s, 3, now);
      intervals.push((s.due - prevDue) / DAY);
    }
    for (let i = 1; i < intervals.length; i++) expect(intervals[i]!).toBeGreaterThan(intervals[i - 1]!);
  });

  it('un mot n’est pas acquis après une seule bonne réponse répétée le même jour', () => {
    let s = review(newSrsState(T0), 3, T0);
    const s1 = s.stability;
    for (let i = 1; i <= 5; i++) s = review(s, 3, T0 + i * 60_000);
    expect(s.stability).toBe(s1);
  });

  it('un oubli après plusieurs jours réduit la stabilité et compte une erreur', () => {
    let s = review(newSrsState(T0), 3, T0);
    s = review(s, 3, s.due);
    const before = s.stability;
    const lapsed = review(s, 1, s.due + 2 * DAY);
    expect(lapsed.stability).toBeLessThan(before);
    expect(lapsed.lapses).toBe(1);
    expect(isDue(lapsed, lapsed.due)).toBe(true);
  });

  it('« difficile » donne un intervalle plus court que « bien »', () => {
    const base = review(review(newSrsState(T0), 3, T0), 3, T0 + 4 * DAY);
    const hard = review(base, 2, base.due);
    const good = review(base, 3, base.due);
    expect(hard.due).toBeLessThan(good.due);
  });
});
