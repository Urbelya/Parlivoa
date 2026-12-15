/**
 * Correction locale des réponses — aucune IA, aucun réseau.
 *
 * Principes pédagogiques :
 * - Les majuscules, la ponctuation, les espaces et le type d'apostrophe ne comptent jamais.
 * - Un accent oublié ou une petite faute de frappe = erreur MINEURE (réponse acceptée, signalée).
 * - Une faute qui change le mot en un AUTRE mot connu (ex. « bonsoir » ↔ « bonjour ») = erreur.
 * - Plusieurs formulations correctes sont acceptées (liste `accepted`).
 */

export type Verdict = 'correct' | 'minor' | 'wrong';
export type MinorKind = 'accent' | 'typo' | 'punctuation';

export interface CheckResult {
  verdict: Verdict;
  /** Réponse attendue la plus proche, à afficher en correction. */
  expected: string;
  minor?: MinorKind;
}

const APOSTROPHES = /[’‘`´ʼ]/g;
const PUNCT = /[.,!?;:«»"()…\-–—]/g;

/** Normalisation « douce » : garde les accents. */
export function normalize(s: string): string {
  return s
    .normalize('NFC')
    .replace(APOSTROPHES, "'")
    .replace(PUNCT, ' ')
    .replace(/\s*'\s*/g, "'")
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalisation « dure » : retire aussi les accents et les cédilles. */
export function stripAccents(s: string): string {
  return normalize(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = cur;
  }
  return prev[b.length]!;
}

export interface CheckOptions {
  /** Mots/expressions qui existent : une faute qui y mène n'est PAS une faute de frappe. */
  lexicon?: string[];
  /** Si l'exercice porte précisément sur l'orthographe/accents, les accents deviennent obligatoires. */
  strictAccents?: boolean;
}

export function checkAnswer(given: string, accepted: string[], opts: CheckOptions = {}): CheckResult {
  const g = normalize(given);
  const first = accepted[0] ?? '';
  if (!g) return { verdict: 'wrong', expected: first };

  for (const a of accepted) {
    if (normalize(a) === g) return { verdict: 'correct', expected: a };
  }
  const gs = stripAccents(given);
  for (const a of accepted) {
    if (stripAccents(a) === gs) {
      return opts.strictAccents ? { verdict: 'wrong', expected: a } : { verdict: 'minor', expected: a, minor: 'accent' };
    }
  }

  // Faute de frappe : distance faible relative à la longueur, et ne produit pas un autre mot connu.
  const lexicon = new Set((opts.lexicon ?? []).map(stripAccents));
  let best: { a: string; d: number } | null = null;
  for (const a of accepted) {
    const d = levenshtein(stripAccents(a), gs);
    if (!best || d < best.d) best = { a, d };
  }
  if (best) {
    const len = stripAccents(best.a).length;
    const tolerance = len <= 4 ? 0 : len <= 10 ? 1 : 2;
    if (best.d <= tolerance && !lexicon.has(gs)) {
      return { verdict: 'minor', expected: best.a, minor: 'typo' };
    }
    return { verdict: 'wrong', expected: best.a };
  }
  return { verdict: 'wrong', expected: first };
}

/** Comparaison d'une phrase reconstituée à partir d'étiquettes. */
export function checkTiles(chosen: string[], accepted: string[]): CheckResult {
  return checkAnswer(chosen.join(' '), accepted, { strictAccents: true });
}

/** Mélange déterministe (graine) — évite que l'apprenant mémorise la position d'une réponse. */
export function shuffle<T>(arr: readonly T[], seed: number): T[] {
  const a = [...arr];
  let s = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
