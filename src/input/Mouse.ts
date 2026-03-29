export class Mouse {
  /** Pixel-grid X coordinate. */
  x: number = 0;
  /** Pixel-grid Y coordinate. */
  y: number = 0;

  private _buttons = 0;
  private _prevButtons = 0;
  private _target: HTMLElement;
  private _gridW: number;
  private _gridH: number;
  private _rect: DOMRect | null = null;
  private _resizeObserver: ResizeObserver | null = null;

  constructor(target: HTMLElement, gridW: number, gridH: number) {
    this._target = target;
    this._gridW = gridW;
    this._gridH = gridH;
  }

  private _updateRect = () => {
    this._rect = this._target.getBoundingClientRect();
  };

  private _onMouseMove = (e: MouseEvent) => {
    const rect = this._rect;
    if (!rect) return;
    const scaleX = this._gridW / rect.width;
    const scaleY = this._gridH / rect.height;
    this.x = Math.floor((e.clientX - rect.left) * scaleX);
    this.y = Math.floor((e.clientY - rect.top) * scaleY);
    this.x = Math.max(0, Math.min(this._gridW - 1, this.x));
    this.y = Math.max(0, Math.min(this._gridH - 1, this.y));
  };

  private _onMouseDown = (e: MouseEvent) => {
    this._buttons |= 1 << e.button;
  };

  private _onMouseUp = (e: MouseEvent) => {
    this._buttons &= ~(1 << e.button);
  };

  /** Is the button currently held? (0=left, 1=middle, 2=right) */
  down(button: number = 0): boolean {
    return (this._buttons & (1 << button)) !== 0;
  }

  /** Was the button just pressed this frame? */
  pressed(button: number = 0): boolean {
    const mask = 1 << button;
    return (this._buttons & mask) !== 0 && (this._prevButtons & mask) === 0;
  }

  /** @internal */
  update(): void {
    this._prevButtons = this._buttons;
  }

  attach(): void {
    this._updateRect();
    this._resizeObserver = new ResizeObserver(this._updateRect);
    this._resizeObserver.observe(this._target);
    window.addEventListener('scroll', this._updateRect);
    this._target.addEventListener('mousemove', this._onMouseMove);
    this._target.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  detach(): void {
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;
    window.removeEventListener('scroll', this._updateRect);
    this._target.removeEventListener('mousemove', this._onMouseMove);
    this._target.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
  }
}
