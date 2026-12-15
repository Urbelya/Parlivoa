/**
 * Génère toutes les déclinaisons du logo et les icônes (SVG + PNG) à partir de src/art/logo/mark.ts.
 * Le nom « Parlivoa » est converti en tracés vectoriels (police Baloo 2, OFL) : aucun texte dépendant d'une police.
 * Usage : npm run icons   (utilise le Chromium pré-installé pour la rastérisation PNG)
 */
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import { markSvg } from '../src/art/logo/mark';

const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url).pathname;
mkdirSync(`${root}public/icons`, { recursive: true });
mkdirSync(`${root}public/brand`, { recursive: true });

const fontPath = `${root}node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff`;
const buf = readFileSync(fontPath);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
function wordPath(x: number, y: number, size: number, fill: string) {
  return font.getPath('Parlivoa', x, y, size).toSVG(2).replace('<path', `<path fill="${fill}"`);
}
const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
function horizontal(dark: boolean, bg?: string) {
  const w = wordPath(132, 84, 78, dark ? '#FFF8EE' : '#10233F');
  const mark = inner(markSvg(dark ? 'dark' : 'color')).replace('pv-clip', 'pv-clip-h').replace('url(#pv-clip)', 'url(#pv-clip-h)');
  const bgRect = bg ? `<rect width="470" height="120" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 120">${bgRect}<g>${mark}</g>${w}</svg>`;
}
function stacked(dark: boolean, bg?: string) {
  const w = wordPath(28, 200, 64, dark ? '#FFF8EE' : '#10233F');
  const mark = inner(markSvg(dark ? 'dark' : 'color'));
  const bgRect = bg ? `<rect width="320" height="230" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230">${bgRect}<g transform="translate(100 6)">${mark}</g>${w}</svg>`;
}

const files: Record<string, string> = {
  'brand/logo-mark.svg': markSvg('color'),
  'brand/logo-mark-simple.svg': markSvg('simple'),
  'brand/logo-mark-mono.svg': markSvg('mono'),
  'brand/logo-mark-dark.svg': markSvg('dark'),
  'brand/logo-horizontal.svg': horizontal(false),
  'brand/logo-horizontal-dark.svg': horizontal(true, '#10233F'),
  'brand/logo-principal.svg': stacked(false),
  'brand/logo-principal-dark.svg': stacked(true, '#10233F'),
  'favicon.svg': markSvg('simple'),
  'icons/icon.svg': markSvg('simple', { bg: '#10233F', pad: 14 }),
};
for (const [p, svg] of Object.entries(files)) writeFileSync(`${root}public/${p}`, svg);

// Rastérisation PNG
const { chromium } = require(require.resolve('playwright', { paths: [process.execPath.replace(/bin\/node$/, 'lib/node_modules'), root] }));
const pngs: { out: string; svg: string; w: number; h: number; transparent?: boolean }[] = [
  { out: 'icons/apple-touch-icon.png', svg: markSvg('simple', { bg: '#10233F', pad: 14 }), w: 180, h: 180 },
  { out: 'icons/icon-192.png', svg: markSvg('simple', { bg: '#10233F', pad: 14 }), w: 192, h: 192 },
  { out: 'icons/icon-512.png', svg: markSvg('simple', { bg: '#10233F', pad: 14 }), w: 512, h: 512 },
  { out: 'icons/icon-maskable-512.png', svg: markSvg('simple', { bg: '#10233F', pad: 34 }), w: 512, h: 512 },
  { out: 'icons/icon-1024.png', svg: markSvg('simple', { bg: '#10233F', pad: 14 }), w: 1024, h: 1024 },
  { out: 'icons/favicon-32.png', svg: markSvg('simple'), w: 32, h: 32, transparent: true },
  { out: 'brand/logo-mark-1024.png', svg: markSvg('color'), w: 1024, h: 1024, transparent: true },
  { out: 'brand/logo-horizontal-1880.png', svg: horizontal(false), w: 1880, h: 480, transparent: true },
];
// Écrans de lancement iOS (portrait) pour quelques tailles d'iPhone courantes.
const splash = (w: number, h: number) => {
  const m = inner(markSvg('dark'));
  const k = (w * 0.32) / 120;
  const fs = w * 0.13;
  const word = wordPath(0, 0, fs, '#FFF8EE');
  const ww = font.getAdvanceWidth('Parlivoa', fs);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#10233F"/><g transform="translate(${w / 2 - 60 * k} ${h / 2 - 140 * k}) scale(${k})">${m}</g><g transform="translate(${w / 2 - ww / 2} ${h / 2 + 30 * k + fs * 0.6})">${word}</g></svg>`;
};
const SPLASH = [
  [1179, 2556], [1290, 2796], [1170, 2532], [1284, 2778], [750, 1334], [1125, 2436], [828, 1792], [1242, 2688],
];
for (const [w, h] of SPLASH) pngs.push({ out: `icons/splash-${w}x${h}.png`, svg: splash(w!, h!), w: w! / 3, h: h! / 3 });

const browser = await chromium.launch();
for (const p of pngs) {
  const scale = p.out.startsWith('icons/splash') ? 3 : 1;
  const page = await browser.newPage({ viewport: { width: Math.round(p.w), height: Math.round(p.h) }, deviceScaleFactor: scale });
  await page.setContent(`<html><body style="margin:0;background:transparent">${p.svg.replace('<svg ', `<svg width="${Math.round(p.w)}" height="${Math.round(p.h)}" `)}</body></html>`);
  await page.screenshot({ path: `${root}public/${p.out}`, omitBackground: !!p.transparent, clip: { x: 0, y: 0, width: Math.round(p.w), height: Math.round(p.h) } });
  await page.close();
}
await browser.close();
writeFileSync(`${root}public/icons/splash-sizes.json`, JSON.stringify(SPLASH));
console.log(`✅ ${Object.keys(files).length} SVG et ${pngs.length} PNG générés.`);
