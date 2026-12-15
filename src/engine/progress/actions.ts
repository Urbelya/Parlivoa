/** Actions applicatives (effets) : branchent la logique pure sur le store persistant. */
import { getData, setData } from '../../storage/store';
import { randomId } from '../../storage/db';
import { applyAttempt, completeLesson, completeScene, totals } from './learning';
import type { Attempt } from './model';

export function recordAttempt(a: Omit<Attempt, 'id' | 'at'> & { at?: number }): string[] {
  let trophies: string[] = [];
  setData((d) => {
    const r = applyAttempt(d, { id: randomId(), at: a.at ?? Date.now(), ...a });
    trophies = r.newTrophies;
    return r.data;
  });
  return trophies;
}

export function finishLesson(id: string, score: number, version: number) {
  const before = totals(getData());
  let trophies: string[] = [];
  setData((d) => {
    const r = completeLesson(d, id, score, version, Date.now());
    trophies = r.newTrophies;
    return r.data;
  });
  const after = totals(getData());
  return { xp: after.xp - before.xp, shards: after.shards - before.shards, trophies };
}

export function finishScene(id: string, reward: { xp: number; shards: number }, unaided: boolean) {
  const before = totals(getData());
  let trophies: string[] = [];
  setData((d) => {
    const r = completeScene(d, id, reward, unaided, Date.now());
    trophies = r.newTrophies;
    return r.data;
  });
  const after = totals(getData());
  return { xp: after.xp - before.xp, shards: after.shards - before.shards, trophies };
}

// ===================== Missions, avis, boutique, dictionnaire =====================
import { addLedger, addTrophy } from './learning';
import type { FeedbackEntry, MissionReport } from './model';
import { newSrsState } from '../srs/fsrs';

export function reportMission(r: Omit<MissionReport, 'id' | 'at'>) {
  const now = Date.now();
  let trophies: string[] = [];
  setData((d) => {
    let x = { ...d, missions: [...d.missions, { ...r, id: randomId(), at: now }] };
    // Récompense modeste, une seule fois par mission, quel que soit le résultat : essayer compte.
    x = addLedger(x, { id: `mission:${r.missionId}`, at: now, xp: 30, shards: 10, reason: 'mission' }).data;
    const out: string[] = [];
    x = addTrophy(x, 'trophy.first-mission', now, out);
    trophies = out;
    return x;
  });
  return trophies;
}

export function addFeedback(f: Omit<FeedbackEntry, 'id' | 'at'>) {
  setData((d) => ({ ...d, feedback: [...d.feedback, { ...f, id: randomId(), at: Date.now() }] }));
}

export const SHOP: { id: string; slot: 'scarf' | 'hat' | 'bag' | 'glasses'; price: number }[] = [
  { id: 'scarf.turquoise', slot: 'scarf', price: 0 },
  { id: 'scarf.orange', slot: 'scarf', price: 20 },
  { id: 'scarf.plum', slot: 'scarf', price: 30 },
  { id: 'hat.beanie', slot: 'hat', price: 40 },
  { id: 'bag.satchel', slot: 'bag', price: 50 },
  { id: 'glasses.round', slot: 'glasses', price: 60 },
];

/** Achat cosmétique : solde = gains du registre − achats (prix connus). Retourne false si insuffisant. */
export function spentShards(owned: string[]) {
  return owned.reduce((n, id) => n + (SHOP.find((s) => s.id === id)?.price ?? 0), 0);
}

export function buyItem(id: string): boolean {
  const item = SHOP.find((s) => s.id === id);
  if (!item) return false;
  const d = getData();
  if (d.wallet.owned.includes(id)) return true;
  const balance = totals(d).shards - spentShards(d.wallet.owned);
  if (balance < item.price) return false;
  setData((x) => ({ ...x, wallet: { ...x.wallet, owned: [...x.wallet.owned, id], updatedAt: Date.now() } }));
  return true;
}

export function equipItem(id: string, on: boolean) {
  const item = SHOP.find((s) => s.id === id);
  if (!item) return;
  setData((x) => {
    const eq = { ...x.wallet.equipped };
    if (item.slot === 'scarf') eq.scarf = on ? id : 'scarf.turquoise';
    else eq[item.slot] = on ? id : null;
    return { ...x, wallet: { ...x.wallet, equipped: eq, updatedAt: Date.now() } };
  });
}

export function toggleFavorite(id: string) {
  setData((x) => {
    const f = new Set(x.favorites ?? []);
    if (f.has(id)) f.delete(id);
    else f.add(id);
    return { ...x, favorites: [...f] };
  });
}

/** Ajoute un mot aux révisions (dû immédiatement) sans compter de tentative. */
export function addToReview(id: string) {
  setData((x) => {
    if (x.knowledge[id]) return x;
    const now = Date.now();
    const srs = { ...newSrsState(now), state: 'learning' as const, due: now };
    return { ...x, knowledge: { ...x.knowledge, [id]: { id, srs, attempts: 0, correct: 0, errors: 0, dims: {}, typesOk: [], updatedAt: now } } };
  });
}
