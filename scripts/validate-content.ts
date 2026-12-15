import { writeFileSync, mkdirSync } from 'node:fs';
import { validateAll } from '../src/content/validate';
import { VOCAB } from '../src/content/vocab';
import { SCENES } from '../src/content';
import { LESSONS } from '../src/content/lessons';

const r = validateAll();
console.log('Statistiques du contenu :', r.stats);
const audioMissing = r.warnings.filter((w) => w.includes('enregistrement')).length;
for (const w of r.warnings.filter((w) => !w.includes('enregistrement'))) console.warn('⚠️ ', w);
if (audioMissing) console.warn(`⚠️  ${audioMissing} éléments sans enregistrement humain (voir docs/recording-script.csv)`);

// Script d'enregistrement pour les futurs comédiens/bénévoles
const lines = new Set<string>();
VOCAB.forEach((v) => lines.add(v.fr));
SCENES.forEach((s) => s.nodes.forEach((n) => n.type === 'line' && n.speaker !== 'narrator' && lines.add(`${n.speaker}\t${n.fr}`)));
LESSONS.forEach((l) => l.exercises.forEach((e) => ('audio' in e ? lines.add(e.audio) : 'text' in e ? lines.add(e.text) : null)));
mkdirSync('docs', { recursive: true });
writeFileSync('docs/recording-script.csv', 'locuteur\ttexte\n' + [...lines].map((l) => (l.includes('\t') ? l : `neutre\t${l}`)).join('\n') + '\n');

if (r.errors.length) {
  for (const e of r.errors) console.error('❌', e);
  console.error(`${r.errors.length} erreur(s) de contenu.`);
  process.exit(1);
}
console.log('✅ Contenu valide.');
