/**
 * Génère les voix des personnages avec ElevenLabs (voix de la bibliothèque ajoutées au compte du propriétaire).
 *
 *   npx vite-node scripts/generate-voices.ts -- --dry      # liste et compte les caractères, sans appel
 *   ELEVENLABS_API_KEY=… npx vite-node scripts/generate-voices.ts
 *
 * La clé n'est jamais écrite dans le dépôt ni dans l'application : elle sert uniquement ici, côté développeur.
 * Les fichiers existants ne sont pas régénérés (pas de crédits gaspillés). Une version lente est produite
 * localement avec ffmpeg (aucun crédit supplémentaire). Résultat : public/audio/*.mp3 + src/audio/manifest.ts.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { VOCAB } from '../src/content/vocab';
import { LESSONS } from '../src/content/lessons';
import { SCENES } from '../src/content';
import type { SceneDef } from '../src/content/types';
import { interpolate } from '../src/engine/scene/machine';
import { priceSpoken } from '../src/audio/speech';

/** Voix ElevenLabs choisies par le propriétaire (dossier « Parlivoa - voix »). */
const VOICES: Record<string, { id: string; name: string }> = {
  neutre: { id: 'MBIQRZjHPU6xEjGuB3b8', name: 'Paul K' },
  camille: { id: 'GoEy5CmodqJy0T9AxjLk', name: 'Mélanie' },
  karim: { id: '6DEjyaHWnTHsvXM5Byys', name: 'Hugo' },
  ines: { id: 'MmLmgmAm7pKFUJBu1Lov', name: 'Mélodie' },
};
const MODEL = 'eleven_multilingual_v2';

type Item = { key: string; spoken: string; speaker: string };
const items = new Map<string, Item>();
const spokenForm = (t: string) => t.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
function add(key: string, speaker: string) {
  if (!items.has(key)) items.set(key, { key, spoken: spokenForm(key), speaker: VOICES[speaker] ? speaker : 'neutre' });
}

/** Montants possibles d'une scène : valeur initiale, valeurs fixées et ajouts. */
function totals(def: SceneDef): number[] {
  const set = new Set<number>([Number(def.vars.total ?? 0)]);
  const effects = def.nodes.flatMap((n) => (n.type === 'choice' ? [...n.options.flatMap((o) => o.effects ?? []), ...(n.freeInput?.effects ?? [])] : n.type === 'line' ? n.effects ?? [] : []));
  for (const e of effects) if ('set' in e && e.set === 'total') set.add(Number(e.value));
  for (const e of effects) if ('add' in e && e.add === 'total') for (const v of [...set]) set.add(v + e.value);
  return [...set].filter((v) => v > 0);
}

for (const def of SCENES) {
  const host = def.characters.find((c) => c.id !== 'momo')?.id ?? 'camille';
  const lines: string[] = [];
  for (const n of def.nodes) {
    if (n.type === 'line' && n.speaker !== 'narrator') lines.push(n.fr);
    if (n.type === 'choice') for (const o of n.options) if (o.reaction) lines.push(o.reaction.fr);
  }
  for (const fr of lines) {
    if (fr.includes('{total}')) for (const t of totals(def)) add(interpolate(fr, { total: t }, (_n, v) => priceSpoken(Number(v))), host);
    else add(fr, host);
  }
}
// Les répliques des personnages d'abord : une phrase commune garde la voix du personnage.
VOCAB.forEach((v) => add(v.fr, 'neutre'));
LESSONS.forEach((l) => l.exercises.forEach((e) => ('audio' in e ? add(e.audio, 'neutre') : 'text' in e ? add(e.text, 'neutre') : null)));
add('Pardon ? Vous pouvez répéter ?', 'neutre');

const list = [...items.values()];
const chars = list.reduce((s, i) => s + i.spoken.length, 0);
console.log(`${list.length} phrases, ${chars} caractères`);
for (const sp of Object.keys(VOICES)) console.log(`  ${sp} (${VOICES[sp]!.name}) : ${list.filter((i) => i.speaker === sp).length}`);

const importDir = process.argv.includes('--import') ? process.argv[process.argv.indexOf('--import') + 1] : undefined;
const dry = process.argv.includes('--dry') || process.argv.includes('--export') || !!importDir;
const exported = (i: Item) => (/[.!?…]$/.test(i.spoken) ? i.spoken : `${i.spoken}.`);

/**
 * --export : un texte par voix (docs/voices/*.txt) pour générer sur le site ElevenLabs quand l'API
 * n'est pas disponible. Une phrase par paragraphe, dans cet ordre exact (sert au découpage ensuite).
 * Les textes trop longs sont coupés en parties d'au plus ~1 800 caractères.
 */
