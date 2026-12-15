/**
 * Enregistrements humains disponibles : texte français exact → fichier (dans public/audio/).
 * Vide pour l'instant : la synthèse vocale de l'appareil est utilisée (voir docs/AUDIO.md).
 * `npm run validate:content` liste les phrases sans enregistrement → script d'enregistrement.
 */
export const AUDIO_MANIFEST: Record<string, { file: string; speaker?: string; slow?: string }> = {};
