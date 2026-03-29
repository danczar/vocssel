import { TRANSPARENT } from '../core/Color.js';

export class Sprite {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint32Array;

  constructor(width: number, height: number, pixels: number[] | Uint32Array) {
    this.width = width;
    this.height = height;
    this.pixels = pixels instanceof Uint32Array ? pixels : Uint32Array.from(pixels);
  }

  /**
   * Create a sprite from a tagged template literal.
   * Use numbers 0-9 and a-f as palette indices, '.' for transparent.
   * Pass colors as template expressions.
   *
   * Example:
   *   const s = Sprite.from`
   *     . . 1 1 1 . .
   *     . 1 2 2 2 1 .
   *     . . 1 1 1 . .
   *   ${0xff0000}${0x00ff00}`;
   */
  static from(strings: TemplateStringsArray, ...colors: number[]): Sprite {
    // Join all string parts, split into rows
    const raw = strings.join('');
    const rows = raw.split('\n').map(r => r.trim()).filter(r => r.length > 0);

    const height = rows.length;
    const cells = rows.map(r => r.split(/\s+/));
    const width = cells[0]!.length;

    const pixels = new Uint32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const token = cells[y]![x] ?? '.';
        if (token === '.') {
          pixels[y * width + x] = TRANSPARENT;
        } else {
          const idx = parseInt(token, 16);
          pixels[y * width + x] = colors[idx - 1] ?? TRANSPARENT;
        }
      }
    }

    return new Sprite(width, height, pixels);
  }
}
