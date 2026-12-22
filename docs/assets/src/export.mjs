// Regenerate every README image in docs/assets/ from the sources in this folder.
//
//   hero.mjs          -> hero-light.svg, hero-dark.svg (README.md)
//                        hero-en-light.svg, hero-en-dark.svg (README.en.md)
//   demo.mjs          -> demo.svg (animated terminal; one file for light and dark pages)
//   icons.mjs         -> icons/<name>.svg (the 8 data-domain tiles the README uses)
//   kit.mjs mark()    -> mark.svg (the rounded brand mark in the README footer)
//   social.mjs        -> social-preview.png (1280x640, upload in GitHub Settings -> Social preview)
//
// Usage, from the repo root (resvg is installed outside the repo, so no node_modules/ lands in git):
//   npm i --prefix "${TMPDIR:-/tmp}/resvg" @resvg/resvg-js@2.6.2
//   RESVG_FROM="${TMPDIR:-/tmp}/resvg" FONT_DIR=/path/to/fonts node docs/assets/src/export.mjs [name ...]
//
// FONT_DIR must contain NotoSansSC-{Regular,Medium,Bold}.otf and JetBrainsMono-{Regular,Bold}.ttf.
// Every exported SVG has its text converted to paths (no <text>, no web fonts, no external refs) and
// must stay under 500 KB. Shared tokens, icons and drawing primitives: tokens.mjs, geom.mjs,
// icons.mjs, kit.mjs. Facts shown in the images: content.mjs.
//
// Rules that keep the text crisp: never mix JetBrains Mono and CJK in one <text> (kit.text() splits
// the runs), break CJK lines by hand at punctuation, keep meaningful text >= 24 units on the
// 1600-wide canvases and on the 960-wide demo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg, font } from './resvg.mjs';
import { hero } from './hero.mjs';
import { demo } from './demo.mjs';
import { social } from './social.mjs';
import { iconSVG, DOMAIN_ICONS } from './icons.mjs';
import { mark } from './kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const repo = path.resolve(here, '../../..');
const only = process.argv.slice(2);
const want = name => !only.length || only.includes(name);
const MAX = 500 * 1024;

// Path data: 1 decimal is plenty at these sizes, and command letters need no spaces.
const compactPath = d => d
  .replace(/-?\d+\.\d+/g, n => String(+(+n).toFixed(1)))
  .replace(/\s*([MLHVCSQTAZmlhvcsqtaz])\s*/g, '$1')
  .replace(/\s+-/g, '-')
  .trim();

const escXml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function toPaths(svg, title, css = '') {
  let s = new Resvg(svg, { font }).toString()
    .replace(/(?<=\sd=")[^"]*/g, compactPath)
    .replace(/-?\d+\.\d{3,}/g, n => String(+(+n).toFixed(2)))
    .replace(/<defs\/>/g, '')
    .replace(/^\s+/gm, '')
    .replace(/\n/g, '')
    .replace(/<svg([^>]*)>/, `<svg$1 role="img"><title>${escXml(title)}</title>${css ? `<style>${css}</style>` : ''}`);
  if (/<text[\s>]/.test(s)) throw new Error('a <text> element survived the export');
  if (/(?:href|src)="(?!#)|url\((?!#)|@import/.test(s)) throw new Error('external reference in export');
  return s + '\n';
}

function write(name, data) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, data);
  const size = fs.statSync(file).size;
  if (name.endsWith('.svg') && size > MAX) throw new Error(`${name} is ${size} bytes (limit ${MAX})`);
  console.log(path.relative(repo, file), size, 'bytes');
}

const titleOf = svg => (svg.match(/<title>([^<]*)<\/title>/) || [])[1] || '';

if (want('hero')) {
  for (const [lang, suffix] of [['zh', ''], ['en', '-en']]) {
    for (const theme of ['light', 'dark']) {
      const svg = hero(theme, lang);
      write(`hero${suffix}-${theme}.svg`, toPaths(svg, titleOf(svg)));
    }
  }
}

if (want('demo')) {
  const d = demo();
  write('demo.svg', toPaths(d.svg, d.title, d.css));
}

if (want('icons')) {
  // path-only already (no text); only the tiles the README uses
  fs.mkdirSync(path.join(outDir, 'icons'), { recursive: true });
  for (const name of DOMAIN_ICONS) write(`icons/${name}.svg`, iconSVG(name));
}

if (want('mark')) {
  write('mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" role="img"><title>Devnors</title>${mark(0, 0, 64)}</svg>\n`);
}

if (want('social')) {
  const svg = social();
  const img = new Resvg(svg, { font, fitTo: { mode: 'width', value: 1280 }, background: '#0A0F1E' }).render();
  if (img.width !== 1280 || img.height !== 640) throw new Error(`social preview is ${img.width}x${img.height}, expected 1280x640`);
  write('social-preview.png', img.asPng());
}
