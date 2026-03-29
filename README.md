# Vocssel

A CSS-powered pixel game engine for retro-style browser games.

Instead of Canvas or WebGL, Vocssel renders by styling individual `<div>` elements in a CSS Grid — each element is one pixel. A `Uint32Array` framebuffer holds all pixel data; the renderer diffs it against the previous frame and only touches the DOM for changed pixels. The grid is scaled up with `transform: scale(N)` (GPU-composited, essentially free).

## Demo

**[Play the live demo](https://danczar.github.io/vocssel/)**

Three built-in games: a space arena shooter, a Tetris clone, and a Twin Peaks point-and-click adventure.

## Quick Start

```bash
npm install vocssel
```

```typescript
import { Vocssel, Framebuffer } from 'vocssel';

const engine = new Vocssel({
  target: document.getElementById('game')!,
  width: 128,
  height: 128,
  scale: 'auto',
});

engine.run({
  update(dt, v) {
    if (v.keys.pressed('Space')) {
      v.audio.sfx('jump');
    }
  },
  draw(fb, v) {
    fb.clear(0x1a1a2e);
    fb.fillRect(10, 10, 20, 20, 0xe94560);
    fb.text('HELLO', 50, 60, 0xffffff);
  },
});
```

## Features

- **CSS Grid rendering** with diff-based DOM updates (~10-20% pixel churn per frame)
- **Framebuffer drawing primitives** — `fillRect`, `strokeRect`, `line`, `circle`, `fillCircle`, `blit`, `text`
- **Sprite system** with transparency support
- **Built-in 4x6 bitmap font** (ASCII 32-126)
- **Keyboard and mouse input** with per-frame edge detection (`pressed`, `released`, `down`)
- **Web Audio synth** — oscillator-based with preset retro SFX (jump, hit, coin, explode, powerup)
- **Built-in palettes** — VOCSSEL16, NES16, GAMEBOY, PICO8
- **Seeded PRNG** (xorshift128)
- **Hot-swap games** at runtime with `switchGame()`, including per-game resolution
- **Auto-scaling** to fill the viewport
- **Zero runtime dependencies**

## Game Interface

```typescript
interface Game {
  resolution?: { width: number; height: number };
  init?(engine: Vocssel): void;
  update?(dt: number, engine: Vocssel): void;
  draw?(fb: Framebuffer, engine: Vocssel): void;
  destroy?(): void;
}
```

All hooks are optional. Drawing is immediate-mode: call `fb.clear()`, then draw, every frame.

## API

### Engine

```typescript
const engine = new Vocssel({ target, width?, height?, scale? });
engine.run(game);           // Start the game loop
engine.switchGame(game);    // Hot-swap to a different game
engine.stop();              // Stop the loop and clean up
```

Access input and audio through the engine: `engine.keys`, `engine.mouse`, `engine.audio`, `engine.clock`.

### Framebuffer

Colors are `0xRRGGBB`. All coordinates are in grid pixels.

```typescript
fb.clear(color);
fb.set(x, y, color);
fb.get(x, y);
fb.fillRect(x, y, w, h, color);
fb.strokeRect(x, y, w, h, color);
fb.line(x0, y0, x1, y1, color);
fb.circle(cx, cy, r, color);
fb.fillCircle(cx, cy, r, color);
fb.blit(sprite, x, y);
fb.text(str, x, y, color);
```

### Sprites

```typescript
import { Sprite, TRANSPARENT } from 'vocssel';

const heart = new Sprite(5, 5, [
  _, R, _, R, _,
  R, R, R, R, R,
  R, R, R, R, R,
  _, R, R, R, _,
  _, _, R, _, _,
]);

fb.blit(heart, 10, 10);
```

### Input

```typescript
// Keyboard
engine.keys.down('ArrowLeft');    // held right now?
engine.keys.pressed('Space');     // just pressed this frame?
engine.keys.released('KeyA');     // just released this frame?

// Mouse (coordinates are in grid pixels)
engine.mouse.x;
engine.mouse.y;
engine.mouse.pressed();           // left click this frame?
engine.mouse.down();              // left button held?
```

### Audio

```typescript
engine.audio.play(440, 0.1, 'square', 0.5);  // freq, duration, wave, volume
engine.audio.sfx('jump');    // preset SFX: jump, hit, coin, explode, powerup, select
engine.audio.noise(0.1);    // white noise burst
```

### Palettes

```typescript
import { VOCSSEL16, NES16, GAMEBOY, PICO8 } from 'vocssel';

const P = VOCSSEL16; // 16-color palette
fb.fillRect(0, 0, 10, 10, P[5]!); // crimson
```

## Development

```bash
git clone https://github.com/danczar/vocssel.git
cd vocssel
npm install
npm run dev         # Dev server at localhost:5173
npm run typecheck   # Type check
npm test            # Run tests
npm run build       # Build library
npm run build:demo  # Build demo for GitHub Pages
```

## How It Works

Each pixel is a `<div>` with `contain: strict` inside a CSS Grid. The engine maintains a previous-frame buffer and only writes `backgroundColor` on changed pixels — typically 1,600-3,200 DOM writes per frame at 128x128 resolution. The grid container uses `transform: scale(N)` for crisp integer scaling via GPU compositing.

For the full technical breakdown, see [ARCHITECTURE.md](ARCHITECTURE.md).

## License

MIT
