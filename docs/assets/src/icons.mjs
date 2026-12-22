// Devnors icon set: 64x64 tile (#1F53FF, r=16, top highlight) + white line glyph.
// Copied from the shared Devnors README design system (the MCP repo uses the same tokens and icons).
// Glyphs are drawn on a 24-unit grid (live area 2..22) and mapped into the tile's 16..48 box,
// so the stroke stays exactly STROKE units in the 64 viewBox.
import { f, xform, rrect, circ } from './geom.mjs';

export const STROKE = 2.5;
const G = 32 / 24, O = 16;                     // 24-grid -> 64 tile
const c = (cx, cy, r) => circ(cx, cy, r);      // circle helper (24-grid)

// circle-circle intersection (upper point = smaller y when pickUpper)
function cci(c1, r1, c2, r2, pickUpper = true) {
  const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const xm = c1[0] + a * dx / d, ym = c1[1] + a * dy / d;
  const p1 = [xm + h * dy / d, ym - h * dx / d], p2 = [xm - h * dy / d, ym + h * dx / d];
  return pickUpper ? (p1[1] < p2[1] ? p1 : p2) : (p1[1] < p2[1] ? p2 : p1);
}
function cloud() {
  const L = [7.5, 15], rL = 4, M = [12.5, 11], rM = 5.5, R = [17, 14.75], rR = 4.25;
  const base = 19;
  const pRM = cci(R, rR, M, rM), pML = cci(M, rM, L, rL);
  return `M${f(L[0])} ${base}H${f(R[0])}A${rR} ${rR} 0 0 0 ${f(pRM[0])} ${f(pRM[1])}` +
    `A${rM} ${rM} 0 0 0 ${f(pML[0])} ${f(pML[1])}A${rL} ${rL} 0 0 0 ${f(L[0])} ${base}Z`;
}
function rosette(cx, cy, r0, amp, lobes, N = 64) {
  // smooth polar curve via Catmull-Rom -> cubic Bezier
  const pts = [];
  for (let i = 0; i < N; i++) { const t = (i / N) * 2 * Math.PI - Math.PI / 2; const r = r0 + amp * Math.cos(lobes * (t + Math.PI / 2)); pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
const dot = (x, y) => `M${x} ${y}L${x} ${f(y + 0.01)}`; // zero-length stroke -> round dot

// ---- glyphs (24-grid, stroked) ----
export const GLYPHS = {
  // 8 data domains
  legal: { zh: '法律', d: 'M12 3.5V20.5M7.5 20.5H16.5M4 7H20M6 7L3.25 13.5M6 7L8.75 13.5M18 7L15.25 13.5M18 7L20.75 13.5' +
      'M2.5 13.5H9.5A3.5 3.5 0 0 1 2.5 13.5ZM14.5 13.5H21.5A3.5 3.5 0 0 1 14.5 13.5Z' },
  enterprise: { zh: '企业', d: 'M3 20.5H21M5 20.5V5A1.75 1.75 0 0 1 6.75 3.25H13.25A1.75 1.75 0 0 1 15 5V20.5M15 9H17.25A1.75 1.75 0 0 1 19 10.75V20.5' +
      'M8.25 7.5H11.75M8.25 11H11.75M8.25 14.5H11.75M8.5 20.5V17.75H11.5V20.5' },
  content: { zh: '内容流量', d: 'M3 20.5H21M3.5 16L9 10.5L12.5 14L20 6.5M15 6.5H20V11.5' },
  research: { zh: '学术', d: 'M12 6.75C10.25 5 7.5 4.25 3 4.25V17.75C7.5 17.75 10.25 18.5 12 20.25C13.75 18.5 16.5 17.75 21 17.75V4.25C16.5 4.25 13.75 5 12 6.75ZM12 6.75V20.25' },
  trade: { zh: '海关', d: 'M2.75 13H21.25L18.75 18H5.25ZM6 13V8.5H11.75V13M11.75 8.5V5.25H17.5V13M2.75 21.5Q5 20 7.25 21.5Q9.5 23 11.75 21.5Q14 20 16.25 21.5Q18.5 23 21.25 21.5' },
  tender: { zh: '招投标', d: 'M8.25 4.75H6.5A1.75 1.75 0 0 0 4.75 6.5V19.75A1.75 1.75 0 0 0 6.5 21.5H17.5A1.75 1.75 0 0 0 19.25 19.75V6.5A1.75 1.75 0 0 0 17.5 4.75H15.75' +
      'M9.75 2.75H14.25A1.5 1.5 0 0 1 15.75 4.25V5.25A1.5 1.5 0 0 1 14.25 6.75H9.75A1.5 1.5 0 0 1 8.25 5.25V4.25A1.5 1.5 0 0 1 9.75 2.75Z' +
      'M11.5 11.25H15.75M11.5 16H15.75' + dot(8.25, 11.25) + dot(8.25, 16) },
  education: { zh: '教育', d: 'M12 4.25L21.5 9L12 13.75L2.5 9ZM6.25 11V15.75C6.25 17.25 8.75 19 12 19C15.25 19 17.75 17.25 17.75 15.75V11M21.5 9V14.5' },
  cloud: { zh: '云服务', d: cloud() },
  // 10 feature icons
  key: { zh: 'API Key', d: c(7.75, 16.25, 4.5) + 'M11 13L20.5 3.5M15.5 8.5L18.25 11.25M18.25 5.75L20.75 8.25' },
  endpoint: { zh: '一个端点', d: 'M3 5.5C7.5 5.5 8.5 12 12.5 12M3 18.5C7.5 18.5 8.5 12 12.5 12M3 12H18.5M15 8.5L18.5 12L15 15.5M21.25 6V18' },
  'source-check': { zh: '官方出处', d: rosette(12, 12, 8.75, 1.15, 8) + 'M8.5 12.25L11 14.75L15.75 9.75' },
  agent: { zh: 'AI Agent', d: 'M7 8H17A3 3 0 0 1 20 11V17A3 3 0 0 1 17 20H7A3 3 0 0 1 4 17V11A3 3 0 0 1 7 8ZM12 8V4.5M2 13V15.5M22 13V15.5M9.25 13.25V14.75M14.75 13.25V14.75' + dot(12, 3.5) },
  retry: { zh: '自动重试', d: 'M20.5 12A8.5 8.5 0 1 1 18.01 5.99L19.75 7.75M19.75 3.25V7.75H15.25' },
  pagination: { zh: '分页', d: 'M8.25 3.5H18A2 2 0 0 1 20 5.5V16.25M6 7.25H14.25A2 2 0 0 1 16.25 9.25V19A2 2 0 0 1 14.25 21H6A2 2 0 0 1 4 19V9.25A2 2 0 0 1 6 7.25ZM8.75 11.25L11.5 14.125L8.75 17' },
  'structured-error': { zh: '结构化错误', d: 'M8 4C6.25 4 5.75 5 5.75 6.75V9.5C5.75 11 5 12 3.5 12C5 12 5.75 13 5.75 14.5V17.25C5.75 19 6.25 20 8 20' +
      'M16 4C17.75 4 18.25 5 18.25 6.75V9.5C18.25 11 19 12 20.5 12C19 12 18.25 13 18.25 14.5V17.25C18.25 19 17.75 20 16 20M12 7.75V12.75' + dot(12, 16.25) },
  'billing-yuan': { zh: '按次计费', d: c(12, 12, 9) + 'M8.75 6.75L12 11.25L15.25 6.75M12 11.25V17.5M8.75 12H15.25M8.75 14.75H15.25' },
  'mcp-plug': { zh: 'MCP', d: 'M9.5 2.75V7.25M14.5 2.75V7.25M6 7.25H18V11.5A6 6 0 0 1 6 11.5ZM12 17.5V21.5' },
  python: { zh: 'Python', d: 'M5 4.25H19A2.75 2.75 0 0 1 21.75 7V17A2.75 2.75 0 0 1 19 19.75H5A2.75 2.75 0 0 1 2.25 17V7A2.75 2.75 0 0 1 5 4.25ZM6.25 9.25L9 12L6.25 14.75M10.5 9.25L13.25 12L10.5 14.75M14.75 9.25L17.5 12L14.75 14.75' },
};
// auxiliary glyphs (used inside components, not exported as tiles)
Object.assign(GLYPHS, {
  external: { zh: '外链', d: 'M7 17L17 7M8.5 7H17V15.5' },
  check: { zh: '完成', d: 'M5 12.5L10 17.5L19 7' },
  chevron: { zh: '展开', d: 'M9 6L15 12L9 18' },
});
export const DOMAIN_ICONS = ['legal', 'enterprise', 'content', 'research', 'trade', 'tender', 'education', 'cloud'];
export const FEATURE_ICONS = ['key', 'endpoint', 'source-check', 'agent', 'retry', 'pagination', 'structured-error', 'billing-yuan', 'mcp-plug', 'python'];

// glyph path in 64-tile coordinates
export const glyph64 = (name, x = 0, y = 0, size = 64) => xform(GLYPHS[name].d, G * size / 64, x + O * size / 64, y + O * size / 64);

// full icon as standalone SVG (path-only; one linearGradient for the highlight)
export function iconSVG(name, { tile = '#1F53FF', ink = '#FFFFFF', highlight = true } = {}) {
  const id = 'hl';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">` +
    (highlight ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>` : '') +
    `<path fill="${tile}" d="${rrect(0, 0, 64, 64, 16)}"/>` +
    (highlight ? `<path fill="url(#${id})" d="${rrect(0, 0, 64, 64, 16)}"/>` : '') +
    `<path stroke="${ink}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round" d="${glyph64(name)}"/></svg>\n`;
}
// icon as an inline group (for sheets): unique gradient id per use
export function iconGroup(name, x, y, size, uid) {
  const s = size / 64;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><defs><linearGradient id="hl-${uid}" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>` +
    `<path fill="#1F53FF" d="${rrect(0, 0, 64, 64, 16)}"/><path fill="url(#hl-${uid})" d="${rrect(0, 0, 64, 64, 16)}"/>` +
    `<path stroke="#FFFFFF" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${glyph64(name)}"/></g>`;
}
