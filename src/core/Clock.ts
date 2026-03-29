export class Clock {
  /** Seconds since last frame. */
  dt: number = 0;
  /** Total elapsed seconds. */
  elapsed: number = 0;
  /** Current frames per second. */
  fps: number = 0;
  /** Current frame number. */
  frame: number = 0;

  private _last: number = 0;
  private _fpsAccum: number = 0;
  private _fpsFrames: number = 0;

  /** Call at the start of each frame with performance.now() timestamp. */
  tick(now: number): void {
    if (this._last === 0) this._last = now;
    const raw = (now - this._last) / 1000;
    // Clamp dt to avoid spiral-of-death after tab suspension
    this.dt = Math.min(raw, 0.1);
    this._last = now;
    this.elapsed += this.dt;
    this.frame++;

    this._fpsAccum += raw;
    this._fpsFrames++;
    if (this._fpsAccum >= 1) {
      this.fps = (this._fpsFrames / this._fpsAccum) | 0;
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }
  }

  reset(): void {
    this._last = 0;
    this.dt = 0;
    this.elapsed = 0;
    this.fps = 0;
    this.frame = 0;
  }
}
