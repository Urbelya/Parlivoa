/**
 * Logique pure de progression : application d'une tentative aux connaissances (FSRS),
 * récompenses idempotentes, trophées, statistiques. Aucune donnée inventée.
 */
import { DAY, newSrsState, review, type Rating } from '../srs/fsrs';
import type { AppData, Attempt, KnowledgeRecord, LedgerEntry } from './model';
import type { Skill } from '../../content/types';

export const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

export function ratingFor(a: Pick<Attempt, 'verdict' | 'hinted'>): Rating {
  if (a.verdict === 'wrong') return 1;
  if (a.verdict === 'minor' || a.hinted) return 2;
  return 3;
}

export interface ApplyResult {
  data: AppData;
  newTrophies: string[];
  ledger: LedgerEntry[];
}

export function addLedger(data: AppData, e: LedgerEntry): { data: AppData; added: LedgerEntry | null } {
  if (data.ledger.some((x) => x.id === e.id)) return { data, added: null };
  return { data: { ...data, ledger: [...data.ledger, e] }, added: e };
}

export function addTrophy(data: AppData, id: string, now: number, out: string[]): AppData {
  if (data.trophies[id]) return data;
  out.push(id);
  return { ...data, trophies: { ...data.trophies, [id]: now } };
}

/** Applique une tentative : historique, FSRS, dimensions de maîtrise, récompenses. */
export function applyAttempt(data0: AppData, a: Attempt): ApplyResult {
  let data: AppData = { ...data0, attempts: [...data0.attempts, a].slice(-3000) };
  const trophies: string[] = [];
  const ledger: LedgerEntry[] = [];
  const knowledge = { ...data.knowledge };
  // Auto-évaluations : enregistrées, mais ne modifient pas la planification FSRS (pas une mesure).
  if (!a.selfAssessed) {
    for (const k of a.knowledge) {
      const prev: KnowledgeRecord = knowledge[k] ?? { id: k, srs: newSrsState(a.at), attempts: 0, correct: 0, errors: 0, dims: {}, typesOk: [], updatedAt: a.at };
      const elapsed = prev.srs.lastReview ? a.at - prev.srs.lastReview : 0;
      const wasLapsed = prev.srs.lapses;
      const srs = review(prev.srs, ratingFor(a), a.at);
      const ok = a.verdict !== 'wrong';
      const dim = prev.dims[a.dimension] ?? { ok: 0, ko: 0 };
      const rec: KnowledgeRecord = {
        ...prev,
        srs,
        attempts: prev.attempts + 1,
        correct: prev.correct + (ok ? 1 : 0),
        errors: prev.errors + (ok ? 0 : 1),
        dims: { ...prev.dims, [a.dimension]: { ok: dim.ok + (ok ? 1 : 0), ko: dim.ko + (ok ? 0 : 1) } },
        typesOk: ok && !prev.typesOk.includes(a.exerciseType) ? [...prev.typesOk, a.exerciseType] : prev.typesOk,
        updatedAt: a.at,
      };
      knowledge[k] = rec;
      // Récompenses intelligentes
      if (ok && elapsed >= 3 * DAY && a.firstTry) {
        const r = addLedger(data, { id: `retain:${k}:${dayKey(a.at)}`, at: a.at, xp: 5, shards: 3, reason: 'retention' });
        data = r.data;
        if (r.added) ledger.push(r.added);
        data = addTrophy(data, 'trophy.retention', a.at, trophies);
      }
      if (ok && wasLapsed >= 2 && isMastered(rec)) data = addTrophy(data, 'trophy.comeback', a.at, trophies);
    }
  }
  data = { ...data, knowledge };
  if (a.verdict !== 'wrong' && a.firstTry && !a.selfAssessed) {
    const r = addLedger(data, { id: `ex:${a.exerciseId}:${dayKey(a.at)}`, at: a.at, xp: a.verdict === 'correct' ? 5 : 3, shards: 0, reason: 'exercise' });
    data = r.data;
    if (r.added) ledger.push(r.added);
  }
  if (data.attempts.length === 1 && a.verdict !== 'wrong') data = addTrophy(data, 'trophy.first-word', a.at, trophies);
  return { data, newTrophies: trophies, ledger };
}

