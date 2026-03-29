import { TRANSPARENT } from './Color.js';
import type { Sprite } from '../graphics/Sprite.js';
import type { BitmapFont } from '../graphics/Font.js';

export class Framebuffer {
  readonly width: number;
  readonly height: number;
  /** Raw pixel data. Each entry is 0xRRGGBB. */
  readonly data: Uint32Array;

  /** @internal Scroll hint consumed by Renderer each frame. */
  _scrollDx: number = 0;
  _scrollDy: number = 0;
  _hasScrollHint: boolean = false;

  private _defaultFont: BitmapFont | null = null;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint32Array(width * height);
  }

  /** Register the default font for text(). Called by Engine during init. */
  _setDefaultFont(font: BitmapFont): void {
    this._defaultFont = font;
  }

  /**
   * Hint that the viewport scrolled by (dx, dy) pixels since last frame.
   * Allows the renderer to shift its prev-buffer and only diff the new edge.
   * Call this BEFORE clear()/drawing if your scene scrolls.
   */
  scrollHint(dx: number, dy: number): void {
    this._scrollDx = Math.round(dx);
    this._scrollDy = Math.round(dy);
    this._hasScrollHint = true;
  }

  set(x: number, y: number, color: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.data[y * this.width + x] = color;
  }

  /** Write a pixel without bounds checking. Caller must guarantee x/y are in range. */
  setUnsafe(x: number, y: number, color: number): void {
    this.data[y * this.width + x] = color;
  }

  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return this.data[y * this.width + x]!;
  }

  clear(color: number = 0x000000): void {
    this.data.fill(color);
  }

  fillRect(x: number, y: number, w: number, h: number, color: number): void {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(this.width, x + w);
    const y1 = Math.min(this.height, y + h);
    const data = this.data;
    const stride = this.width;
    for (let py = y0; py < y1; py++) {
      const row = py * stride;
      for (let px = x0; px < x1; px++) {
        data[row + px] = color;
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, color: number): void {
    this.line(x, y, x + w - 1, y, color);
    this.line(x, y + h - 1, x + w - 1, y + h - 1, color);
    this.line(x, y, x, y + h - 1, color);
    this.line(x + w - 1, y, x + w - 1, y + h - 1, color);
  }

  /** Bresenham line. */
  line(x0: number, y0: number, x1: number, y1: number, color: number): void {
    let dx = Math.abs(x1 - x0);
    let dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;

    for (;;) {
      this.set(x0, y0, color);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** Midpoint circle outline. */
  circle(cx: number, cy: number, radius: number, color: number): void {
    let x = radius;
    let y = 0;
    let d = 1 - radius;

    while (x >= y) {
      this.set(cx + x, cy + y, color);
      this.set(cx - x, cy + y, color);
      this.set(cx + x, cy - y, color);
      this.set(cx - x, cy - y, color);
      this.set(cx + y, cy + x, color);
      this.set(cx - y, cy + x, color);
      this.set(cx + y, cy - x, color);
      this.set(cx - y, cy - x, color);
      y++;
      if (d <= 0) {
        d += 2 * y + 1;
      } else {
        x--;
        d += 2 * (y - x) + 1;
      }
    }
  }

  /** Filled circle. */
  fillCircle(cx: number, cy: number, radius: number, color: number): void {
    let x = radius;
    let y = 0;
    let d = 1 - radius;

    const hline = (x0: number, x1: number, py: number) => {
      for (let px = x0; px <= x1; px++) this.set(px, py, color);
    };

    while (x >= y) {
      hline(cx - x, cx + x, cy + y);
      hline(cx - x, cx + x, cy - y);
      hline(cx - y, cx + y, cy + x);
      hline(cx - y, cx + y, cy - x);
      y++;
      if (d <= 0) {
        d += 2 * y + 1;
      } else {
        x--;
        d += 2 * (y - x) + 1;
      }
    }
  }

  /** Blit a sprite. Pixels equal to TRANSPARENT are skipped. */
  blit(sprite: Sprite, x: number, y: number, flipX = false, flipY = false): void {
    const { width: sw, height: sh, pixels } = sprite;
    const data = this.data;
    const fw = this.width;
    const fh = this.height;
    for (let sy = 0; sy < sh; sy++) {
      const dy = y + sy;
      if (dy < 0 || dy >= fh) continue;
      const dstRow = dy * fw;
      for (let sx = 0; sx < sw; sx++) {
        const dx = x + sx;
        if (dx < 0 || dx >= fw) continue;
        const srcX = flipX ? sw - 1 - sx : sx;
        const srcY = flipY ? sh - 1 - sy : sy;
        const color = pixels[srcY * sw + srcX]!;
        if (color !== TRANSPARENT) {
          data[dstRow + dx] = color;
        }
      }
    }
  }

  /** Draw text using the default or provided bitmap font. */
  text(str: string, x: number, y: number, color: number, font?: BitmapFont): void {
    const f = font ?? this._defaultFont;
    if (!f) return;
    f.draw(this, str, x, y, color);
  }
}
