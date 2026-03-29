import { Vocssel, Framebuffer, Random, VOCSSEL16 } from '../src/index.js';
import type { Game } from '../src/index.js';
import { createArena } from './games/arena.js';
import { createTetris } from './games/tetris.js';
import { createCherry } from './games/cherry.js';

const P = VOCSSEL16;

// --- Menu ---

const MENU_W = 128;
const MENU_H = 128;

function createMenu(engine: Vocssel): Game {
  const W = MENU_W;
  const H = MENU_H;
  const rng = new Random(7);
  const items = ['ARENA', 'TETRIS', 'CHERRY'];
  let selected = 0;
  let time = 0;

  interface Block { x: number; y: number; speed: number; color: number; size: number }
  const blocks: Block[] = [];
  for (let i = 0; i < 25; i++) {
    blocks.push({
      x: rng.int(0, W),
      y: rng.int(0, H),
      speed: 8 + rng.next() * 15,
      color: rng.pick([P[1]!, P[2]!, P[10]!]),
      size: rng.pick([3, 4, 5]),
    });
  }

  function goToGame() {
    engine.audio.sfx('select');
    const exit = () => engine.switchGame(createMenu(engine));
    switch (selected) {
      case 0: engine.switchGame(createArena(exit)); break;
      case 1: engine.switchGame(createTetris(exit)); break;
      case 2: engine.switchGame(createCherry(exit)); break;
    }
  }

  // Layout — centered
  const cx = (W / 2) | 0;
  const titleX = cx - 35;
  const titleY = (H * 0.1) | 0;
  const subY = titleY + 18;
  const divY = subY + 12;
  const menuY = divY + 10;
  const menuSpacing = 14;
  const controlsY = H - 36;

  return {
    resolution: { width: MENU_W, height: MENU_H },

    update(dt, v) {
      time += dt;

      if (v.keys.pressed('ArrowUp') || v.keys.pressed('KeyW')) {
        selected = (selected - 1 + items.length) % items.length;
        v.audio.play(440, 0.04, 'square', 0.08);
      }
      if (v.keys.pressed('ArrowDown') || v.keys.pressed('KeyS')) {
        selected = (selected + 1) % items.length;
        v.audio.play(440, 0.04, 'square', 0.08);
      }
      if (v.keys.pressed('Enter') || v.keys.pressed('Space')) {
        goToGame();
        return;
      }

      for (const b of blocks) {
        b.y += b.speed * dt;
        if (b.y > H + 4) {
          b.y = -b.size;
          b.x = rng.int(0, W);
        }
      }
    },

    draw(fb, v) {
      fb.clear(P[0]!);

      for (const b of blocks) {
        fb.fillRect(b.x | 0, b.y | 0, b.size, b.size, b.color);
      }

      // Title
      const letters = 'VOCSSEL';
      const titleColors = [P[5]!, P[4]!, P[9]!, P[8]!, P[7]!, P[6]!, P[3]!];
      for (let i = 0; i < letters.length; i++) {
        const wobble = Math.sin(time * 3 + i * 0.8) * 2;
        const color = titleColors[i % titleColors.length]!;
        fb.text(letters[i]!, titleX + i * 10 + 1, titleY + (wobble | 0) + 1, P[1]!);
        fb.text(letters[i]!, titleX + i * 10, titleY + (wobble | 0), color);
      }

      fb.text('CSS PIXEL ENGINE', titleX + 2, subY, P[10]!);

      // Divider
      const divL = cx - 48;
      const divR = cx + 48;
      for (let x = divL; x < divR; x++) {
        fb.set(x, divY, Math.sin(time * 2 + x * 0.1) > 0 ? P[10]! : P[1]!);
      }

      // Menu items
      for (let i = 0; i < items.length; i++) {
        const y = menuY + i * menuSpacing;
        const isSelected = i === selected;
        const itemX = cx - 20;
        if (isSelected) {
          fb.fillRect(itemX - 12, y - 2, 64, 11, P[1]!);
          const arrowX = itemX - 10 + (Math.sin(time * 6) > 0 ? 1 : 0);
          fb.text('>', arrowX, y, P[7]!);
          fb.text(items[i]!, itemX, y, P[13]!);
        } else {
          fb.text(items[i]!, itemX, y, P[14]!);
        }
      }

      // Controls
      const ctlX = cx - 32;
      fb.text('ARROWS SELECT', ctlX, controlsY, P[10]!);
      fb.text('ENTER  START', ctlX, controlsY + 8, P[10]!);
      fb.text('ESC  BACK', ctlX, controlsY + 16, P[10]!);

      fb.text('V0.1', 2, H - 8, P[1]!);
      fb.text(`FPS ${v.clock.fps}`, W - 38, H - 8, P[10]!);
    },
  };
}

// --- Boot ---

const engine = new Vocssel({
  target: document.getElementById('game')!,
  width: 128,
  height: 128,
  scale: 'auto',
});

engine.run(createMenu(engine));