export function completeLesson(data: AppData, lessonId: string, score: number, version: number, now: number): ApplyResult {
  const prev = data.lessons[lessonId] ?? { timesCompleted: 0, bestScore: 0, contentVersion: version };
  let d: AppData = {
    ...data,
    lessons: { ...data.lessons, [lessonId]: { completedAt: prev.completedAt ?? now, timesCompleted: prev.timesCompleted + 1, bestScore: Math.max(prev.bestScore, score), contentVersion: version } },
  };
  const ledger: LedgerEntry[] = [];
  const trophies: string[] = [];
  const first = addLedger(d, { id: `lesson:${lessonId}:first`, at: now, xp: 30, shards: 10, reason: 'lesson-first' });
  d = first.data;
  if (first.added) ledger.push(first.added);
  else {
    const again = addLedger(d, { id: `lesson:${lessonId}:${dayKey(now)}`, at: now, xp: 10, shards: 2, reason: 'lesson-again' });
    d = again.data;
    if (again.added) ledger.push(again.added);
  }
  d = addTrophy(d, 'trophy.first-lesson', now, trophies);
  return { data: d, ledger, newTrophies: trophies };
}

export function completeScene(data: AppData, sceneId: string, reward: { xp: number; shards: number }, unaided: boolean, now: number): ApplyResult {
  const prev = data.scenes[sceneId] ?? { timesCompleted: 0, unaided: false };
  let d: AppData = { ...data, scenes: { ...data.scenes, [sceneId]: { completedAt: prev.completedAt ?? now, timesCompleted: prev.timesCompleted + 1, unaided: prev.unaided || unaided } } };
  const ledger: LedgerEntry[] = [];
  const trophies: string[] = [];
  const first = addLedger(d, { id: `scene:${sceneId}:first`, at: now, xp: reward.xp, shards: reward.shards, reason: 'scene-first' });
  d = first.data;
  if (first.added) ledger.push(first.added);
  else {
    const again = addLedger(d, { id: `scene:${sceneId}:${dayKey(now)}`, at: now, xp: 10, shards: 2, reason: 'scene-again' });
    d = again.data;
    if (again.added) ledger.push(again.added);
  }
  d = addTrophy(d, 'trophy.first-scene', now, trophies);
  if (unaided) {
    const u = addLedger(d, { id: `scene:${sceneId}:unaided`, at: now, xp: 20, shards: 10, reason: 'scene-unaided' });
    d = u.data;
    if (u.added) ledger.push(u.added);
    d = addTrophy(d, 'trophy.unaided-conversation', now, trophies);
  }
  return { data: d, ledger, newTrophies: trophies };
}

// ===================== Calculs dérivés =====================

export const totals = (d: AppData) => d.ledger.reduce((a, e) => ({ xp: a.xp + e.xp, shards: a.shards + e.shards }), { xp: 0, shards: 0 });

/** Niveau d'explorateur (progression ludique) — distinct du niveau de langue. */
export function explorerLevel(xp: number) {
  const level = 1 + Math.floor(Math.sqrt(xp / 40));
  const cur = 40 * (level - 1) ** 2;
  const next = 40 * level ** 2;
  return { level, progress: (xp - cur) / (next - cur), toNext: next - xp };
}

/** Maîtrise : stabilité ≥ 7 jours ET réussite dans ≥ 2 dimensions dont une productive. */
export function isMastered(k: KnowledgeRecord): boolean {
  if (k.srs.stability < 7) return false;
  const okDims = Object.entries(k.dims).filter(([, v]) => v && v.ok > 0).map(([d]) => d);
  return okDims.length >= 2 && okDims.some((d) => ['recall', 'writing', 'speaking', 'context'].includes(d));
}

export function vocabStatus(d: AppData, vocabIds: string[]) {
  let seen = 0;
  let learning = 0;
  let mastered = 0;
  for (const id of vocabIds) {
    const k = d.knowledge[id];
    if (!k) continue;
    seen++;
    if (isMastered(k)) mastered++;
    else learning++;
  }
  return { seen, learning, mastered };
}

export function dueItems(d: AppData, now: number): string[] {
  return Object.values(d.knowledge)
    .filter((k) => k.srs.state !== 'new' && k.srs.due <= now)
    .sort((a, b) => a.srs.due - b.srs.due)
    .map((k) => k.id);
}

export const MIN_SAMPLES = 8;

