// Drawing kit: SVG primitives built on the tokens. Every function returns an SVG string.
// Copied from the shared Devnors README design system (same tokens in both repos); codeWindow gained a line-number gutter.
import { f, rrect, circ, markGlyph, xform } from './geom.mjs';
import { glyph64, GLYPHS } from './icons.mjs';
import { textWidth } from './measure.mjs';
import { BRAND, SYNTAX, LIGHTS, FONTS } from './tokens.mjs';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CJK = /[　-〿㐀-鿿＀-￯‘-”《》]/;

// width of a string in a family (sans/mono), splitting CJK runs like the renderer will
export function width(s, { fam = 'sans', w = 400, size = 28 } = {}) {
  let tot = 0;
  for (const [run, cjk] of splitCJK(s)) tot += textWidth(run, { family: cjk || fam === 'sans' ? 'Noto Sans SC' : 'JetBrains Mono', weight: cjk ? (fam === 'mono' ? 400 : w) : w, size });
  return tot;
}
export function splitCJK(s) {
  const out = []; let cur = '', curC = null;
  for (const ch of s) { const c = CJK.test(ch); if (curC === null || c === curC) { cur += ch; curC = c; } else { out.push([cur, curC]); cur = ch; curC = c; } }
  if (cur) out.push([cur, curC]);
  return out;
}

// text: one <text> per font run, each with its own x (resvg falls back to bold Noto for mixed runs otherwise)
export function text(x, y, s, { fam = 'sans', w = 400, size = 28, fill = '#000', anchor = 'start', op, ls } = {}) {
  const total = width(s, { fam, w, size });
  let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  let out = '';
  for (const [run, cjk] of splitCJK(s)) {
    const family = cjk || fam === 'sans' ? FONTS.sans : FONTS.mono;
    const ww = cjk && fam === 'mono' ? 400 : w;
    out += `<text x="${f(cx)}" y="${f(y)}" font-family="${family}" font-weight="${ww}" font-size="${size}" fill="${fill}"${op != null ? ` fill-opacity="${op}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''} xml:space="preserve">${esc(run)}</text>`;
    cx += textWidth(run, { family: cjk || fam === 'sans' ? 'Noto Sans SC' : 'JetBrains Mono', weight: ww, size });
  }
  return out;
}

// a code line: runs = [[text, colourKey|hex], ...]
export function codeLine(x, y, runs, { size = 30, syn = SYNTAX } = {}) {
  let cx = x, out = '';
  for (const [s, c] of runs) {
    const fill = syn[c] || c;
    out += text(cx, y, s, { fam: 'mono', size, fill });
    cx += width(s, { fam: 'mono', size });
  }
  return { svg: out, end: cx };
}

