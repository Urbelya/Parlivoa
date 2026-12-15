/**
 * Store applicatif minimal : état en mémoire + écriture différée dans IndexedDB.
 * Lecture dans React via useSyncExternalStore (pas de bibliothèque d'état supplémentaire).
 */
import { useSyncExternalStore } from 'react';
import type { AppData } from '../engine/progress/model';
import { emptyData } from '../engine/progress/model';
import { loadData, randomId, saveData, wipeData } from './db';

let state: AppData = emptyData('boot');
let ready = false;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;

export async function initStore(): Promise<AppData> {
  state = await loadData();
  ready = true;
  emit();
  if (typeof document !== 'undefined') {
    // iOS peut suspendre l'app à tout moment : on écrit immédiatement quand elle passe en arrière-plan.
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
    window.addEventListener('pagehide', () => void flush());
  }
  return state;
}

function emit() {
  for (const l of listeners) l();
}

export function getData(): AppData {
  return state;
}
export function isReady() {
  return ready;
}

export function setData(updater: (d: AppData) => AppData) {
  state = updater(state);
  emit();
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void flush(), 250);
}

export async function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (ready) await saveData(state);
}

/** Effacement complet demandé par l'utilisateur : annule toute écriture en attente avant de supprimer. */
export async function resetAll() {
  if (timer) clearTimeout(timer);
  timer = null;
  state = emptyData(randomId());
  await wipeData();
  emit();
}

export function replaceData(d: AppData) {
  state = d;
  emit();
  void flush();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useData<T>(selector: (d: AppData) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}
