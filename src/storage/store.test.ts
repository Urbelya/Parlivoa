import { describe, expect, it } from 'vitest';
import { flush, getData, initStore, setData } from './store';
import { loadData, migrate } from './db';

describe('sauvegarde locale (IndexedDB)', () => {
  it('persiste la progression et la relit après « fermeture »', async () => {
    await initStore();
    setData((d) => ({ ...d, lessons: { 'l.c1.01': { completedAt: 1, timesCompleted: 1, bestScore: 1, contentVersion: 1 } } }));
    await flush();
    const reloaded = await loadData();
    expect(reloaded.lessons['l.c1.01']?.timesCompleted).toBe(1);
    expect(reloaded.deviceId).toBe(getData().deviceId);
  });

  it('migration : données inconnues → état vierge ; champs manquants complétés', () => {
    expect(migrate(undefined).schema).toBe(1);
    const m = migrate({ schema: 1, deviceId: 'x', settings: { sound: false } });
    expect(m.settings.sound).toBe(false);
    expect(m.settings.speechRate).toBeGreaterThan(0);
    expect(m.lessons).toEqual({});
  });
});
