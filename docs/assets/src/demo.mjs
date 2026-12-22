// Animated terminal demo (demo.svg, 960x540): one dark window on a transparent background, so a
// single file works on GitHub's light and dark pages. Top pane: demo.py (5 lines). Bottom pane: the
// terminal session (7 lines): pip install, python demo.py, three Civil Code hits that each print
// their official source_url, and a fresh prompt.
//
// Animation: CSS @keyframes inside the SVG (no JS, no SMIL), 12 s loop, final frame held ~6 s.
// Only opacity and translate are animated. Typing is a pane-coloured cover that slides right in
// steps(); outputs fade in. The loop ends by cross-fading the final frame into the first one (an
// empty editor and a "$" prompt with a caret), so the window never goes blank.
// The static (un-animated) state is the complete final frame, so prefers-reduced-motion and any
// renderer without CSS animation show the finished result.
//
// Type is 24 units (code and output) on the 960-wide canvas: ~21px at GitHub's 830px column and
// ~9px on a 390px phone.
//
// demo() returns { svg, css }: svg has live <text> and ids; export.mjs converts the text to paths
// (resvg keeps the ids) and then injects css.
import { f, rrect, circ } from './geom.mjs';
import { SYNTAX, LIGHTS, BRAND } from './tokens.mjs';
import { text, width, shadowFilter } from './kit.mjs';
import { VERSION, DEMO_HITS, SOURCE_URL } from './content.mjs';

export const W = 960, H = 540;
const T = 12;                    // loop length, seconds
const SIZE = 24, LH = 31, GROUP_GAP = 8;
const C = {
  ...SYNTAX,
  bg: '#0B1020', bar: '#10182E', term: '#080C18', hair: '#1C2640', edge: '#27324F', title: '#8792AE',
  gutter: '#3D4A6B', dim: '#7584A6', art: '#E6EDF3', url: '#8EA6FF',
};
const MONO = { fam: 'mono', size: SIZE };

// demo.py, as [text, colour] runs
const CODE = [
  [['from ', 'kw'], ['devnors_data ', 'plain'], ['import ', 'kw'], ['DevnorsData', 'fn']],
  [['client ', 'plain'], ['= ', 'punc'], ['DevnorsData', 'fn'], ['(', 'punc'], ['timeout', 'plain'], ['=', 'punc'], ['120', 'num'], [')', 'punc']],
  [['res ', 'plain'], ['= ', 'punc'], ['client.', 'plain'], ['legal_laws', 'fn'], ['(', 'punc'], ['"合同解除"', 'str'], [', ', 'punc'], ['top_k', 'plain'], ['=', 'punc'], ['3', 'num'], [')', 'punc']],
  [['for ', 'kw'], ['hit ', 'plain'], ['in ', 'kw'], ['res[', 'plain'], ['"hits"', 'str'], [']:', 'plain']],
  [['    print', 'fn'], ['(', 'punc'], ['hit[', 'plain'], ['"article_no"', 'str'], ['], ', 'plain'], ['hit[', 'plain'], ['"source_url"', 'str'], [']', 'plain'], [')', 'punc']],
];
const GROUP_BREAKS = new Set([2]);   // a small gap between the setup and the query

function runs(x, y, rs) {
  let s = '', cx = x;
  for (const [t, c] of rs) { s += text(cx, y, t, { ...MONO, fill: C[c] || c }); cx += width(t, MONO); }
  return { s, end: cx };
}

