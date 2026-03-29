import { toHex } from './Color.js';
import type { Framebuffer } from './Framebuffer.js';

const SENTINEL = 0xffffffff;

export class Renderer {
  /** The actual grid DOM element. Used by Mouse for coordinate mapping. */
  readonly container: HTMLDivElement;
  private _cells: HTMLDivElement[] = [];
  private _target: HTMLElement;
  private _width: number;
  private _height: number;
  private _scale: number | 'auto';
  private _resizeObserver: ResizeObserver | null = null;
  /** Previous frame's pixel data — flush only diffs against this. */
  private _prev: Uint32Array;
  /** Reusable scratch buffer for scroll shifting (avoids alloc per frame). */
  private _tmp: Uint32Array;

  constructor(target: HTMLElement, width: number, height: number, scale: number | 'auto') {
    this._target = target;
    this._width = width;
    this._height = height;
    this._scale = scale;
    this.container = document.createElement('div');
    const len = width * height;
    this._prev = new Uint32Array(len);
    this._prev.fill(SENTINEL);
    this._tmp = new Uint32Array(len);
  }

  mount(): void {
    const c = this.container;
    const w = this._width;
    const h = this._height;

    c.style.display = 'grid';
    c.style.gridTemplateColumns = `repeat(${w}, 1px)`;
    c.style.gridTemplateRows = `repeat(${h}, 1px)`;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    c.style.contain = 'strict';
    c.style.transformOrigin = 'center';
    c.style.imageRendering = 'pixelated';
    c.style.willChange = 'transform';

    // Create all pixel cells
    const frag = document.createDocumentFragment();
    const cells = this._cells;
    const total = w * h;
    for (let i = 0; i < total; i++) {
      const cell = document.createElement('div');
      cell.style.contain = 'strict';
      cell.style.backgroundColor = '#000000';
      frag.appendChild(cell);
      cells.push(cell);
    }
    c.appendChild(frag);
    this._target.appendChild(c);

    this._applyScale();

    if (this._scale === 'auto') {
      this._resizeObserver = new ResizeObserver(() => this._applyScale());
      this._resizeObserver.observe(this._target);
    }
  }

  private _applyScale(): void {
    const w = this._width;
    const h = this._height;

    if (this._scale === 'auto') {
      const tw = this._target.clientWidth;
      const th = this._target.clientHeight;
      const s = Math.max(1, Math.floor(Math.min(tw / w, th / h)));
      this.container.style.transform = `scale(${s})`;
    } else {
      this.container.style.transform = `scale(${this._scale})`;
    }
  }

  /**
   * Shift the prev buffer by (dx, dy). Pixels that scroll off the edge are
   * replaced with SENTINEL so they'll be treated as dirty in the diff.
   */
  private _shiftPrev(dx: number, dy: number): void {
    const w = this._width;
    const h = this._height;
    const prev = this._prev;
    const tmp = this._tmp;

    tmp.set(prev);

    for (let y = 0; y < h; y++) {
      const srcY = y + dy;
      const dstRow = y * w;

      if (srcY < 0 || srcY >= h) {
        for (let x = 0; x < w; x++) {
          prev[dstRow + x] = SENTINEL;
        }
        continue;
      }

      const srcRow = srcY * w;
      for (let x = 0; x < w; x++) {
        const srcX = x + dx;
        if (srcX < 0 || srcX >= w) {
          prev[dstRow + x] = SENTINEL;
        } else {
          prev[dstRow + x] = tmp[srcRow + srcX]!;
        }
      }
    }
  }

  /** Diff current framebuffer against previous frame, update only changed cells. */
  flush(fb: Framebuffer): void {
    // Consume scroll hint
    if (fb._hasScrollHint) {
      const dx = fb._scrollDx;
      const dy = fb._scrollDy;
      fb._hasScrollHint = false;
      fb._scrollDx = 0;
      fb._scrollDy = 0;
      if (dx !== 0 || dy !== 0) {
        this._shiftPrev(dx, dy);
      }
    }

    const curr = fb.data;
    const prev = this._prev;
    const cells = this._cells;
    const len = curr.length;

    for (let i = 0; i < len; i++) {
      if (curr[i] !== prev[i]) {
        cells[i]!.style.backgroundColor = toHex(curr[i]!);
        prev[i] = curr[i]!;
      }
    }
  }

  resize(scale: number | 'auto'): void {
    this._scale = scale;
    this._applyScale();
  }

  destroy(): void {
    this._resizeObserver?.disconnect();
    this.container.remove();
    this._cells.length = 0;
  }
}
