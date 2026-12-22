// README hero (1600x720, shown ~830px wide): brand lockup, a three-line headline and the install
// command on the left; a three-line code window with the result card layered over it on the right.
// The headline says what the markdown below it does not (the README's tagline carries the slogan);
// its words also appear in the README's intro paragraph as real text.
import { rrect } from './geom.mjs';
import { THEMES, BRAND } from './tokens.mjs';
import { stage, codeWindow, text, chip, glyph, shadowFilter, width, mark } from './kit.mjs';
import { LAW_NAME, ART563, SOURCE_URL } from './content.mjs';

export const W = 1600, H = 720;

const COPY = {
  zh: {
    title: 'Devnors 数据 Python SDK：三行 Python 查询裁判文书、法律法规、企业工商与海关编码。示例检索“合同解除”，返回《中华人民共和国民法典》第五百六十三条和官方出处链接',
    word: 'Devnors 数据',
    head: [['三行 Python 查询', 'ink'], ['裁判文书、法律法规、', 'brand'], ['企业工商与海关编码', 'brand']],
    headSize: 58, headLh: 76,
    verified: '官方出处',
  },
  en: {
    title: 'Devnors Data Python SDK: court judgments, laws, companies and HS codes in three lines of Python. The example searches 合同解除 (contract termination) and returns Article 563 of the Civil Code of the PRC with a link to its official source',
    word: 'Devnors Data',
    head: [['Court judgments, laws,', 'brand'], ['companies & HS codes', 'brand'], ['in three lines of Python', 'ink']],
    headSize: 50, headLh: 68,
    verified: 'Official source',
  },
};

export const CODE = [
  [['from ', 'kw'], ['devnors_data ', 'plain'], ['import ', 'kw'], ['DevnorsData', 'fn']],
  [['client ', 'plain'], ['= ', 'punc'], ['DevnorsData', 'fn'], ['(', 'punc'], ['timeout', 'plain'], ['=', 'punc'], ['120', 'num'], [')', 'punc']],
  [['res ', 'plain'], ['= ', 'punc'], ['client.', 'plain'], ['legal_laws', 'fn'], ['(', 'punc'], ['"合同解除"', 'str'], [')', 'punc']],
];

function card(th, x, y, w, lang, id) {
  const c = COPY[lang];
  const pad = 34;
  let s = '', cy = y + pad;
  s += chip(th, x + pad, cy, 'legal / law_article', { kind: 'tint', fam: 'mono', size: 24, w: 400, h: 42 }).svg;
  // verified badge, right-aligned in the header row: green check + label
  const vlabel = c.verified, vw = 16 + 22 + 10 + width(vlabel, { size: 24, w: 500 }) + 18;
  const vx = x + w - pad - vw;
  s += `<path d="${rrect(vx, cy, vw, 42, 21)}" fill="${th.ok}" fill-opacity="${th.name === 'dark' ? 0.15 : 0.10}"/>`;
  s += glyph('check', vx + 16 + 11, cy + 21, 20, th.ok, 2.75);
  s += text(vx + 16 + 22 + 10, cy + 30, vlabel, { size: 24, w: 500, fill: th.name === 'dark' ? '#7EE2A0' : '#15803D' });
  cy += 42 + 46;
  s += text(x + pad, cy, LAW_NAME, { size: 26, w: 500, fill: th.ink2 });
  cy += 56;
  s += text(x + pad, cy, ART563.no, { size: 42, w: 700, fill: th.ink });
  cy += 50;
  s += text(x + pad, cy, ART563.lead, { size: 27, fill: th.ink2 });
  cy += 42;
  // optical alignment: a full-width （ carries ~half an em of blank space on its left
  s += text(x + pad - (ART563.item1.startsWith('（') ? 27 * 0.45 : 0), cy, ART563.item1, { size: 27, fill: th.ink2 });
  cy += 28;
  s += `<path d="M${x + pad} ${cy}H${x + w - pad}" stroke="${th.border}" stroke-width="2"/>`;
  cy += 46;
  s += text(x + pad, cy - 1, 'source_url', { fam: 'mono', size: 24, fill: th.muted });
  const lx = x + pad + width('source_url', { fam: 'mono', size: 24 }) + 18;
  s += text(lx, cy, SOURCE_URL, { fam: 'mono', size: 24, fill: th.link });
  const lw = width(SOURCE_URL, { fam: 'mono', size: 24 });
  s += glyph('external', lx + lw + 16, cy - 8, 18, th.link, 2.5);
  cy += 30;
  const h = cy - y;
  const defs = shadowFilter(`${id}-sh`, th.shadowCard) +
    `<linearGradient id="${id}-top" x1="0" y1="${y}" x2="0" y2="${y + 140}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${th.cardTopHl}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`;
  const base = `<path d="${rrect(x, y, w, h, 20)}" fill="${th.surface}" filter="url(#${id}-sh)"/>` +
    (th.cardTopHl ? `<path d="${rrect(x, y, w, h, 20)}" fill="url(#${id}-top)"/>` : '') +
    `<path d="${rrect(x + 1, y + 1, w - 2, h - 2, 19)}" fill="none" stroke="${th.border}" stroke-width="2"/>`;
  return { defs, svg: `<g id="${id}">${base}${s}</g>`, h };
}