/** Taux de réussite par compétence sur les premières tentatives récentes ; null = « Évaluation insuffisante ». */
export function skillEstimates(d: AppData): Record<Skill, { rate: number; n: number; selfAssessed: boolean } | null> {
  const skills: Skill[] = ['vocabulary', 'grammar', 'listening', 'reading', 'speaking', 'writing'];
  const out = {} as Record<Skill, { rate: number; n: number; selfAssessed: boolean } | null>;
  for (const s of skills) {
    const list = d.attempts.filter((a) => a.skill === s && a.firstTry).slice(-40);
    if (list.length < MIN_SAMPLES) out[s] = null;
    else {
      const ok = list.reduce((n, a) => n + (a.verdict === 'correct' ? 1 : a.verdict === 'minor' ? 0.75 : 0), 0);
      out[s] = { rate: ok / list.length, n: list.length, selfAssessed: list.every((a) => a.selfAssessed) };
    }
  }
  return out;
}

/** Jours actifs de la semaine en cours (lundi → dimanche, heure locale). */
export function weekActivity(d: AppData, now: number) {
  const date = new Date(now);
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7)).getTime();
  const days = new Set<string>();
  for (const a of d.attempts) if (a.at >= monday) days.add(new Date(a.at).toDateString());
  return { activeDays: days.size, target: d.profile?.weeklyTarget ?? 4 };
}

/** Évolution hebdomadaire réelle (dernières N semaines) : tentatives et réussite. */
export function weeklyHistory(d: AppData, now: number, weeks = 6) {
  const out: { start: number; attempts: number; rate: number | null }[] = [];
  const date = new Date(now);
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7)).getTime();
  for (let w = weeks - 1; w >= 0; w--) {
    const start = monday - w * 7 * DAY;
    const end = start + 7 * DAY;
    const list = d.attempts.filter((a) => a.at >= start && a.at < end && a.firstTry && !a.selfAssessed);
    out.push({ start, attempts: list.length, rate: list.length ? list.filter((a) => a.verdict !== 'wrong').length / list.length : null });
  }
  return out;
}

/** Temps d'apprentissage estimé à partir de l'activité réelle (sessions de tentatives espacées de < 5 min). */
export function studyMinutes(d: AppData): number {
  const ts = d.attempts.map((a) => a.at).sort((a, b) => a - b);
  let ms = 0;
  for (let i = 1; i < ts.length; i++) {
    const gap = ts[i]! - ts[i - 1]!;
    if (gap < 5 * 60_000) ms += gap;
  }
  return Math.round(ms / 60_000);
}

/** Carnet des erreurs : regroupe les erreurs récurrentes par connaissance. */
export function errorNotebook(d: AppData) {
  const map = new Map<string, { id: string; count: number; last: number; samples: { given?: string; expected?: string }[]; resolved: boolean }>();
  for (const a of d.attempts) {
    if (a.verdict !== 'wrong') continue;
    for (const k of a.knowledge) {
      const e = map.get(k) ?? { id: k, count: 0, last: 0, samples: [], resolved: false };
      e.count++;
      e.last = Math.max(e.last, a.at);
      if (a.given || a.expected) e.samples = [{ given: a.given, expected: a.expected }, ...e.samples].slice(0, 3);
      map.set(k, e);
    }
  }
  for (const e of map.values()) {
    const later = d.attempts.filter((a) => a.at > e.last && a.knowledge.includes(e.id) && a.verdict !== 'wrong').length;
    e.resolved = later >= 2;
  }
  return [...map.values()].sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.count - a.count);
}

/**
 * Estimation CECRL prudente — jamais un diplôme. null = évaluation insuffisante.
 * Pré-A1 « en cours » dès que des données suffisantes existent ; « atteint » seulement si
 * le chapitre 1 est terminé, avec ≥ 30 éléments maîtrisés et une conversation sans aide.
 */
export function cefrEstimate(d: AppData, chapter1Lessons: string[], vocabIds: string[]): { label: 'preA1-progress' | 'preA1-reached'; basis: string } | null {
  const n = d.attempts.filter((a) => a.firstTry && !a.selfAssessed).length;
  if (n < 30) return null;
  const allDone = chapter1Lessons.every((id) => d.lessons[id]?.completedAt);
  const mastered = vocabStatus(d, vocabIds).mastered;
  const unaided = Object.values(d.scenes).some((s) => s.unaided);
  if (allDone && mastered >= 30 && unaided) return { label: 'preA1-reached', basis: `${mastered} mastered` };
  return { label: 'preA1-progress', basis: `${n} attempts` };
}
