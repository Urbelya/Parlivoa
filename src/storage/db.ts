/**
 * Persistance locale (IndexedDB via `idb`). Local-first : aucune donnée ne quitte l'appareil
 * sans action explicite (export, synchronisation configurée).
 * Repli en mémoire si IndexedDB est indisponible (navigation privée) — l'interface le signale.
 */
import { openDB, type IDBPDatabase } from 'idb';
import { emptyData, type AppData } from '../engine/progress/model';

const DB_NAME = 'parlivoa';
const DB_VERSION = 1;
const STORE = 'kv';
const KEY = 'appdata';

let dbp: Promise<IDBPDatabase> | null = null;
export let storageMode: 'indexeddb' | 'memory' = 'indexeddb';

function db() {
  dbp ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(d) {
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
    },
  });
  return dbp;
}

export function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Migration de schéma : la modification du contenu ou du format ne doit pas effacer la progression. */
export function migrate(raw: unknown): AppData {
  const d = raw as Partial<AppData> | undefined;
  if (!d || typeof d !== 'object' || d.schema !== 1) return emptyData(randomId());
  const base = emptyData(d.deviceId ?? randomId());
  return { ...base, ...d, settings: { ...base.settings, ...(d.settings ?? {}) }, wallet: { ...base.wallet, ...(d.wallet ?? {}) } } as AppData;
}

export async function loadData(): Promise<AppData> {
  try {
    const raw = await (await db()).get(STORE, KEY);
    return migrate(raw);
  } catch {
    storageMode = 'memory';
    return emptyData(randomId());
  }
}

export async function saveData(d: AppData): Promise<void> {
  if (storageMode === 'memory') return;
  try {
    await (await db()).put(STORE, d, KEY);
  } catch {
    storageMode = 'memory';
  }
}

export async function wipeData(): Promise<void> {
  try {
    await (await db()).delete(STORE, KEY);
  } catch {
    /* rien */
  }
}

/** Demande un stockage persistant (réduit le risque d'effacement automatique par Safari). */
export async function requestPersistence(): Promise<boolean | null> {
  try {
    if (!navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    return e ? { usage: e.usage ?? 0, quota: e.quota ?? 0 } : null;
  } catch {
    return null;
  }
}
