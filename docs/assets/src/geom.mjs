// geometry helpers shared by the design-system build
// Copied from the shared Devnors README design system (the MCP repo uses the same tokens and icons).
export const f = n => (Math.round(n * 100) / 100).toString();
// rounded polygon (convex or not) -> path d. pts=[[x,y]...], radii=[r...] (per vertex)
export function roundPoly(pts, radii) {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const r = Array.isArray(radii) ? radii[i] : radii;
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    const u1 = [v1[0] / l1, v1[1] / l1], u2 = [v2[0] / l2, v2[1] / l2];
    const ang = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    const t = r / Math.tan(ang / 2);
    const a = [p1[0] + u1[0] * t, p1[1] + u1[1] * t], b = [p1[0] + u2[0] * t, p1[1] + u2[1] * t];
    const cross = u1[0] * u2[1] - u1[1] * u2[0];
    const sweep = cross < 0 ? 1 : 0;
    d += (i === 0 ? 'M' : 'L') + f(a[0]) + ' ' + f(a[1]) + (r > 0 ? `A${f(r)} ${f(r)} 0 0 ${sweep} ${f(b[0])} ${f(b[1])}` : '');
  }
  return d + 'Z';
}
// rounded rect as path
export const rrect = (x, y, w, h, r) =>
  `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`;
// circle as path (two arcs)
export const circ = (cx, cy, r) =>
  `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;

// Devnors "D" mark glyph, measured from the official 770x761 PNG (least-squares edge fits).
// The chevron is slightly asymmetric in the original (lower arm a touch steeper); we keep that.
export function markGlyph() {
  const w = 105.2, r = w / 2;
  // left piece: half hexagon, right edge x=297, left edge x=188.5, diagonals slope +-0.644
  const A = [297, 166.2], B = [188.5, 236.1], C = [188.5, 476.7], D = [297, 546.6];
  const left = roundPoly([A, B, C, D], [21.7, 41, 41, 21.7]);
  // chevron centrelines
  const S = [378.6, 169.7], E = [375.9, 563.5];
  const u1 = norm([1, 0.6423]), u2 = norm([1, -0.6695]);      // top arm goes down-right, bottom arm goes up-right
  const n1 = [-u1[1], u1[0]], n2 = [u2[1], -u2[0]];            // normals pointing into the bowl (down-left / up-left)
  const xr = 557.5;
  // circle centre c=(a,b), radius R tangent to both centrelines, rightmost point at xr
  const solve = b => { // a from top-line tangency: n1.(c-S) = R = xr - a
    const a = (xr - (n1[1] * (b - S[1])) + n1[0] * S[0]) / (1 + n1[0]);
    const R = xr - a; const d2 = n2[0] * (a - E[0]) + n2[1] * (b - E[1]);
    return { a, R, err: d2 - R };
  };
  let lo = 250, hi = 480; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; (solve(lo).err * solve(m).err <= 0) ? hi = m : lo = m; }
  const b = (lo + hi) / 2, { a, R } = solve(b);
  const T1 = [a - R * n1[0], b - R * n1[1]], T2 = [a - R * n2[0], b - R * n2[1]];
  const P = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const o1 = P(S, n1, -r), o2 = P(T1, n1, -r), o3 = P(T2, n2, -r), o4 = P(E, n2, -r);
  const i4 = P(E, n2, r), i3 = P(T2, n2, r), i2 = P(T1, n1, r), i1 = P(S, n1, r);
  const capBot = P(E, [-1, 0], r), capTop = P(S, [-1, 0], r);
  const chev = `M${f(o1[0])} ${f(o1[1])}L${f(o2[0])} ${f(o2[1])}A${f(R + r)} ${f(R + r)} 0 0 1 ${f(o3[0])} ${f(o3[1])}L${f(o4[0])} ${f(o4[1])}` +
    `A${f(r)} ${f(r)} 0 0 1 ${f(capBot[0])} ${f(capBot[1])}A${f(r)} ${f(r)} 0 0 1 ${f(i4[0])} ${f(i4[1])}` +
    `L${f(i3[0])} ${f(i3[1])}A${f(R - r)} ${f(R - r)} 0 0 0 ${f(i2[0])} ${f(i2[1])}L${f(i1[0])} ${f(i1[1])}` +
    `A${f(r)} ${f(r)} 0 0 1 ${f(capTop[0])} ${f(capTop[1])}A${f(r)} ${f(r)} 0 0 1 ${f(o1[0])} ${f(o1[1])}Z`;
  const bbox = { x0: 188.5, x1: a + R + r, y0: S[1] - r, y1: E[1] + r };
  return { left, chev, bbox, a, b, R };
}
function norm(v) { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; }
// transform a path d (absolute M/L/H/V/A/C/Q/Z only) by scale s and translate tx,ty
export function xform(d, s, tx, ty) {
  return d.replace(/([MLHVACQZ])([^MLHVACQZ]*)/g, (m, c, args) => {
    const n = args.trim().length ? args.trim().replace(/(\d)-/g, '$1 -').split(/[\s,]+/).map(Number) : [];
    const X = v => f(v * s + tx), Y = v => f(v * s + ty);
    if (c === 'M' || c === 'L') { let o = ''; for (let i = 0; i < n.length; i += 2) o += (i ? ' ' : '') + X(n[i]) + ' ' + Y(n[i + 1]); return c + o; }
    if (c === 'H') return c + X(n[0]);
    if (c === 'V') return c + Y(n[0]);
    if (c === 'A') { let o = ''; for (let i = 0; i < n.length; i += 7) o += (i ? ' ' : '') + f(n[i] * s) + ' ' + f(n[i + 1] * s) + ` ${n[i + 2]} ${n[i + 3]} ${n[i + 4]} ` + X(n[i + 5]) + ' ' + Y(n[i + 6]); return c + o; }
    if (c === 'C' || c === 'Q') return c + n.map((v, i) => i % 2 ? Y(v) : X(v)).join(' ');
    return c;
  });
}
// mark in an N-unit tile (radius 25%), glyph centred, height = 0.655 of tile
export function markSVGInner(N = 64, { tile = '#1F53FF', glyph = '#ffffff', x = 0, y = 0, radius = 0.25 } = {}) {
  const g = markGlyph();
  const gh = g.bbox.y1 - g.bbox.y0, gw = g.bbox.x1 - g.bbox.x0;
  const s = (N * 0.655) / gh;
  const tx = x + (N - gw * s) / 2 - g.bbox.x0 * s, ty = y + (N - gh * s) / 2 - g.bbox.y0 * s;
  return `<path fill="${tile}" d="${rrect(x, y, N, N, N * radius)}"/><path fill="${glyph}" d="${xform(g.left, s, tx, ty)}${xform(g.chev, s, tx, ty)}"/>`;
}
