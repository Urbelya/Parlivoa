/**
 * Enregistrement facultatif de la voix de l'apprenant, pour réécoute comparative.
 * Les enregistrements restent UNIQUEMENT en mémoire (jamais envoyés, jamais stockés durablement)
 * et sont supprimés à la fermeture de l'écran ou par le bouton « Supprimer ».
 */
export type MicState = 'unsupported' | 'idle' | 'recording' | 'denied' | 'error';

export function recordingSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
}

export class VoiceRecorder {
  private rec: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];

  async start(): Promise<'recording' | 'denied' | 'error' | 'unsupported'> {
    if (!recordingSupported()) return 'unsupported';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return (e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'error';
    }
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = (ev) => ev.data.size && this.chunks.push(ev.data);
    this.rec.start();
    return 'recording';
  }

  stop(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!this.rec) return resolve(null);
      this.rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.rec?.mimeType || 'audio/mp4' });
        this.release();
        resolve(URL.createObjectURL(blob));
      };
      this.rec.stop();
    });
  }

  release() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.rec = null;
    this.chunks = [];
  }
}

/** Reconnaissance vocale du navigateur : facultative, peut nécessiter une connexion (selon le navigateur). */
export function speechRecognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function recognizeOnce(): Promise<string | null> {
  return new Promise((resolve) => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!C) return resolve(null);
    const r = new C();
    r.lang = 'fr-FR';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => resolve(e.results[0]?.[0]?.transcript ?? null);
    r.onerror = () => resolve(null);
    r.onend = () => resolve(null);
    r.start();
  });
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
}
