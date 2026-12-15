/**
 * Répétition espacée — implémentation de FSRS-4.5 (Free Spaced Repetition Scheduler),
 * algorithme documenté publiquement par Jarrett Ye et l'organisation open-spaced-repetition
 * (https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm), poids par défaut.
 *
 * Adaptations Parlivoa (documentées dans ARCHITECTURE.md) :
 * - Une note n'est jamais déduite d'un clic « facile » : elle vient du résultat de l'exercice.
 * - Les révisions répétées le même jour (court terme) ne gonflent pas la stabilité.
 * - Un oubli replanifie l'élément ~10 minutes plus tard dans la même séance.
 */

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export const W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246,
  1.587, 0.2272, 2.8755,
] as const;

const DECAY = -0.5;
const FACTOR = 19 / 81; // R(S,S) = 0.9
export const DAY = 86_400_000;
export const REQUEST_RETENTION = 0.9;
const MAX_INTERVAL_DAYS = 365;
const SHORT_TERM_MS = 12 * 3_600_000;
const RELEARN_MS = 10 * 60_000;

export interface SrsState {
  stability: number; // jours
  difficulty: number; // 1–10
  due: number; // timestamp ms
  lastReview: number | null;
  reps: number;
  lapses: number;
  state: 'new' | 'learning' | 'review';
}

export function newSrsState(now: number): SrsState {
  return { stability: 0, difficulty: 0, due: now, lastReview: null, reps: 0, lapses: 0, state: 'new' };
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

export function nextIntervalDays(stability: number, retention = REQUEST_RETENTION): number {
  const i = (stability / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
  return clamp(Math.round(i), 1, MAX_INTERVAL_DAYS);
}

const initStability = (g: Rating) => Math.max(W[g - 1]!, 0.1);
const initDifficulty = (g: Rating) => clamp(W[4] - (g - 3) * W[5], 1, 10);

function nextDifficulty(d: number, g: Rating): number {
  const dPrime = d - W[6] * (g - 3);
  return clamp(W[7] * initDifficulty(4) + (1 - W[7]) * dPrime, 1, 10);
}

function recallStability(d: number, s: number, r: number, g: Rating): number {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
}

function forgetStability(d: number, s: number, r: number): number {
  const sf = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
  return Math.min(sf, s); // un oubli ne peut pas augmenter la stabilité
}

export function review(prev: SrsState, g: Rating, now: number): SrsState {
  // Première rencontre
  if (prev.state === 'new' || prev.lastReview === null) {
    const s = initStability(g);
    const d = initDifficulty(g);
    const due = g === 1 ? now + RELEARN_MS : now + nextIntervalDays(s) * DAY;
    return {
      stability: s,
      difficulty: d,
      due,
      lastReview: now,
      reps: 1,
      lapses: g === 1 ? 1 : 0,
      state: g === 1 ? 'learning' : 'review',
    };
  }

  const elapsedMs = Math.max(0, now - prev.lastReview);
  // Court terme : même séance / même journée → pas de mise à jour de S et D.
  if (elapsedMs < SHORT_TERM_MS) {
    if (g === 1) return { ...prev, due: now + RELEARN_MS, state: 'learning', reps: prev.reps + 1 };
    return { ...prev, reps: prev.reps + 1, due: prev.state === 'learning' ? now + nextIntervalDays(prev.stability) * DAY : prev.due };
  }

  const elapsedDays = elapsedMs / DAY;
  const r = retrievability(elapsedDays, prev.stability);
  const d = nextDifficulty(prev.difficulty, g);
  if (g === 1) {
    const s = Math.max(0.1, forgetStability(prev.difficulty, prev.stability, r));
    return { stability: s, difficulty: d, due: now + RELEARN_MS, lastReview: now, reps: prev.reps + 1, lapses: prev.lapses + 1, state: 'learning' };
  }
  const s = recallStability(prev.difficulty, prev.stability, r, g);
  return {
    stability: s,
    difficulty: d,
    due: now + nextIntervalDays(s) * DAY,
    lastReview: now,
    reps: prev.reps + 1,
    lapses: prev.lapses,
    state: 'review',
  };
}

export function isDue(s: SrsState, now: number): boolean {
  return s.state !== 'new' && s.due <= now;
}
