# Vocssel Architecture

## Overview

Vocssel is a CSS-powered pixel game engine. Instead of Canvas or WebGL, it renders by styling individual DOM elements in a CSS Grid — each element is one pixel. A `Uint32Array` framebuffer holds the pixel data; the renderer diffs it against the previous frame and only updates changed cells' `backgroundColor`. This makes Vocssel genuinely CSS-native while keeping DOM writes minimal.

Default resolution is 128x128 (16,384 pixels). The grid is scaled up to fill the viewport via `transform: scale(N)`, which is GPU-composited and free.

## Core Loop

```
requestAnimationFrame
  -> Clock.tick()           // delta time, FPS
  -> Keyboard.update()      // swap pressed/released sets
  -> Mouse.update()         // snapshot button state
  -> Game.update(dt, engine) // game logic
  -> Game.draw(fb, engine)   // write pixels to framebuffer
  -> Renderer.flush(fb)      // diff framebuffer vs prev, update DOM
```

## File Map

```
src/
  index.ts                   Public API barrel export

  core/
    Engine.ts                Vocssel class — game loop, lifecycle, switchGame()
    Framebuffer.ts           Uint32Array pixel buffer + drawing primitives
    Renderer.ts              CSS Grid DOM renderer — diff-based flush
    Clock.ts                 Delta time, FPS tracking
    Color.ts                 0xRRGGBB utilities, toHex() with cache

  input/
    Keyboard.ts              down/pressed/released per frame (Set swap, zero alloc)
    Mouse.ts                 Grid-mapped coords, button bit flags, cached rect

  graphics/
    Sprite.ts                Pixel data + Sprite.from tagged template DSL
    Font.ts                  Built-in 4x6 bitmap font (ASCII 32-126)
    Palette.ts               VOCSSEL16, NES16, GAMEBOY, PICO8

  audio/
    Audio.ts                 Web Audio oscillator synth + preset SFX

  math/
    Vec2.ts                  Mutable 2D vector
    Random.ts                Seeded xorshift128 PRNG

  utils/
    BitSet.ts                Compact Uint32Array bitfield
```

## Rendering Pipeline

### Framebuffer

The drawing surface. All draw calls write directly to `data: Uint32Array`. Colors are 24-bit `0xRRGGBB`. There is no per-pixel alpha — sprite transparency uses a sentinel value (`TRANSPARENT = 0xff000000`) that `blit()` skips.

Key methods: `set`, `setUnsafe` (no bounds check), `clear`, `fillRect`, `strokeRect`, `line` (Bresenham), `circle`/`fillCircle` (midpoint), `blit` (sprite compositing), `text` (bitmap font).

`blit()` does row-level bounds skipping and writes directly to the backing array, avoiding per-pixel `set()` overhead.

### Renderer

On mount, creates a CSS Grid of `<div>` elements (one per pixel) inside a container. The container is scaled with `transform: scale(N)` and `transform-origin: center`.

`flush()` is the hot path. It iterates the framebuffer and compares each pixel against a `_prev` buffer. Only changed pixels get a DOM style write:

```typescript
for (let i = 0; i < len; i++) {
  if (curr[i] !== prev[i]) {
    cells[i].style.backgroundColor = toHex(curr[i]);
    prev[i] = curr[i];
  }
}
```

Typical game frame: 10-20% pixel churn = ~1,600-3,200 DOM writes out of 16,384. This is what makes CSS rendering viable.

### Scroll Optimization

Games can call `fb.scrollHint(dx, dy)` before drawing when the camera moves. The renderer shifts `_prev` by that offset using a scratch buffer, so only the newly revealed edge pixels are dirty instead of the entire screen. Turns a scrolling game from ~90% dirty to ~5%.

## Input

### Keyboard

Maintains three states: `_down` (currently held), `_pressed` (just pressed this frame), `_released` (just released this frame). Uses a swap-and-clear pattern with reused `Set` objects — zero allocations per frame.

### Mouse

Screen coordinates are mapped to grid coordinates using a cached `getBoundingClientRect()` (invalidated via `ResizeObserver` + scroll listener, never called per-move). Button state uses bit flags.

## Performance Decisions

| Decision | Why |
|---|---|
| Double-buffer diff instead of dirty tracking | `clear()` every frame (common pattern) would mark everything dirty, defeating tracking. Diff catches the actual visual change. |
| `setUnsafe()` | Inner loops in `fillRect`/`blit` pre-validate bounds at the region level, so per-pixel checks are wasted. |
| Bound `_tick` method | Stored once in constructor. Avoids allocating a closure on every `requestAnimationFrame` call (60/sec). |
| Keyboard Set swap | `_pressed` and `_nextPressed` swap references and clear, reusing the same 4 Set objects forever. |
| Mouse rect caching | `getBoundingClientRect()` forces synchronous layout. Caching it and invalidating on resize eliminates layout thrash. |
| `toHex()` Map cache | Converting `0xRRGGBB` to `'#rrggbb'` involves string allocation. Caching by color value means each unique color is computed once. |
| `contain: strict` on cells | Isolates each pixel cell so style changes don't trigger layout recalculation on neighbors. |
| Single GPU layer | `will-change: transform` on the container only (not per-cell). Avoids creating thousands of compositor layers. |

## Game Interface

```typescript
interface Game {
  init?(engine: Vocssel): void;
  update?(dt: number, engine: Vocssel): void;
  draw?(fb: Framebuffer, engine: Vocssel): void;
  destroy?(): void;
}
```

All hooks are optional. The engine is passed to every callback, providing access to `engine.keys`, `engine.mouse`, `engine.audio`, `engine.fb`, `engine.clock`. Games draw with immediate-mode calls on the framebuffer.

`engine.switchGame(game)` hot-swaps to a new game without tearing down the renderer or input — used by the demo menu.

## Color Model

- Pixels: `0xRRGGBB` (24-bit, stored in Uint32Array)
- Transparency: sentinel `0xff000000` in sprite data only (not in framebuffer)
- Palettes: plain `number[]` arrays. Four built-in, custom palettes are trivial.

## Audio

Lazy-initialized Web Audio oscillator synth. `play(freq, duration, wave, volume)` creates an oscillator with exponential decay envelope. `noise()` generates a buffer of white noise. `sfx()` provides preset retro sounds (jump, hit, coin, explode, powerup, select) composed from tones and noise.
