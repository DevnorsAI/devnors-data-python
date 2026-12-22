// Loads @resvg/resvg-js and the bundled fonts once, for measuring text and converting it to paths.
//
// resvg is not a dependency of this repo, so no node_modules/ lands in git. Install it anywhere and
// point RESVG_FROM at that folder (see export.mjs). FONT_DIR must hold Noto Sans SC (Regular, Medium,
// Bold .otf) and JetBrains Mono (Regular, Bold .ttf).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const base = process.env.RESVG_FROM ? path.resolve(process.env.RESVG_FROM) : repo;
const require = createRequire(path.join(base, 'package.json'));
export const { Resvg } = require('@resvg/resvg-js');

const FONT_DIR = process.env.FONT_DIR;
if (!FONT_DIR) throw new Error('Set FONT_DIR to a folder with NotoSansSC-*.otf and JetBrainsMono-*.ttf');
export const font = {
  loadSystemFonts: false,
  fontFiles: fs.readdirSync(FONT_DIR).filter(f => /\.(otf|ttf)$/i.test(f)).map(f => path.join(FONT_DIR, f)),
  defaultFontFamily: 'Noto Sans SC',
  sansSerifFamily: 'Noto Sans SC',
  monospaceFamily: 'JetBrains Mono',
};
for (const need of ['NotoSansSC-Regular', 'NotoSansSC-Medium', 'NotoSansSC-Bold', 'JetBrainsMono-Regular']) {
  if (!font.fontFiles.some(f => path.basename(f).startsWith(need))) throw new Error(`FONT_DIR is missing ${need}`);
}
