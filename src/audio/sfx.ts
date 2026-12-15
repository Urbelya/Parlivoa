/**
 * Effets sonores synthétisés (Web Audio) : aucun fichier, aucune licence tierce, désactivables.
 * Les erreurs ont un son doux et neutre — jamais un « buzzer » humiliant.
 */
let ctx: AudioContext | null = null;
let enabled = true;
export function setSfxEnabled(v: boolean) {
  enabled = v;
}

function ac() {
  if (!enabled || typeof window === 'undefined') return null;
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  ctx ??= new C();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.05),
  correct: () => (tone(660, 0, 0.12), tone(880, 0.09, 0.2)),
  minor: () => (tone(660, 0, 0.12), tone(740, 0.09, 0.18)),
  soft: () => tone(330, 0, 0.22, 'triangle', 0.07),
  celebrate: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25)),
  bell: () => (tone(1318, 0, 0.6, 'sine', 0.08), tone(1760, 0.05, 0.5, 'sine', 0.05)),
  paper: () => tone(220, 0, 0.08, 'sawtooth', 0.02),
  coins: () => [1500, 1900, 1700].forEach((f, i) => tone(f, i * 0.06, 0.12, 'square', 0.025)),
  register: () => (tone(1200, 0, 0.08, 'square', 0.03), tone(1600, 0.1, 0.25, 'sine', 0.06)),
};
