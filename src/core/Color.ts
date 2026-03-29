// Color is stored as 0xRRGGBB (24-bit, no alpha in the grid).
// Transparent pixels in sprites use a sentinel: 0xff000000.

export const TRANSPARENT = 0xff000000;

const hexCache = new Map<number, string>();

/** Convert 0xRRGGBB to '#rrggbb'. Cached for hot-path reuse. */
export function toHex(color: number): string {
  let hex = hexCache.get(color);
  if (hex === undefined) {
    hex = '#' + (color & 0xffffff).toString(16).padStart(6, '0');
    hexCache.set(color, hex);
  }
  return hex;
}

export function rgb(r: number, g: number, b: number): number {
  return ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff);
}

export function r(color: number): number {
  return (color >>> 16) & 0xff;
}

export function g(color: number): number {
  return (color >>> 8) & 0xff;
}

export function b(color: number): number {
  return color & 0xff;
}

export function lerp(a: number, b_: number, t: number): number {
  const ra = r(a), ga = g(a), ba = b(a);
  const rb = r(b_), gb = g(b_), bb = b(b_);
  return rgb(
    (ra + (rb - ra) * t) | 0,
    (ga + (gb - ga) * t) | 0,
    (ba + (bb - ba) * t) | 0,
  );
}

export function darken(color: number, amount: number): number {
  return lerp(color, 0x000000, amount);
}

export function brighten(color: number, amount: number): number {
  return lerp(color, 0xffffff, amount);
}
