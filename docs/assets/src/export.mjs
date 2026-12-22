// Export the README images from the editable sources in this folder.
//
//   src/banner.svg         -> banner-light.svg, banner-dark.svg
//   src/how-it-works.svg   -> how-it-works-light.svg, how-it-works-dark.svg
//   src/social-preview.svg -> social-preview.png (1280x640, GitHub Settings -> Social preview)
//
// Usage (from the repo root; installs resvg outside the repo so no node_modules/ lands in git):
//   npm i --prefix "${TMPDIR:-/tmp}/resvg" @resvg/resvg-js
//   RESVG_FROM="${TMPDIR:-/tmp}/resvg" FONT_DIR=/path/to/fonts node docs/assets/src/export.mjs
//
// FONT_DIR must contain Noto Sans SC (Regular/Medium/Bold .otf) and JetBrains Mono (Regular/Bold .ttf).
// Exported SVGs have every <text> converted to paths, so GitHub renders them without web fonts.
//
// Sources are drawn in the LIGHT palette. Dark variants swap colours with the DARK map below;
// a single element can set its own dark colour with data-dark-fill / data-dark-stroke.
//
// Font gotcha: resvg falls back to bold Noto for a whole <text> run that mixes JetBrains Mono and
// CJK. In code lines give every <tspan> its own x (see src/banner.svg) so each font starts a new chunk.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const repo = path.resolve(here, '../../..');
const require = createRequire(path.join(process.env.RESVG_FROM ? path.resolve(process.env.RESVG_FROM) : repo, 'package.json'));
const { Resvg } = require('@resvg/resvg-js');

const FONT_DIR = process.env.FONT_DIR;
if (!FONT_DIR) throw new Error('Set FONT_DIR to a folder with NotoSansSC-*.otf and JetBrainsMono-*.ttf');
const font = {
  loadSystemFonts: false,
  fontFiles: fs.readdirSync(FONT_DIR).filter(f => /\.(otf|ttf)$/i.test(f)).map(f => path.join(FONT_DIR, f)),
  defaultFontFamily: 'Noto Sans SC',
  sansSerifFamily: 'Noto Sans SC',
  monospaceFamily: 'JetBrains Mono',
};

// light -> dark (GitHub's dark canvas is #0d1117)
const DARK = {
  '#ffffff': '#0d1117', // canvas
  '#f8fafc': '#161b22', // raised surface: cards, chips
  '#e2e8f0': '#30363d', // borders, dividers
  '#94a3b8': '#6e7681', // faint lines (diagram connectors use #64748b for 3:1+ contrast)
  '#0f172a': '#e6edf3', // ink
  '#334155': '#c9d1d9', // secondary ink
  '#64748b': '#8b949e', // muted
  '#1f53ff': '#a8b8ff', // brand blue (text, lines, small fills)
  '#ebf0ff': '#111d3e', // brand tint fill
  '#8250df': '#d2a8ff', // code: function
  '#116329': '#7ee787', // code: string
  '#0550ae': '#79c0ff', // code: number
};

const toDark = svg => svg
  .replace(/(?<=\s)(fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g,
    (m, a, c) => `${a}="${DARK[c.toLowerCase()] ?? c}"`)
  .replace(/<[^>]*\sdata-dark-(?:fill|stroke)="[^"]*"[^>]*>/g, tag => {
    for (const a of ['fill', 'stroke']) {
      const o = tag.match(new RegExp(`\\sdata-dark-${a}="([^"]*)"`));
      if (o) tag = tag.replace(new RegExp(`(?<=\\s)${a}="[^"]*"`), `${a}="${o[1]}"`);
    }
    return tag;
  });

// Path data: 1 decimal is plenty for a 1600-unit viewBox shown at ~830px, and command letters need no spaces.
const compactPath = d => d
  .replace(/-?\d+\.\d+/g, n => String(+(+n).toFixed(1)))
  .replace(/\s*([MLHVCSQTAZmlhvcsqtaz])\s*/g, '$1')
  .replace(/\s+-/g, '-')
  .trim();

const tidy = (svg, title) => svg
  .replace(/base64,\s+/g, 'base64,')                        // no whitespace inside data: URIs
  .replace(/(?<=\sd=")[^"]*/g, compactPath)
  .replace(/-?\d+\.\d{3,}/g, n => String(+(+n).toFixed(2))) // other attributes: 2 decimals
  .replace(/^\s+/gm, '')
  .replace(/<svg([^>]*)>/, `<svg$1 role="img"><title>${title}</title>`);

function toPaths(svg, title) {
  const s = tidy(new Resvg(svg, { font }).toString(), title);
  if (/<text[\s>]/.test(s)) throw new Error('a <text> element survived the export');
  return s;
}

const report = file => console.log(path.relative(repo, file), fs.statSync(file).size, 'bytes');

const jobs = [
  ['banner', 'Devnors Data Python SDK: one API key for Chinese data, built for AI agents'],
  ['how-it-works', 'How it works: your app, the devnors-data SDK, POST /v1/data/query, 8 data domains, data sources; structured JSON (hits, total_hits, units, request_id) comes back'],
];
for (const [name, title] of jobs) {
  const srcFile = path.join(here, `${name}.svg`);
  if (!fs.existsSync(srcFile)) { console.warn(`skip ${name}.svg (missing)`); continue; }
  const src = fs.readFileSync(srcFile, 'utf8');
  for (const [theme, svg] of [['light', src], ['dark', toDark(src)]]) {
    const file = path.join(outDir, `${name}-${theme}.svg`);
    fs.writeFileSync(file, toPaths(svg, title));
    report(file);
  }
}

const socialSrc = path.join(here, 'social-preview.svg');
if (fs.existsSync(socialSrc)) {
  const img = new Resvg(fs.readFileSync(socialSrc, 'utf8'), { font, fitTo: { mode: 'width', value: 1280 } }).render();
  if (img.width !== 1280 || img.height !== 640) throw new Error(`social preview is ${img.width}x${img.height}, expected 1280x640`);
  const file = path.join(outDir, 'social-preview.png');
  fs.writeFileSync(file, img.asPng());
  report(file);
}