// layered drop shadow filter
export function shadowFilter(id, layers) {
  let s = `<filter id="${id}" x="-25%" y="-25%" width="150%" height="170%" color-interpolation-filters="sRGB">`;
  layers.forEach((L, i) => {
    s += `<feGaussianBlur in="SourceAlpha" stdDeviation="${L.b / 2}" result="b${i}"/><feOffset in="b${i}" dy="${L.dy}" result="o${i}"/>` +
      `<feFlood flood-color="${L.c}" flood-opacity="${L.o}"/><feComposite in2="o${i}" operator="in" result="s${i}"/>`;
  });
  return s + `<feMerge>${layers.map((_, i) => `<feMergeNode in="s${i}"/>`).join('')}<feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

// ---------- stage: the framed background every hero / figure sits on ----------
// glows: [{cx, cy, rx, ry, color, op}]
export function stage(th, W, H, id, { r = 28, glows = [], dotPitch = 32, fadeCx = 0.5, fadeCy = 0.45, fadeR = 0.62 } = {}) {
  const defs = `
  <linearGradient id="${id}-fill" x1="0" y1="0" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${th.stage0}"/><stop offset="1" stop-color="${th.stage1}"/></linearGradient>
  <pattern id="${id}-dots" width="${dotPitch}" height="${dotPitch}" patternUnits="userSpaceOnUse"><path d="${circ(dotPitch / 2, dotPitch / 2, 1.6)}" fill="${th.dot}" fill-opacity="${th.dotOp}"/></pattern>
  <radialGradient id="${id}-fade" cx="${W * fadeCx}" cy="${H * fadeCy}" r="${W * fadeR}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}-fade)"/></mask>
  <clipPath id="${id}-clip"><path d="${rrect(0, 0, W, H, r)}"/></clipPath>
  <linearGradient id="${id}-shine" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BRAND[400]}" stop-opacity="0"/><stop offset=".5" stop-color="${BRAND[400]}" stop-opacity="${th.shineOp}"/><stop offset="1" stop-color="${BRAND[400]}" stop-opacity="0"/></linearGradient>
  ${glows.map((g, i) => `<radialGradient id="${id}-glow${i}" cx="${g.cx}" cy="${g.cy}" r="${g.rx}" gradientTransform="translate(${g.cx} ${g.cy}) scale(1 ${f(g.ry / g.rx)}) translate(${-g.cx} ${-g.cy})" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${g.color}" stop-opacity="${g.op}"/><stop offset=".45" stop-color="${g.color}" stop-opacity="${f(g.op * 0.45)}"/><stop offset="1" stop-color="${g.color}" stop-opacity="0"/></radialGradient>`).join('\n  ')}`;
  const body = `
  <g clip-path="url(#${id}-clip)">
    <rect width="${W}" height="${H}" fill="url(#${id}-fill)"/>
    ${glows.map((g, i) => `<rect width="${W}" height="${H}" fill="url(#${id}-glow${i})"/>`).join('\n    ')}
    <rect width="${W}" height="${H}" fill="url(#${id}-dots)" mask="url(#${id}-mask)"/>
  </g>
  <path d="${rrect(1, 1, W - 2, H - 2, r - 1)}" fill="none" stroke="${th.stageBorder}" stroke-width="2"/>
  <path d="M${r} 1H${W - r}" stroke="url(#${id}-shine)" stroke-width="2" fill="none"/>`;
  return { defs, body };
}

// ---------- code window ----------
export function codeWindow(th, x, y, w, h, { id, title = '', lines = [], size = 30, lh = 46, padX = 40, padTop = 40, hlLine = -1, bar = 60, gutter = 0, gutterFill = '#3D4A6B', titleSize = 22 } = {}) {
  const defs = shadowFilter(`${id}-sh`, th.shadowWin) +
    `<clipPath id="${id}-clip"><path d="${rrect(x, y, w, h, 20)}"/></clipPath>` +
    `<linearGradient id="${id}-hl" x1="${x}" y1="0" x2="${x + w}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${th.winHl}" stop-opacity="${th.winHlOp}"/><stop offset="1" stop-color="${th.winHl}" stop-opacity="0"/></linearGradient>`;
  let s = `<g id="${id}">`;
  s += `<path d="${rrect(x, y, w, h, 20)}" fill="${th.win}" filter="url(#${id}-sh)"/>`;
  s += `<g clip-path="url(#${id}-clip)"><rect x="${x}" y="${y}" width="${w}" height="${bar}" fill="${th.winBar}"/>` +
    `<path d="M${x} ${y + bar}H${x + w}" stroke="${th.winHair}" stroke-width="2"/>`;
  if (hlLine >= 0) s += `<rect x="${x}" y="${f(y + bar + padTop + hlLine * lh - size * 0.95)}" width="${w}" height="${lh}" fill="url(#${id}-hl)"/>` +
    `<rect x="${x}" y="${f(y + bar + padTop + hlLine * lh - size * 0.95)}" width="4" height="${lh}" fill="${th.winHl}"/>`;
  s += `</g>`;
  s += `<path d="${rrect(x + 1, y + 1, w - 2, h - 2, 19)}" fill="none" stroke="${th.winHair}" stroke-width="2"/>`;
  s += `<path d="M${x + 20} ${y + 3}H${x + w - 20}" stroke="#FFFFFF" stroke-opacity=".10" stroke-width="2"/>`;
  LIGHTS.forEach((c, i) => { s += `<path d="${circ(x + 30 + i * 26, y + bar / 2, 7)}" fill="${c}"/>`; });
  if (title) s += text(x + w / 2, y + bar / 2 + titleSize * 0.36, title, { fam: 'mono', size: titleSize, fill: th.winTitle, anchor: 'middle' });
  lines.forEach((runs, i) => {
    if (gutter) s += text(x + padX + gutter - 24, y + bar + padTop + i * lh, String(i + 1), { fam: 'mono', size, fill: gutterFill, anchor: 'end' });
    s += codeLine(x + padX + gutter, y + bar + padTop + i * lh, runs, { size }).svg;
  });
  return { defs, svg: s + `</g>` };
}

// ---------- chip ----------
// kind: 'tint' (brand tint pill), 'outline' (surface + border), 'solid' (brand fill)
export function chip(th, x, y, label, { kind = 'tint', fam = 'sans', size = 24, w = 500, h = 44, icon = null, dot = null, anchor = 'start' } = {}) {
  const tw = width(label, { fam, w, size });
  const padL = icon ? 14 : dot ? 18 : 20, gap = icon ? 10 : dot ? 10 : 0, iconS = icon ? 28 : dot ? 10 : 0;
  const W = padL + iconS + gap + tw + 20;
  const X = anchor === 'end' ? x - W : anchor === 'middle' ? x - W / 2 : x;
  const bg = kind === 'tint' ? th.tint : kind === 'solid' ? BRAND[600] : th.surface;
  const bd = kind === 'tint' ? th.tintBorder : kind === 'solid' ? BRAND[600] : th.border;
  const fg = kind === 'tint' ? th.brandInk : kind === 'solid' ? '#FFFFFF' : th.ink2;
  let s = `<path d="${rrect(X + 1, y + 1, W - 2, h - 2, (h - 2) / 2)}" fill="${bg}" stroke="${bd}" stroke-width="2"/>`;
  if (icon) s += glyph(icon, X + padL + iconS / 2, y + h / 2, iconS, fg, 2.25);
  if (dot) s += `<path d="${circ(X + padL + 5, y + h / 2, 5)}" fill="${dot}"/>`;
  s += text(X + padL + iconS + gap, y + h / 2 + size * 0.35, label, { fam, w, size, fill: fg });
  return { svg: s, w: W, x: X };
}

// glyph only (no tile) at size px, stroke in px
export function glyph(name, cx, cy, g, color, sw = 2.25) {
  // g = size of the 24-unit grid box, centred on (cx, cy)
  return `<path d="${glyph64(name, cx - g, cy - g, 2 * g)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// brand mark (tile + glyph), path only