export function demo() {
  const win = { x: 32, y: 18, w: W - 64 };
  const bar = 44, gx = win.x + 22, codeX = win.x + 64, termX = win.x + 30;
  const css = [];
  const pct = t => `${f((t / T) * 100)}%`;
  // keyframes helper: stops = [[t, {prop: val}], ...]; t in seconds
  const anim = (id, stops) => {
    const k = `k-${id}`;
    css.push(`@keyframes ${k}{${stops.map(([t, p]) => `${pct(t)}{${Object.entries(p).map(([a, v]) => `${a}:${v}`).join(';')}}`).join('')}}`);
    css.push(`#${id}{animation:${k} ${T}s linear infinite both}`);
  };
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const fadeIn = (id, t0, { dur = 0.24, rise = 6 } = {}) => anim(id, [
    [0, { opacity: 0, transform: `translateY(${rise}px)` }],
    [t0, { opacity: 0, transform: `translateY(${rise}px)`, 'animation-timing-function': EASE }],
    [t0 + dur, { opacity: 1, transform: 'translateY(0)' }],
    [T, { opacity: 1, transform: 'translateY(0)' }],
  ]);

  // ---------- geometry ----------
  const codeY = [];
  let cy = win.y + bar + 38;
  CODE.forEach((_, i) => { if (GROUP_BREAKS.has(i)) cy += GROUP_GAP; codeY.push(cy); cy += LH; });
  const divY = codeY[codeY.length - 1] + 18;
  const termLines = 7;
  const termY = Array.from({ length: termLines }, (_, i) => divY + 38 + i * LH);
  const winH = termY[termLines - 1] + 18 - win.y;
  if (win.y + winH > H - 36) throw new Error(`demo window too tall: ${win.y + winH}`);

  // ---------- window chrome (static) ----------
  const defs = shadowFilter('win-sh', [
    { dy: 2, b: 4, c: '#0F172A', o: 0.12 }, { dy: 14, b: 26, c: '#0F172A', o: 0.20 }, { dy: 0, b: 24, c: BRAND[600], o: 0.16 },
  ]) + `<clipPath id="win-clip"><path d="${rrect(win.x, win.y, win.w, winH, 16)}"/></clipPath>` +
    `<linearGradient id="hl-grad" x1="${win.x}" y1="0" x2="${win.x + win.w}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BRAND[500]}" stop-opacity=".26"/><stop offset=".7" stop-color="${BRAND[500]}" stop-opacity="0"/></linearGradient>`;
  let s = `<path d="${rrect(win.x, win.y, win.w, winH, 16)}" fill="${C.bg}" filter="url(#win-sh)"/>`;
  s += `<g clip-path="url(#win-clip)">`;
  s += `<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${bar}" fill="${C.bar}"/>`;
  s += `<path d="M${win.x} ${win.y + bar}H${win.x + win.w}" stroke="${C.hair}" stroke-width="1.5"/>`;
  s += `<rect x="${win.x}" y="${divY}" width="${win.w}" height="${win.y + winH - divY}" fill="${C.term}"/>`;
  s += `<path d="M${win.x} ${divY}H${win.x + win.w}" stroke="${C.hair}" stroke-width="1.5"/>`;

  // highlight bands: the code being run (transient) and the 563 hit (held)
  const band = (id, y0, y1) => `<g id="${id}"><rect x="${win.x}" y="${f(y0)}" width="${win.w}" height="${f(y1 - y0)}" fill="url(#hl-grad)"/><rect x="${win.x}" y="${f(y0)}" width="3" height="${f(y1 - y0)}" fill="${BRAND[500]}"/></g>`;
  const top = yy => yy - SIZE * 0.95, bot = yy => yy - SIZE * 0.95 + LH;
  const hit563 = 3 + DEMO_HITS.indexOf('第五百六十三条');
  if (hit563 < 3) throw new Error('demo needs article 563 among the hits');
  const bands = band('run', top(codeY[2]) - 3, bot(codeY[4]) + 1) + band('hit563', top(termY[hit563]) - 2, bot(termY[hit563]) - 2);
  s += `</g>`;
  s += `<path d="${rrect(win.x + 0.75, win.y + 0.75, win.w - 1.5, winH - 1.5, 15.25)}" fill="none" stroke="${C.edge}" stroke-width="1.5"/>`;
  s += `<path d="M${win.x + 16} ${win.y + 2}H${win.x + win.w - 16}" stroke="#FFFFFF" stroke-opacity=".10" stroke-width="1.5"/>`;
  LIGHTS.forEach((c, i) => { s += `<path d="${circ(win.x + 24 + i * 22, win.y + bar / 2, 6.5)}" fill="${c}"/>`; });
  s += text(win.x + win.w / 2, win.y + bar / 2 + 6, 'demo.py', { fam: 'mono', size: 17, fill: C.title, anchor: 'middle' });
  // first-frame prompt: always on screen, so the loop cross-fades into it instead of a blank window
  s += text(termX, termY[0], '$ ', { ...MONO, fill: C.prompt });

  // ---------- timeline ----------
  const TYPE = 0.035;
  const t = { pip: 0.5, out1: 1.7, code: 2.15, p2: 3.35, type2: 3.55, run: 4.15, hits: 4.45, end: 4.95, out: 11.3, gone: 11.85 };
  const content = [];

  // editor lines (line number + code)
  CODE.forEach((rs, i) => {
    const id = `code${i + 1}`;
    const r = runs(codeX, codeY[i], rs);
    if (r.end > win.x + win.w - 24) throw new Error(`demo code line ${i + 1} too wide (${Math.round(r.end)})`);
    content.push(`<g id="${id}">${text(gx + 18, codeY[i], String(i + 1), { ...MONO, fill: C.gutter, anchor: 'end' })}${r.s}</g>`);
    fadeIn(id, t.code + i * 0.2, { rise: 4 });
  });

  // a typed command: text + cover + caret; the "$ " is drawn separately
  const caretW = width('m', MONO);
  const typed = (n, yy, cmd, t0, { prompt = true, show = 0 } = {}) => {
    const cx0 = termX + width('$ ', MONO), cw = width(cmd, MONO);
    let g = '';
    if (prompt) g += text(termX, yy, '$ ', { ...MONO, fill: C.prompt });
    g += text(cx0, yy, cmd, { ...MONO, fill: C.plain });
    g += `<rect id="cov${n}" x="${f(cx0 - 1)}" y="${f(yy - SIZE)}" width="${f(cw + 4)}" height="${LH}" fill="${C.term}"/>`;
    content.push(`<g id="p${n}">${g}</g>`);
    const t1 = t0 + cmd.length * TYPE;
    if (prompt) anim(`p${n}`, [[0, { opacity: 0 }], [show, { opacity: 0 }], [show + 0.01, { opacity: 1 }], [T, { opacity: 1 }]]);
    anim(`cov${n}`, [
      [0, { opacity: 1, transform: 'translateX(0)' }],
      [t0, { opacity: 1, transform: 'translateX(0)', 'animation-timing-function': `steps(${cmd.length},end)` }],
      [t1, { opacity: 1, transform: `translateX(${f(cw + 2)}px)` }],
      [t1 + 0.01, { opacity: 0, transform: `translateX(${f(cw + 2)}px)` }],
      [T, { opacity: 0, transform: `translateX(${f(cw + 2)}px)` }],
    ]);
    return { t1, cx0, cw };
  };
  const caret = (id, x, yy) => `<rect id="${id}" x="${f(x)}" y="${f(yy - SIZE + 3)}" width="${f(caretW)}" height="${SIZE + 4}" fill="${BRAND[400]}"/>`;

  // line 1: pip install. Its caret lives outside the fading content: it is part of the first frame.
  const pip = typed(1, termY[0], 'pip install devnors-data', t.pip, { prompt: false });
  const firstCaret = caret('car1', pip.cx0, termY[0]);   // drawn last, above the typing cover
  anim('car1', [
    [0, { opacity: 1, transform: 'translateX(0)' }],
    [t.pip, { opacity: 1, transform: 'translateX(0)', 'animation-timing-function': 'steps(24,end)' }],
    [pip.t1, { opacity: 1, transform: `translateX(${f(pip.cw)}px)` }],
    [pip.t1 + 0.25, { opacity: 1, transform: `translateX(${f(pip.cw)}px)` }],
    [pip.t1 + 0.26, { opacity: 0, transform: `translateX(${f(pip.cw)}px)` }],
    [t.gone, { opacity: 0, transform: 'translateX(0)' }],
    [t.gone + 0.01, { opacity: 1, transform: 'translateX(0)' }],
    [T, { opacity: 1, transform: 'translateX(0)' }],
  ]);
  content.push(`<g id="o1">${text(termX, termY[1], `Successfully installed devnors-data-${VERSION}`, { ...MONO, fill: C.dim })}</g>`);
  fadeIn('o1', t.out1, { rise: 0 });

  // line 3: python demo.py, with its own caret
  const run = typed(2, termY[2], 'python demo.py', t.type2, { show: t.p2 });
  content.push(caret('car2', run.cx0, termY[2]));
  anim('car2', [
    [0, { opacity: 0, transform: 'translateX(0)' }],
    [t.p2, { opacity: 0, transform: 'translateX(0)' }],
    [t.p2 + 0.01, { opacity: 1, transform: 'translateX(0)' }],
    [t.type2, { opacity: 1, transform: 'translateX(0)', 'animation-timing-function': 'steps(14,end)' }],
    [run.t1, { opacity: 1, transform: `translateX(${f(run.cw)}px)` }],
    [run.t1 + 0.2, { opacity: 1, transform: `translateX(${f(run.cw)}px)` }],
    [run.t1 + 0.21, { opacity: 0, transform: `translateX(${f(run.cw)}px)` }],
    [T, { opacity: 0, transform: `translateX(${f(run.cw)}px)` }],
  ]);

  // output: article_no and source_url, as print() writes them (one space apart)
  DEMO_HITS.forEach((no, i) => {
    const id = `hit${i + 1}`, yy = termY[3 + i];
    const nw = width(no + ' ', MONO);
    content.push(`<g id="${id}">${text(termX, yy, no, { ...MONO, fill: C.art })}${text(termX + nw, yy, SOURCE_URL, { ...MONO, fill: C.url })}</g>`);
    if (termX + nw + width(SOURCE_URL, MONO) > win.x + win.w - 24) throw new Error('demo output line too wide');
    fadeIn(id, t.hits + i * 0.12, { rise: 4 });
  });

  // final prompt with a blinking caret (blinks only during the hold)
  content.push(`<g id="p3">${text(termX, termY[6], '$ ', { ...MONO, fill: C.prompt })}${caret('car3', termX + width('$ ', MONO), termY[6])}</g>`);
  anim('p3', [[0, { opacity: 0 }], [t.end, { opacity: 0 }], [t.end + 0.01, { opacity: 1 }], [T, { opacity: 1 }]]);
  {
    const st = [[0, { opacity: 1 }], [t.end, { opacity: 1 }]];
    for (let k = t.end + 0.5; k + 1 < t.out; k += 1) st.push([k, { opacity: 1 }], [k + 0.01, { opacity: 0 }], [k + 0.5, { opacity: 0 }], [k + 0.51, { opacity: 1 }]);
    st.push([T, { opacity: 1 }]);
    anim('car3', st);
  }

  // bands: the query lines while the script runs, then the 563 hit for the rest of the hold
  anim('run', [[0, { opacity: 0 }], [t.run, { opacity: 0 }], [t.run + 0.2, { opacity: 1 }], [t.end, { opacity: 1 }], [t.end + 0.3, { opacity: 0 }], [T, { opacity: 0 }]]);
  anim('hit563', [[0, { opacity: 0 }], [t.end, { opacity: 0 }], [t.end + 0.4, { opacity: 1 }], [T, { opacity: 1 }]]);

  // cross-fade: the whole session fades out, leaving the first frame ("$" + caret on line 1)
  anim('content', [[0, { opacity: 1 }], [t.out, { opacity: 1, 'animation-timing-function': 'ease-in-out' }], [t.gone, { opacity: 0 }], [T, { opacity: 0 }]]);
  // un-animated state = final frame: hide covers, typing carets and the transient band
  css.push('#cov1,#cov2,#car1,#car2,#run{opacity:0}');
  css.push('@media (prefers-reduced-motion:reduce){*{animation:none!important}}');

  const title = `Terminal demo: pip install devnors-data, then demo.py searches the Civil Code for 合同解除 (contract termination) and prints articles ${DEMO_HITS.join(', ')}, each with its official source_url on flk.npc.gov.cn`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <title>${title}</title>
  <defs>${defs}</defs>
  ${s}
  <g id="content">${bands}${content.join('\n  ')}</g>
  ${firstCaret}
</svg>
`;
  return { svg, css: css.join('\n'), title, H };
}
