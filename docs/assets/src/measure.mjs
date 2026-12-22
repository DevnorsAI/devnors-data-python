// Text advance widths, measured with the same fonts and renderer that convert the text to paths.
import path from 'node:path';
import { Resvg, font } from './resvg.mjs';

// load only the one font file a measurement needs (the CJK fonts are ~8 MB each)
const FILE = {
  'Noto Sans SC|400': 'NotoSansSC-Regular', 'Noto Sans SC|500': 'NotoSansSC-Medium', 'Noto Sans SC|700': 'NotoSansSC-Bold',
  'JetBrains Mono|400': 'JetBrainsMono-Regular', 'JetBrains Mono|500': 'JetBrainsMono-Regular', 'JetBrains Mono|700': 'JetBrainsMono-Bold',
};
const filesFor = (family, weight) => {
  const want = FILE[`${family}|${weight}`];
  const hit = want && font.fontFiles.filter(f => path.basename(f).startsWith(want));
  return hit && hit.length ? hit : font.fontFiles;
};

const cache = new Map();
export function textWidth(s, { family = 'Noto Sans SC', weight = 400, size = 28 } = {}) {
  const k = `${family}|${weight}|${size}|${s}`;
  if (cache.has(k)) return cache.get(k);
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const opts = { font: { ...font, fontFiles: filesFor(family, weight), defaultFontFamily: family } };
  // measure "I…I" minus "II" so leading/trailing spaces count
  const svgOf = t => `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200"><text x="0" y="100" font-family="${family}" font-weight="${weight}" font-size="${size}" xml:space="preserve">${t}</text></svg>`;
  const bb = t => new Resvg(svgOf(t), opts).getBBox();
  const w = bb('I' + esc + 'I').width - bb('II').width;
  cache.set(k, w);
  return w;
}
