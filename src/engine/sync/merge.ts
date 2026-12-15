/**
 * Fusion de deux états (local ↔ distant, ou import de sauvegarde). Pure et déterministe.
 * - Journal de récompenses et tentatives : union par identifiant → jamais de double comptage.
 * - Connaissances : la révision la plus récente gagne (à égalité : le plus de répétitions).
 * - Progression des leçons/scènes : on garde le meilleur et la première date.
 * - Profil/réglages/portefeuille : le plus récemment modifié gagne.
 */
import type { AppData, KnowledgeRecord } from '../progress/model';

function unionBy<T>(a: T[], b: T[], key: (x: T) => string): T[] {
  const m = new Map<string, T>();
  for (const x of a) m.set(key(x), x);
  for (const x of b) if (!m.has(key(x))) m.set(key(x), x);
  return [...m.values()];
}

const newer = <T extends { updatedAt: number }>(a: T | null, b: T | null): T | null => (!a ? b : !b ? a : b.updatedAt > a.updatedAt ? b : a);

function pickKnowledge(a: KnowledgeRecord, b: KnowledgeRecord): KnowledgeRecord {
  const la = a.srs.lastReview ?? 0;
  const lb = b.srs.lastReview ?? 0;
  if (lb !== la) return lb > la ? b : a;
  return b.srs.reps > a.srs.reps ? b : a;
}

export function mergeData(local: AppData, remote: AppData): AppData {
  const knowledge: Record<string, KnowledgeRecord> = { ...local.knowledge };
  for (const [id, r] of Object.entries(remote.knowledge)) knowledge[id] = knowledge[id] ? pickKnowledge(knowledge[id]!, r) : r;

  const lessons = { ...local.lessons };
  for (const [id, r] of Object.entries(remote.lessons)) {
    const l = lessons[id];
    lessons[id] = !l
      ? r
      : {
          completedAt: Math.min(l.completedAt ?? Infinity, r.completedAt ?? Infinity) === Infinity ? undefined : Math.min(l.completedAt ?? Infinity, r.completedAt ?? Infinity),
          timesCompleted: Math.max(l.timesCompleted, r.timesCompleted),
          bestScore: Math.max(l.bestScore, r.bestScore),
          contentVersion: Math.max(l.contentVersion, r.contentVersion),
        };
  }
  const scenes = { ...local.scenes };
  for (const [id, r] of Object.entries(remote.scenes)) {
    const l = scenes[id];
    scenes[id] = !l ? r : { completedAt: Math.min(l.completedAt ?? Infinity, r.completedAt ?? Infinity) === Infinity ? undefined : Math.min(l.completedAt ?? Infinity, r.completedAt ?? Infinity), timesCompleted: Math.max(l.timesCompleted, r.timesCompleted), unaided: l.unaided || r.unaided };
  }
  const trophies = { ...local.trophies };
  for (const [id, t] of Object.entries(remote.trophies)) trophies[id] = Math.min(trophies[id] ?? Infinity, t);

  const wallet = remote.wallet.updatedAt > local.wallet.updatedAt ? { ...remote.wallet } : { ...local.wallet };
  wallet.owned = [...new Set([...local.wallet.owned, ...remote.wallet.owned])];

  return {
    ...local,
    profile: newer(local.profile, remote.profile),
    settings: newer(local.settings, remote.settings) ?? local.settings,
    knowledge,
    lessons,
    scenes,
    trophies,
    wallet,
    attempts: unionBy(local.attempts, remote.attempts, (a) => a.id).sort((a, b) => a.at - b.at).slice(-3000),
    ledger: unionBy(local.ledger, remote.ledger, (e) => e.id).sort((a, b) => a.at - b.at),
    missions: unionBy(local.missions, remote.missions, (m) => m.id),
    feedback: unionBy(local.feedback, remote.feedback, (f) => f.id),
    favorites: [...new Set([...(local.favorites ?? []), ...(remote.favorites ?? [])])],
    placement: !local.placement ? remote.placement : !remote.placement ? local.placement : remote.placement.at > local.placement.at ? remote.placement : local.placement,
  };
}

export const EXPORT_FORMAT = 'parlivoa-export';

export function toExport(d: AppData, now: number) {
  return { format: EXPORT_FORMAT, version: 1, exportedAt: new Date(now).toISOString(), data: d };
}

/** Valide un fichier importé (structure minimale) avant fusion. Refuse tout ce qui n'est pas reconnu. */
export function parseImport(text: string): AppData {
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error('invalid-json');
  }
  const o = obj as { format?: string; version?: number; data?: Partial<AppData> };
  if (o?.format !== EXPORT_FORMAT || o.version !== 1 || !o.data) throw new Error('invalid-format');
  const d = o.data;
  if (d.schema !== 1 || typeof d.deviceId !== 'string' || !Array.isArray(d.attempts) || !Array.isArray(d.ledger) || typeof d.knowledge !== 'object') throw new Error('invalid-format');
  for (const e of d.ledger) if (typeof e.id !== 'string' || typeof e.xp !== 'number' || typeof e.shards !== 'number') throw new Error('invalid-format');
  return d as AppData;
}