export function mark(x, y, N, { tile = BRAND[600], ink = '#FFFFFF' } = {}) {
  const g = markGlyph();
  const gh = g.bbox.y1 - g.bbox.y0, gw = g.bbox.x1 - g.bbox.x0;
  const s = (N * 0.655) / gh;
  const tx = x + (N - gw * s) / 2 - g.bbox.x0 * s, ty = y + (N - gh * s) / 2 - g.bbox.y0 * s;
  return `<path fill="${tile}" d="${rrect(x, y, N, N, N * 0.25)}"/><path fill="${ink}" d="${xform(g.left, s, tx, ty)}${xform(g.chev, s, tx, ty)}"/>`;
}

// wrap CJK/latin text into lines that fit maxW
export function wrap(s, maxW, opts) {
  const lines = []; let cur = '';
  for (const ch of s) {
    if (ch === '\n') { lines.push(cur); cur = ''; continue; }
    const nx = cur + ch;
    if (width(nx, opts) > maxW && cur) {
      // keep closing punctuation on the line (kinsoku)
      if (/[，。、；：）」』》！？…]/.test(ch)) { lines.push(nx); cur = ''; continue; }
      // never leave an opening bracket at a line end
      const m = cur.match(/[（「『《“]$/);
      if (m) { lines.push(cur.slice(0, -1)); cur = m[0] + ch; } else { lines.push(cur); cur = ch; }
    } else cur = nx;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------- chat window (MCP demo): generic chrome, no third-party branding ----------
// msgs: [{role:'user', text}, {role:'tool', name, detail}, {role:'assistant', text, link}]
export function chatWindow(th, x, y, w, h, { id, title = '对话', status = 'devnors-data', msgs = [], size = 28, lh = 42, safeRight = null, composer = '继续提问…' } = {}) {
  const bar = 60, pad = 40;
  const R = safeRight ?? (x + w - pad);   // content never crosses this x (e.g. where the result card overlaps)
  const defs = shadowFilter(`${id}-sh`, th.shadowWin) + `<clipPath id="${id}-clip"><path d="${rrect(x, y, w, h, 20)}"/></clipPath>`;
  let s = `<g id="${id}"><path d="${rrect(x, y, w, h, 20)}" fill="${th.win}" filter="url(#${id}-sh)"/>`;
  s += `<g clip-path="url(#${id}-clip)"><rect x="${x}" y="${y}" width="${w}" height="${bar}" fill="${th.winBar}"/><path d="M${x} ${y + bar}H${x + w}" stroke="${th.winHair}" stroke-width="2"/></g>`;
  s += `<path d="${rrect(x + 1, y + 1, w - 2, h - 2, 19)}" fill="none" stroke="${th.winHair}" stroke-width="2"/>`;
  LIGHTS.forEach((c, i) => { s += `<path d="${circ(x + 30 + i * 26, y + bar / 2, 7)}" fill="${c}"/>`; });
  s += text(x + w / 2, y + bar / 2 + 8, title, { size: 22, w: 500, fill: th.winTitle, anchor: 'middle' });
  if (status) {
    const sw = width(status, { fam: 'mono', size: 20 });
    const cx = x + w - 24 - sw - 34;
    s += `<path d="${rrect(cx, y + 14, sw + 46, 32, 16)}" fill="#3FB950" fill-opacity=".12"/>`;
    s += `<path d="${circ(cx + 17, y + 30, 5)}" fill="#3FB950"/>`;
    s += text(cx + 30, y + 37, status, { fam: 'mono', size: 20, fill: '#7EE2A0' });
  }
  let cy = y + bar + 36;
  for (const m of msgs) {
    if (m.role === 'user') {
      const maxW = Math.min(w * 0.68, R - x - pad - 80); const lines = wrap(m.text, maxW, { size });
      const tw = Math.max(...lines.map(l => width(l, { size })));
      const bw = tw + 48, bh = lines.length * lh + 30, bx = R - bw;
      s += `<path d="M${f(bx + 24)} ${cy}H${f(bx + bw - 24)}A24 24 0 0 1 ${f(bx + bw)} ${cy + 24}V${f(cy + bh - 8)}A8 8 0 0 1 ${f(bx + bw - 8)} ${f(cy + bh)}H${f(bx + 24)}A24 24 0 0 1 ${bx} ${f(cy + bh - 24)}V${cy + 24}A24 24 0 0 1 ${f(bx + 24)} ${cy}Z" fill="${BRAND[600]}"/>`;
      lines.forEach((l, i) => { s += text(bx + 24, cy + 15 + size * 0.98 + i * lh, l, { size, fill: '#FFFFFF' }); });
      cy += bh + 22;
    } else if (m.role === 'tool') {
      const nw = width(m.name, { fam: 'mono', size: 24 }), dw = m.detail ? width(m.detail, { size: 22 }) : 0;
      const cw = 16 + 26 + 12 + nw + (m.detail ? 16 + dw : 0) + 16 + 24 + 18, ch = 48;
      s += `<path d="${rrect(x + pad + 1, cy + 1, cw - 2, ch - 2, 12)}" fill="#141C33" stroke="${th.winHair}" stroke-width="2"/>`;
      s += glyph('mcp-plug', x + pad + 16 + 13, cy + ch / 2, 26, SYNTAX.kw, 2.25);
      s += text(x + pad + 16 + 26 + 12, cy + 32, m.name, { fam: 'mono', size: 24, fill: SYNTAX.plain });
      if (m.detail) s += text(x + pad + 16 + 26 + 12 + nw + 16, cy + 32, m.detail, { size: 22, fill: SYNTAX.com });
      s += glyph('check', x + pad + cw - 18 - 12, cy + ch / 2, 22, '#3FB950', 2.5);
      cy += ch + 22;
    } else {
      const ax = x + pad;
      s += `<path d="${circ(ax + 20, cy + 20, 20)}" fill="#1A2440"/>`;
      s += glyph('agent', ax + 20, cy + 20, 22, SYNTAX.kw, 2.1);
      const tx = ax + 56, maxW = R - tx;
      const lines = wrap(m.text, maxW, { size });
      lines.forEach((l, i) => { s += text(tx, cy + 30 + i * (lh + 2), l, { size, fill: SYNTAX.plain }); });
      cy += 30 + (lines.length - 1) * (lh + 2);
      if (m.link) {
        cy += lh + 2;
        const lab = m.linkLabel || '来源';
        s += text(tx, cy, lab, { size: 24, fill: SYNTAX.com });
        const lx = tx + width(lab, { size: 24 }) + 12;
        s += text(lx, cy, m.link, { fam: 'mono', size: 24, fill: SYNTAX.kw });
        s += glyph('external', lx + width(m.link, { fam: 'mono', size: 24 }) + 16, cy - 9, 18, SYNTAX.kw, 2.5);
      }
      cy += 28;
    }
  }
  if (composer) {
    const ch = 56, cyy = y + h - 20 - ch, cx0 = x + 20, cx1 = R + 16;
    s += `<path d="${rrect(cx0 + 1, cyy + 1, cx1 - cx0 - 2, ch - 2, 16)}" fill="#0F172A" fill-opacity=".55" stroke="${th.winHair}" stroke-width="2"/>`;
    s += text(cx0 + 24, cyy + ch / 2 + 9, composer, { size: 24, fill: SYNTAX.com });
    s += `<path d="${circ(cx1 - 32, cyy + ch / 2, 18)}" fill="${BRAND[600]}"/>`;
    s += `<path d="M${f(cx1 - 32)} ${f(cyy + ch / 2 + 8)}V${f(cyy + ch / 2 - 8)}M${f(cx1 - 39)} ${f(cyy + ch / 2 - 1)}L${f(cx1 - 32)} ${f(cyy + ch / 2 - 8)}L${f(cx1 - 25)} ${f(cyy + ch / 2 - 1)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }
  return { defs, svg: s + `</g>`, end: cy };
}
