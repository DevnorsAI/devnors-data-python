// Devnors README visual system — design tokens (single source of truth).
// Copied from the shared Devnors README design system (the MCP repo uses the same tokens and icons).
// Units are SVG user units on a 1600-wide canvas (GitHub shows it ~830px wide, so 1 unit ~ 0.52px).

export const BRAND = {
  50: '#EBF0FF',   // official tint (light)
  100: '#D6E0FF',
  200: '#BFCCFF',
  300: '#A8B8FF',  // official brand ink on dark
  400: '#6E8BFF',
  500: '#4470FF',
  600: '#1F53FF',  // PRIMARY
  700: '#0036E6',  // official hover
  800: '#002AB3',
  900: '#0B1E6B',
  950: '#0E1A3D',  // official tint (dark)
};

// syntax colours for the code window (the window is dark in both themes)
export const SYNTAX = {
  plain: '#E6EDF3', kw: '#8EA6FF', fn: '#7DD3FC', str: '#86EFAC', num: '#FDBA74',
  com: '#7584A6', punc: '#94A3B8', prompt: '#6E8BFF', out: '#C9D1D9',
};
// traffic lights (generic window chrome, slightly softened)
export const LIGHTS = ['#F2665E', '#F4BE4F', '#3EC26A'];

export const THEMES = {
  light: {
    name: 'light', page: '#FFFFFF',
    stage0: '#FFFFFF', stage1: '#F3F6FF', stageBorder: '#E2E8F0',
    dot: '#94A3B8', dotOp: 0.42, glowOp: 0.20, haloOp: 0.16, shineOp: 0.55,
    surface: '#FFFFFF', surface2: '#F8FAFC', border: '#E2E8F0', borderStrong: '#CBD5E1',
    ink: '#0F172A', ink2: '#334155', muted: '#64748B', faint: '#94A3B8',
    brandInk: '#1F53FF', tint: '#EBF0FF', tintBorder: '#D6E0FF', link: '#1F53FF', ok: '#16A34A',
    win: '#0B1020', winBar: '#10182E', winHair: '#1C2640', winTitle: '#8792AE', winHl: '#1F53FF', winHlOp: 0.22,
    cardTopHl: 0,
    shadowCard: [{ dy: 2, b: 4, c: '#0F172A', o: 0.06 }, { dy: 18, b: 28, c: '#0F172A', o: 0.08 }, { dy: 30, b: 48, c: '#1F53FF', o: 0.12 }],
    shadowWin: [{ dy: 4, b: 8, c: '#0F172A', o: 0.12 }, { dy: 30, b: 44, c: '#0F172A', o: 0.20 }],
  },
  dark: {
    name: 'dark', page: '#0D1117',
    stage0: '#0D1117', stage1: '#0A0F1E', stageBorder: '#30363D',
    dot: '#8B949E', dotOp: 0.22, glowOp: 0.40, haloOp: 0.20, shineOp: 0.9,
    surface: '#161B22', surface2: '#1C2129', border: '#30363D', borderStrong: '#3D444D',
    ink: '#E6EDF3', ink2: '#C9D1D9', muted: '#8B949E', faint: '#6E7681',
    brandInk: '#A8B8FF', tint: '#0E1A3D', tintBorder: '#22357A', link: '#A8B8FF', ok: '#3FB950',
    win: '#0E1424', winBar: '#131B30', winHair: '#27324F', winTitle: '#8792AE', winHl: '#4470FF', winHlOp: 0.22,
    cardTopHl: 0.07,
    shadowCard: [{ dy: 2, b: 4, c: '#000000', o: 0.35 }, { dy: 24, b: 44, c: '#000000', o: 0.45 }, { dy: 0, b: 64, c: '#1F53FF', o: 0.20 }],
    shadowWin: [{ dy: 4, b: 8, c: '#000000', o: 0.40 }, { dy: 30, b: 52, c: '#000000', o: 0.55 }, { dy: 0, b: 72, c: '#1F53FF', o: 0.22 }],
  },
};

export const TYPE = {
  // name: [size, lineHeight, weight, family]
  display: [64, 76, 700, 'sans'],
  title: [44, 56, 700, 'sans'],
  heading: [34, 44, 700, 'sans'],
  body: [30, 44, 400, 'sans'],
  bodyStrong: [30, 44, 500, 'sans'],
  small: [26, 40, 400, 'sans'],
  label: [24, 32, 500, 'sans'],
  code: [30, 46, 400, 'mono'],
  codeSmall: [24, 36, 400, 'mono'],
  micro: [22, 28, 500, 'mono'],   // decorative only (window titles, field names)
};
export const FONTS = {
  sans: 'Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif',
  mono: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace',
};
export const SPACE = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128];
export const RADIUS = { stage: 28, window: 20, card: 20, block: 12, chip: 999, tile: '25%', bubble: 24 };
export const STROKES = { hairline: 2, icon: 2.5, focus: 3 };
export const MOTION = {
  ease: 'cubic-bezier(.2,.8,.2,1)', easeInOut: 'cubic-bezier(.65,0,.35,1)',
  fast: '240ms', base: '400ms', slow: '700ms', stagger: '120ms', typePerChar: '35ms',
  loopMax: '12s', finalHoldMin: '4s',
};
