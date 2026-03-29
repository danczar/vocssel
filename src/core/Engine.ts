import { Framebuffer } from './Framebuffer.js';
import { Renderer } from './Renderer.js';
import { Clock } from './Clock.js';
import { Keyboard } from '../input/Keyboard.js';
import { Mouse } from '../input/Mouse.js';
import { Audio } from '../audio/Audio.js';
import { DEFAULT_FONT } from '../graphics/Font.js';

export interface VocsselConfig {
  target: HTMLElement;
  width?: number;
  height?: number;
  scale?: number | 'auto';
}

export interface Game {
  /** Optional native resolution. Engine rebuilds its framebuffer and renderer to match. */
  resolution?: { width: number; height: number };
  init?(engine: Vocssel): void;
  update?(dt: number, engine: Vocssel): void;
  draw?(fb: Framebuffer, engine: Vocssel): void;
  destroy?(): void;
}

export class Vocssel {
  fb: Framebuffer;
  readonly clock: Clock;
  readonly keys: Keyboard;
  mouse: Mouse;
  readonly audio: Audio;
  width: number;
  height: number;

  private _target: HTMLElement;
  private _scale: number | 'auto';
  private _defaultW: number;
  private _defaultH: number;
  private _renderer: Renderer;
  private _game: Game | null = null;
  private _running = false;
  private _rafId = 0;
  private _boundTick = (t: number) => this._tick(t);

  constructor(config: VocsselConfig) {
    this._target = config.target;
    this._scale = config.scale ?? 'auto';
    this._defaultW = config.width ?? 128;
    this._defaultH = config.height ?? 128;
    this.width = this._defaultW;
    this.height = this._defaultH;
    this.fb = new Framebuffer(this.width, this.height);
    this.fb._setDefaultFont(DEFAULT_FONT);
    this.clock = new Clock();
    this.keys = new Keyboard();
    this.audio = new Audio();
    this._renderer = new Renderer(this._target, this.width, this.height, this._scale);
    // Mouse created with a placeholder — will be pointed at renderer container after mount
    this.mouse = new Mouse(this._target, this.width, this.height);
  }

  /** Rebuild framebuffer and renderer at a new resolution. */
  private _resize(w: number, h: number): void {
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.fb = new Framebuffer(w, h);
    this.fb._setDefaultFont(DEFAULT_FONT);
    this._renderer.destroy();
    this._renderer = new Renderer(this._target, w, h, this._scale);
    this._renderer.mount();
    this.mouse.detach();
    this.mouse = new Mouse(this._renderer.container, w, h);
    this.mouse.attach();
  }

  private _applyGameResolution(game: Game): void {
    const res = game.resolution;
    this._resize(res?.width ?? this._defaultW, res?.height ?? this._defaultH);
  }

  run(game: Game): void {
    this._game = game;
    this._running = true;
    this._applyGameResolution(game);
    // _applyGameResolution may have already mounted if resolution changed.
    if (!this._renderer.container.parentNode) {
      this._renderer.mount();
    }
    // Ensure mouse targets the actual grid container, not the outer target
    this.mouse.detach();
    this.mouse = new Mouse(this._renderer.container, this.width, this.height);
    this.keys.attach();
    this.mouse.attach();
    game.init?.(this);
    this._rafId = requestAnimationFrame(this._boundTick);
  }

  switchGame(game: Game): void {
    this._game?.destroy?.();
    this._game = game;
    this._applyGameResolution(game);
    game.init?.(this);
  }

  stop(): void {
    this._running = false;
    cancelAnimationFrame(this._rafId);
    this.keys.detach();
    this.mouse.detach();
    this._game?.destroy?.();
    this._renderer.destroy();
  }

  private _tick(now: number): void {
    if (!this._running) return;
    this.clock.tick(now);
    this.keys.update();
    this._game?.update?.(this.clock.dt, this);
    this.mouse.update();
    this._game?.draw?.(this.fb, this);
    this._renderer.flush(this.fb);
    this._rafId = requestAnimationFrame(this._boundTick);
  }
}
