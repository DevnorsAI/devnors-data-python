// GitHub social preview (exactly 1280x640; upload it in Settings -> General -> Social preview).
// Shown small in link cards, so the type is large: Chinese headline first, English line under it,
// the install command and the repo URL. Right side: the 8 data-domain icons.
import { f, rrect } from './geom.mjs';
import { BRAND } from './tokens.mjs';
import { glyph64 } from './icons.mjs';
import { text, width, mark } from './kit.mjs';
import { REPO_URL } from './content.mjs';

export const W = 1280, H = 640;
const DOMAINS = [['legal', '法律'], ['enterprise', '企业'], ['trade', '海关'], ['research', '学术'],
  ['tender', '招投标'], ['education', '教育'], ['content', '内容'], ['cloud', '云服务']];

export function social() {
  const ink = '#F1F5FF', muted = '#9AA6C4', brand = BRAND[300];
  let s = '';
  const L = 80;
  // lockup
  s += mark(L, 72, 64);
  s += text(L + 64 + 20, 72 + 32 + 14, 'Devnors 数据', { size: 38, w: 700, fill: ink });
  {
    const x = L + 64 + 20 + width('Devnors 数据', { size: 38, w: 700 }) + 18, lab = 'Python SDK';
    const w = width(lab, { fam: 'mono', size: 26, w: 500 }) + 40;
    s += `<path d="${rrect(x + 1, 82, w - 2, 44, 22)}" fill="#14204A" stroke="#2B3F8F" stroke-width="2"/>`;
    s += text(x + 20, 113, lab, { fam: 'mono', size: 26, fill: brand });
  }
  // headline
  s += text(L - 4, 262, '一个 API Key，', { size: 84, w: 700, fill: ink });
  s += text(L - 4, 362, '调用所有数据', { size: 84, w: 700, fill: brand });
  s += text(L, 428, 'One API key for all the data, built for AI agents', { size: 30, w: 400, fill: muted });
  // install pill
  {
    const cmd = 'pip install devnors-data', y = 470;
    const w = 28 + width('$ ' + cmd, { fam: 'mono', size: 30 }) + 32;
    s += `<path d="${rrect(L + 1, y + 1, w - 2, 66, 16)}" fill="#0E1530" stroke="#27324F" stroke-width="2"/>`;
    s += text(L + 28, y + 44, '$ ', { fam: 'mono', size: 30, fill: BRAND[400] });
    s += text(L + 28 + width('$ ', { fam: 'mono', size: 30 }), y + 44, cmd, { fam: 'mono', size: 30, fill: ink });
  }
  s += text(L, 590, REPO_URL, { fam: 'mono', size: 26, fill: muted });

  // domain grid, 4 x 2
  const N = 92, cw = 112, rh = 176, gx = 1280 - 80 - 4 * cw + (cw - N) / 2, gy = 168;
  DOMAINS.forEach(([ic, zh], i) => {
    const x = gx + (i % 4) * cw, y = gy + Math.floor(i / 4) * rh;
    s += `<path fill="${BRAND[600]}" d="${rrect(x, y, N, N, N * 0.25)}"/><path fill="url(#hl)" d="${rrect(x, y, N, N, N * 0.25)}"/>`;
    s += `<path stroke="#FFFFFF" stroke-width="${f(2.5 * N / 64)}" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${glyph64(ic, x, y, N)}"/>`;
    s += text(x + N / 2, y + N + 44, zh, { size: 28, w: 500, fill: ink, anchor: 'middle' });
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <title>Devnors 数据 Python SDK: 一个 API Key，调用所有数据</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="${W}" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0A0F1E"/><stop offset="1" stop-color="#0B1430"/></linearGradient>
    <radialGradient id="glow" cx="980" cy="300" r="560" gradientUnits="userSpaceOnUse" gradientTransform="translate(980 300) scale(1 .7) translate(-980 -300)"><stop offset="0" stop-color="${BRAND[600]}" stop-opacity=".42"/><stop offset=".45" stop-color="${BRAND[600]}" stop-opacity=".16"/><stop offset="1" stop-color="${BRAND[600]}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx="160" cy="60" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BRAND[400]}" stop-opacity=".16"/><stop offset="1" stop-color="${BRAND[400]}" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.6" fill="#8B949E" fill-opacity=".18"/></pattern>
    <radialGradient id="fade" cx="900" cy="320" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BRAND[400]}" stop-opacity="0"/><stop offset=".5" stop-color="${BRAND[400]}" stop-opacity=".9"/><stop offset="1" stop-color="${BRAND[400]}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" fill="url(#glow2)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#m)"/>
  <path d="M0 1H${W}" stroke="url(#shine)" stroke-width="2"/>
  ${s}
</svg>
`;
}
