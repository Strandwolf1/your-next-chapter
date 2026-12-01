const HEX_RE = /^#[0-9a-fA-F]{6}$/;

type RGB = [number, number, number];

function toRgb(hex: string): RGB {
  const h = HEX_RE.test(hex) ? hex : '#C8785C';
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
}

function toHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function mix(a: string, b: string, t: number): string {
  const ra = toRgb(a);
  const rb = toRgb(b);
  return toHex([0, 1, 2].map((i) => ra[i] + (rb[i] - ra[i]) * t) as RGB);
}

/** Move `fg` towards `toward` until it reaches the requested contrast against `bg`. */
export function ensureContrast(fg: string, bg: string, ratio: number, toward: string): string {
  for (let t = 0; t <= 1.0001; t += 0.04) {
    const c = mix(fg, toward, t);
    if (contrast(c, bg) >= ratio) return c;
  }
  return toward;
}

export const INK = '#203331';
export const IVORY = '#F6F2EA';

export function accentTokens(accent: string) {
  const base = HEX_RE.test(accent) ? accent : '#C8785C';
  return {
    '--accent': base,
    '--accent-strong': ensureContrast(base, IVORY, 4.6, INK),
    '--accent-light': ensureContrast(base, INK, 4.6, IVORY),
    '--accent-soft': mix(base, IVORY, 0.82),
    '--accent-wash': mix(base, IVORY, 0.92),
  };
}
