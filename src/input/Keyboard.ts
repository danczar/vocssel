export class Keyboard {
  private _down = new Set<string>();
  private _pressed = new Set<string>();
  private _released = new Set<string>();
  private _nextPressed = new Set<string>();
  private _nextReleased = new Set<string>();

  private _onKeyDown = (e: KeyboardEvent) => {
    if (!this._down.has(e.code)) {
      this._nextPressed.add(e.code);
    }
    this._down.add(e.code);
  };

  private _onKeyUp = (e: KeyboardEvent) => {
    this._down.delete(e.code);
    this._nextReleased.add(e.code);
  };

  /** Is the key currently held? */
  down(code: string): boolean {
    return this._down.has(code);
  }

  /** Was the key just pressed this frame? */
  pressed(code: string): boolean {
    return this._pressed.has(code);
  }

  /** Was the key just released this frame? */
  released(code: string): boolean {
    return this._released.has(code);
  }

  /** @internal Swap and clear — zero allocations per frame. */
  update(): void {
    const tmpP = this._pressed;
    const tmpR = this._released;
    this._pressed = this._nextPressed;
    this._released = this._nextReleased;
    tmpP.clear();
    tmpR.clear();
    this._nextPressed = tmpP;
    this._nextReleased = tmpR;
  }

  attach(): void {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  detach(): void {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this._down.clear();
    this._pressed.clear();
    this._released.clear();
  }
}