export function hero(themeName, lang = 'zh') {
  const th = THEMES[themeName], c = COPY[lang];
  const ink = { ink: th.ink, brand: th.brandInk };

  // ---- right: code window + result card ----
  const win = { x: 740, y: 64, w: 748, h: 262 };
  const crd = { x: 880, y: 292, w: 664 };
  const probe = card(th, crd.x, 0, crd.w, lang, 'probe');
  if (crd.y + probe.h > H - 54) throw new Error(`hero card too tall: ${probe.h}`);

  // ---- left column, vertically centred on the canvas ----
  const L = 104, maxW = win.x - 56 - L;
  const markS = 60, pillH = 60;
  const blockH = markS + 54 + c.head.length * c.headLh + 30 + pillH;
  let y = Math.round((H - blockH) / 2);

  const st = stage(th, W, H, 'stage', {
    glows: [
      { cx: 1150, cy: 400, rx: 700, ry: 420, color: BRAND[600], op: th.glowOp },
      { cx: 300, cy: 120, rx: 520, ry: 300, color: BRAND[400], op: th.haloOp * 0.7 },
    ],
    fadeCx: 0.62, fadeCy: 0.5, fadeR: 0.62,
  });
  let left = '';
  left += mark(L, y, markS);
  left += text(L + markS + 20, y + markS / 2 + 13, c.word, { size: 36, w: 700, fill: th.ink });
  const ww = width(c.word, { size: 36, w: 700 });
  left += chip(th, L + markS + 20 + ww + 18, y + markS / 2 - 21, 'Python SDK', { kind: 'tint', fam: 'mono', size: 24, w: 500, h: 42 }).svg;
  y += markS + 54;
  c.head.forEach(([s, k], i) => {
    // a trailing full-width 、 is mostly blank space, so it may overhang the column a little
    const vis = s.endsWith('、') ? width(s, { size: c.headSize, w: 700 }) - c.headSize * 0.5 : width(s, { size: c.headSize, w: 700 });
    if (vis > maxW) throw new Error(`hero headline too wide: ${s}`);
    left += text(L - 3, y + c.headSize * 0.88 + i * c.headLh, s, { size: c.headSize, w: 700, fill: ink[k] });
  });
  y += c.head.length * c.headLh + 30;
  // install pill
  const cmd = 'pip install devnors-data';
  const pw = 24 + width('$ ', { fam: 'mono', size: 26 }) + width(cmd, { fam: 'mono', size: 26 }) + 28;
  left += `<path d="${rrect(L + 1, y + 1, pw - 2, pillH - 2, 14)}" fill="${th.surface}" stroke="${th.border}" stroke-width="2"/>`;
  left += text(L + 24, y + 39, '$ ', { fam: 'mono', size: 26, fill: th.brandInk });
  left += text(L + 24 + width('$ ', { fam: 'mono', size: 26 }), y + 39, cmd, { fam: 'mono', size: 26, fill: th.ink });

  const cw = codeWindow(th, win.x, win.y, win.w, win.h, { id: 'win', title: 'demo.py', lines: CODE, size: 28, lh: 46, padX: 36, padTop: 52, bar: 56, gutter: 44, titleSize: 24 });
  const rc = card(th, crd.x, crd.y, crd.w, lang, 'card');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <title>${c.title}</title>
  <defs>${st.defs}
  ${cw.defs}
  ${rc.defs}
  </defs>
  ${st.body}
  ${left}
  ${cw.svg}
  ${rc.svg}
</svg>
`;
}
