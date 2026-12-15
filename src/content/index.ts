export * from './types';
export { VOCAB, VOCAB_BY_ID, vocab } from './vocab';
export { NOTES, NOTES_BY_ID } from './notes';
export { LESSONS, LESSONS_BY_ID, CHAPTERS } from './lessons';
import { ALL_SCENES } from './scenes';
import type { SceneDef } from './types';
export const SCENES: SceneDef[] = ALL_SCENES;
export const SCENES_BY_ID: ReadonlyMap<string, SceneDef> = new Map(SCENES.map((s) => [s.id, s]));
export { MISSIONS } from './missions';
export { CHARACTERS } from './characters';
/** Version globale du contenu — incrémentée à chaque publication. La progression est liée aux ids, pas aux versions. */
export const CONTENT_VERSION = '2026.12.2';