if (process.argv.includes('--export')) {
  mkdirSync('docs/voices', { recursive: true });
  for (const sp of Object.keys(VOICES)) {
    const phrases = list.filter((i) => i.speaker === sp).map(exported);
    const parts: string[][] = [[]];
    for (const ph of phrases) {
      const cur = parts[parts.length - 1]!;
      if (cur.join('\n\n').length + ph.length > 1800) parts.push([ph]);
      else cur.push(ph);
    }
    parts.forEach((pt, k) => {
      const name = `${sp}-${VOICES[sp]!.name}${parts.length > 1 ? `-partie-${k + 1}` : ''}`;
      writeFileSync(`docs/voices/${name}.txt`, pt.join('\n\n') + '\n');
      console.log(`docs/voices/${name}.txt : ${pt.length} phrases, ${pt.join('\n\n').length} caractères`);
    });
  }
  process.exit(0);
}
const out = 'public/audio';
mkdirSync(out, { recursive: true });
const file = (i: Item) => `${i.speaker}-${createHash('sha1').update(`${VOICES[i.speaker]!.id}|${MODEL}|${i.spoken}`).digest('hex').slice(0, 12)}`;

async function tts(i: Item, path: string) {
  const v = VOICES[i.speaker]!;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '', 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text: i.spoken, model_id: MODEL, voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true } }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
}

/**
 * --import <dossier> : découpe les fichiers générés sur le site ElevenLabs (un par voix).
 * Le dossier contient, pour chaque voix, <voix>.mp3 et <voix>.segments.json
 * ([{ text, start, end }] dans l'ordre de docs/voices, obtenu par alignement sur une transcription).
 */
if (importDir) {
  for (const sp of Object.keys(VOICES)) {
    const src = `${importDir}/${sp}.mp3`;
    if (!existsSync(src)) continue;
    const segs = JSON.parse(readFileSync(`${importDir}/${sp}.segments.json`, 'utf8')) as { text: string; start: number; end: number }[];
    const mine = list.filter((i) => i.speaker === sp);
    if (segs.length !== mine.length) throw new Error(`${sp} : ${segs.length} segments pour ${mine.length} phrases`);
    mine.forEach((i, k) => {
      const seg = segs[k]!;
      if (seg.text !== exported(i)) throw new Error(`${sp} n°${k + 1} : « ${seg.text} » ≠ « ${exported(i)} »`);
      const d = seg.end - seg.start;
      const base = `${out}/${file(i)}`;
      const fade = `afade=t=in:d=0.02,afade=t=out:st=${Math.max(0, d - 0.06).toFixed(3)}:d=0.06`;
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', seg.start.toFixed(3), '-t', d.toFixed(3), '-i', src, '-af', fade, '-ac', '1', '-ar', '44100', '-b:a', '64k', `${base}.mp3`]);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.mp3`, '-filter:a', 'atempo=0.75', '-b:a', '64k', `${base}.slow.mp3`]);
    });
    console.log(`${sp} : ${mine.length} phrases découpées`);
  }
}

if (!dry) {
  let made = 0;
  for (const i of list) {
    const base = `${out}/${file(i)}`;
    if (!existsSync(`${base}.mp3`)) {
      await tts(i, `${base}.mp3`);
      made++;
      process.stdout.write('.');
    }
    if (!existsSync(`${base}.slow.mp3`)) {
      // Version lente : tempo 0,75 sans changer la hauteur de la voix.
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.mp3`, '-filter:a', 'atempo=0.75', '-b:a', '64k', `${base}.slow.mp3`]);
    }
  }
  console.log(`\n${made} fichiers générés.`);
}

const manifest = Object.fromEntries(
  list.filter((i) => existsSync(`${out}/${file(i)}.mp3`)).map((i) => [i.key, { file: `audio/${file(i)}.mp3`, slow: `audio/${file(i)}.slow.mp3`, speaker: VOICES[i.speaker]!.name }]),
);
writeFileSync(
  'src/audio/manifest.ts',
  `/**
 * Voix enregistrées : texte français exact → fichier (dans public/audio/).
 * Fichiers générés avec ElevenLabs (voix de synthèse de la bibliothèque ElevenLabs, voir LICENSES.md)
 * par scripts/generate-voices.ts — ne pas modifier à la main. Sans fichier : synthèse vocale de l'appareil.
 */
export const AUDIO_MANIFEST: Record<string, { file: string; speaker?: string; slow?: string }> = ${JSON.stringify(manifest, null, 2)};
`,
);
console.log(`Manifeste : ${Object.keys(manifest).length} entrées.`);
