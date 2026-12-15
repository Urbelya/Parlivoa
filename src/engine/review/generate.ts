/**
 * Génération des exercices de révision à partir des éléments dus (FSRS).
 * Varie les formats : on alterne reconnaissance, écoute, rappel et écriture,
 * en privilégiant la dimension la moins réussie de chaque élément.
 */
import { LESSONS, VOCAB, VOCAB_BY_ID, type Exercise, type MasteryDimension } from '../../content';
import { shuffle } from '../exercises/check';
import type { KnowledgeRecord } from '../progress/model';

const ORDER: MasteryDimension[] = ['recognition', 'listening', 'recall', 'writing', 'context', 'speaking'];

function weakest(k: KnowledgeRecord | undefined, allowed: MasteryDimension[]): MasteryDimension {
  const score = (d: MasteryDimension) => {
    const v = k?.dims[d];
    return v ? v.ok - v.ko * 1.5 : -0.5; // jamais testé : priorité moyenne
  };
  return [...allowed].sort((a, b) => score(a) - score(b) || ORDER.indexOf(a) - ORDER.indexOf(b))[0]!;
}

function distractors(id: string, n: number, seed: number, needImage = false): string[] {
  const v = VOCAB_BY_ID.get(id)!;
  const base = VOCAB.filter((x) => x.id !== id && x.fr !== v.fr && (!needImage || x.image));
  const same = base.filter((x) => x.tags.some((t) => v.tags.includes(t)));
  const pool = same.length >= n ? same : base;
  return shuffle(pool, seed).slice(0, n).map((x) => x.id);
}

/** Exercice de révision pour un élément de vocabulaire. */
export function vocabExercise(id: string, k: KnowledgeRecord | undefined, seed: number): Exercise | null {
  const v = VOCAB_BY_ID.get(id);
  if (!v) return null;
  const allowed: MasteryDimension[] = ['recognition', 'listening', 'recall', 'writing'];
  if (!v.image) allowed.shift(); // reconnaissance par l'image seulement si une illustration existe
  const dim = weakest(k, allowed);
  const base: { id: string; knowledge: string[]; dimension: MasteryDimension } = { id: `rev.${id}.${dim}`, knowledge: [id], dimension: dim };
  switch (dim) {
    case 'recognition':
      return { ...base, type: 'picture_choice', target: id, options: shuffle([id, ...distractors(id, 2, seed, true)], seed + 1), skill: 'vocabulary' };
    case 'listening': {
      const opts = [v.fr, ...distractors(id, 2, seed).map((d) => VOCAB_BY_ID.get(d)!.fr)];
      return { ...base, type: 'listen_choice', audio: v.fr, options: shuffle(opts, seed + 2), answer: v.fr, skill: 'listening' };
    }
    case 'recall':
    case 'writing':
    default:
      return { ...base, dimension: 'writing', type: 'translate_to_fr', source: v.tr, accepted: [v.fr.replace(/[.!?]$/, '').trim(), v.fr], skill: 'writing' };
  }
}

/** Exercice de leçon existant qui teste cet élément (pour les notions de grammaire). */
function lessonExercise(id: string, seed: number): Exercise | null {
  const list = LESSONS.flatMap((l) => l.exercises).filter((e) => e.knowledge.includes(id) && e.type !== 'repeat' && e.type !== 'match_pairs');
  if (!list.length) return null;
  return list[Math.abs(seed) % list.length]!;
}

export function buildReviewSession(ids: string[], knowledge: Record<string, KnowledgeRecord>, seed: number, max = 12): Exercise[] {
  const out: Exercise[] = [];
  const seen = new Set<string>();
  for (const [i, id] of ids.slice(0, max).entries()) {
    const ex = (VOCAB_BY_ID.has(id) ? vocabExercise(id, knowledge[id], seed + i * 7) : null) ?? lessonExercise(id, seed + i);
    if (ex && !seen.has(ex.id)) {
      seen.add(ex.id);
      out.push(ex);
    }
  }
  return out;
}
