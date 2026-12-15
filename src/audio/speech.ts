/**
 * Lecture audio du français.
 * Priorité : 1) enregistrement humain (AUDIO_MANIFEST) ; 2) synthèse vocale de l'appareil (gratuite, hors ligne
 * sur iPhone avec les voix françaises installées). Aucune génération payante à chaque écoute.
 * La disponibilité est détectée réellement avant de proposer quoi que ce soit.
 */
import { AUDIO_MANIFEST } from './manifest';

export interface SpeakOptions {
  rate?: number; // 1 = naturel
  pitch?: number;
  prefer?: 'female' | 'male';
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: () => void;
}

const hasSynth = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

let voices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  if (!hasSynth()) return;
  voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'));
}
if (hasSynth()) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export function speechStatus(): 'recorded-only' | 'no-french-voice' | 'ok' {
  if (!hasSynth()) return 'recorded-only';
  loadVoices();
  return voices.length ? 'ok' : 'no-french-voice';
}

export function frenchVoices() {
  loadVoices();
  return voices;
}

// Heuristique de genre à partir des noms de voix iOS/macOS/Android courants (pour varier les personnages).
const FEMALE = /(am[ée]lie|audrey|aurelie|marie|julie|virginie|celine|c[ée]line|hortense|denise|google fran|female|femme|léa|lea)/i;
function pickVoice(prefer?: 'female' | 'male') {
  const fr = voices.filter((v) => v.lang.toLowerCase() === 'fr-fr');
  const pool = fr.length ? fr : voices;
  if (!prefer) return pool[0];
  const match = pool.filter((v) => (prefer === 'female' ? FEMALE.test(v.name) : !FEMALE.test(v.name)));
  return match[0] ?? pool[0];
}

let current: HTMLAudioElement | null = null;
let globalRate = 0.9;
export function setGlobalRate(r: number) {
  globalRate = r;
}

export function stopSpeaking() {
  if (hasSynth()) window.speechSynthesis.cancel();
  if (current) {
    current.pause();
    current = null;
  }
}

export function pauseSpeaking() {
  if (hasSynth()) window.speechSynthesis.pause();
  current?.pause();
}
export function resumeSpeaking() {
  if (hasSynth()) window.speechSynthesis.resume();
  void current?.play();
}

/** Nettoie le texte pour la synthèse (« 1,20 € » se lit mal ; les crochets de mise en scène ne se lisent pas). */
export function spokenForm(text: string) {
  return text.replace(/\(.*?\)/g, '').replace(/…/g, '').trim();
}

export function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  stopSpeaking();
  const rate = (opts.rate ?? 1) * globalRate;
  const rec = AUDIO_MANIFEST[text];
  if (rec) {
    return new Promise((resolve) => {
      const a = new Audio(rate < 0.8 && rec.slow ? rec.slow : rec.file);
      a.playbackRate = rec.slow && rate < 0.8 ? 1 : Math.max(0.5, rate);
      current = a;
      a.onplay = () => opts.onStart?.();
      a.onended = a.onerror = () => {
        opts.onEnd?.();
        resolve();
      };
      a.play().catch(() => {
        opts.onEnd?.();
        resolve();
      });
    });
  }
  if (!hasSynth()) {
    opts.onEnd?.();
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(spokenForm(text));
    u.lang = 'fr-FR';
    const v = pickVoice(opts.prefer);
    if (v) u.voice = v;
    u.rate = rate;
    u.pitch = opts.pitch ?? 1;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      opts.onEnd?.();
      resolve();
    };
    u.onstart = () => opts.onStart?.();
    u.onboundary = () => opts.onBoundary?.();
    u.onend = finish;
    u.onerror = finish;
    // Filet de sécurité : certains navigateurs n'émettent jamais onend.
    setTimeout(finish, 1500 + text.length * 140 / Math.max(rate, 0.4));
    window.speechSynthesis.speak(u);
  });
}

/** Formatage oral et écrit des prix en centimes. */
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS: Record<number, string> = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

/** Nombre en lettres, 0 à 99 (orthographe traditionnelle). */
export function frenchNumber(n: number): string {
  if (n < 17) return UNITS[n]!;
  if (n < 20) return `dix-${UNITS[n - 10]}`;
  if (n < 70) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? TENS[t]! : u === 1 ? `${TENS[t]} et un` : `${TENS[t]}-${UNITS[u]}`;
  }
  if (n < 80) return n === 71 ? 'soixante et onze' : `soixante-${frenchNumber(n - 60)}`;
  if (n === 80) return 'quatre-vingts';
  return `quatre-vingt-${frenchNumber(n - 80)}`;
}

export function priceSpoken(cents: number): string {
  const e = Math.floor(cents / 100);
  const c = cents % 100;
  const eur = `${e < 100 ? frenchNumber(e) : e} euro${e > 1 ? 's' : ''}`;
  return c ? `${eur} ${frenchNumber(c)}` : eur;
}
export function priceWritten(cents: number): string {
  return `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')} €`;
}
