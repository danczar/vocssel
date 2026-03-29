import { Framebuffer, Random, VOCSSEL16 } from '../../src/index.js';
import type { Game, Vocssel } from '../../src/index.js';

const P = VOCSSEL16;

// Board dimensions
const COLS = 10;
const ROWS = 20;
const CELL = 11;
const BX = 16;
const BY = 18;

// Piece colors (VOCSSEL16 palette indices)
const PIECE_COLORS = [
  P[9]!,  // I - cyan
  P[7]!,  // O - gold
  P[4]!,  // T - purple
  P[8]!,  // S - seafoam
  P[5]!,  // Z - crimson
  P[3]!,  // J - blue
  P[6]!,  // L - salmon
];

// Each piece: array of 4 rotations, each rotation is array of [row, col] offsets
// Using SRS-standard shapes
const PIECES: [number, number][][][] = [
  // I
  [
    [[0,0],[0,1],[0,2],[0,3]],
    [[0,1],[1,1],[2,1],[3,1]],
    [[1,0],[1,1],[1,2],[1,3]],
    [[0,2],[1,2],[2,2],[3,2]],
  ],
  // O
  [
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[1,0],[1,1]],
  ],
  // T
  [
    [[0,1],[1,0],[1,1],[1,2]],
    [[0,1],[1,1],[1,2],[2,1]],
    [[1,0],[1,1],[1,2],[2,1]],
    [[0,1],[1,0],[1,1],[2,1]],
  ],
  // S
  [
    [[0,1],[0,2],[1,0],[1,1]],
    [[0,0],[1,0],[1,1],[2,1]],
    [[1,1],[1,2],[2,0],[2,1]],
    [[0,0],[1,0],[1,1],[2,1]],
  ],
  // Z
  [
    [[0,0],[0,1],[1,1],[1,2]],
    [[0,1],[1,0],[1,1],[2,0]],
    [[1,0],[1,1],[2,1],[2,2]],
    [[0,1],[1,0],[1,1],[2,0]],
  ],
  // J
  [
    [[0,0],[1,0],[1,1],[1,2]],
    [[0,1],[0,2],[1,1],[2,1]],
    [[1,0],[1,1],[1,2],[2,2]],
    [[0,1],[1,1],[2,0],[2,1]],
  ],
  // L
  [
    [[0,2],[1,0],[1,1],[1,2]],
    [[0,1],[1,1],[2,1],[2,2]],
    [[1,0],[1,1],[1,2],[2,0]],
    [[0,0],[0,1],[1,1],[2,1]],
  ],
];

// Wall kick offsets (SRS) for J/L/S/T/Z
const KICKS: [number, number][][] = [
  [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],  // 0→1
  [[0,0],[1,0],[1,-1],[0,2],[1,2]],       // 1→2
  [[0,0],[1,0],[1,1],[0,-2],[1,-2]],      // 2→3
  [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],   // 3→0
];
// I-piece kicks
const KICKS_I: [number, number][][] = [
  [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
  [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
  [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
  [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
];

export function createTetris(onExit: () => void): Game {
  const rng = new Random(Date.now());

  // Board: 0 = empty, >0 = color
  const board = new Uint32Array(ROWS * COLS);

  let pieceType = 0;
  let rotation = 0;
  let px = 0; // piece col
  let py = 0; // piece row
  let nextType = rng.int(0, 7);

  let score = 0;
  let lines = 0;
  let level = 0;
  let time = 0;
  let dropTimer = 0;
  let gameOver = false;

  // DAS (Delayed Auto Shift)
  let dasDir = 0;     // -1 left, 1 right, 0 none
  let dasTimer = 0;
  const DAS_DELAY = 0.17;
  const DAS_REPEAT = 0.05;

  // Lock delay
  let lockTimer = 0;
  const LOCK_DELAY = 0.5;
  let landed = false;

  // Line clear animation
  let clearingRows: number[] = [];
  let clearTimer = 0;
  const CLEAR_DURATION = 0.3;

  function dropSpeed(): number {
    // Frames-to-seconds: NES-style speed curve
    const speeds = [0.8, 0.72, 0.63, 0.55, 0.47, 0.38, 0.3, 0.22, 0.13, 0.1, 0.08, 0.07, 0.05, 0.04, 0.03];
    return speeds[Math.min(level, speeds.length - 1)]!;
  }

  function fits(type: number, rot: number, row: number, col: number): boolean {
    const cells = PIECES[type]![rot]!;
    for (const [r, c] of cells) {
      const nr = row + r;
      const nc = col + c;
      if (nc < 0 || nc >= COLS || nr >= ROWS) return false;
      if (nr < 0) continue; // above top is ok
      if (board[nr * COLS + nc]! !== 0) return false;
    }
    return true;
  }

  function spawn() {
    pieceType = nextType;
    nextType = rng.int(0, 7);
    rotation = 0;
    px = pieceType === 0 ? 3 : 3; // center-ish
    py = pieceType === 0 ? -1 : -1;
    landed = false;
    lockTimer = 0;

    if (!fits(pieceType, rotation, py, px)) {
      gameOver = true;
    }
  }

  function lock(v: Vocssel) {
    const cells = PIECES[pieceType]![rotation]!;
    const color = PIECE_COLORS[pieceType]!;
    for (const [r, c] of cells) {
      const nr = py + r;
      const nc = px + c;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
        board[nr * COLS + nc] = color;
      }
    }
    v.audio.play(200, 0.05, 'square', 0.08);

    // Check for line clears
    clearingRows = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      let full = true;
      for (let c = 0; c < COLS; c++) {
        if (board[r * COLS + c] === 0) { full = false; break; }
      }
      if (full) clearingRows.push(r);
    }

    if (clearingRows.length > 0) {
      clearTimer = CLEAR_DURATION;
      const pts = [0, 100, 300, 500, 800];
      score += (pts[clearingRows.length] ?? 0) * (level + 1);
      lines += clearingRows.length;
      level = Math.floor(lines / 10);

      if (clearingRows.length === 4) {
        v.audio.sfx('powerup');
      } else {
        v.audio.sfx('coin');
      }
    } else {
      spawn();
    }
  }

  function removeClearedRows() {
    // Remove rows top-to-bottom (clearingRows is sorted descending)
    for (const row of clearingRows) {
      // Shift everything above down
      for (let r = row; r > 0; r--) {
        for (let c = 0; c < COLS; c++) {
          board[r * COLS + c] = board[(r - 1) * COLS + c]!;
        }
      }
      // Clear top row
      for (let c = 0; c < COLS; c++) board[c] = 0;
    }
    clearingRows = [];
    spawn();
  }

  function ghostY(): number {
    let gy = py;
    while (fits(pieceType, rotation, gy + 1, px)) gy++;
    return gy;
  }

  function tryRotate(v: Vocssel) {
    const newRot = (rotation + 1) % 4;
    const kicks = pieceType === 0 ? KICKS_I : KICKS;
    const kickSet = kicks[rotation]!;
    for (const [dc, dr] of kickSet) {
      if (fits(pieceType, newRot, py - dr, px + dc)) {
        rotation = newRot;
        py -= dr;
        px += dc;
        v.audio.play(400, 0.03, 'square', 0.06);
        // Reset lock delay on successful rotation
        if (landed) lockTimer = 0;
        return;
      }
    }
  }

  function moveH(dir: number, v: Vocssel) {
    if (fits(pieceType, rotation, py, px + dir)) {
      px += dir;
      v.audio.play(300, 0.02, 'square', 0.04);
      if (landed) lockTimer = 0;
    }
  }

  spawn();

  return {
    resolution: { width: 256, height: 256 },

    update(dt: number, v: Vocssel) {
      time += dt;
      if (v.keys.pressed('Escape')) { onExit(); return; }

      if (gameOver) {
        if (v.keys.pressed('Space')) {
          // Restart
          board.fill(0);
          score = 0; lines = 0; level = 0;
          gameOver = false;
          spawn();
        }
        return;
      }

      // Line clear animation
      if (clearingRows.length > 0) {
        clearTimer -= dt;
        if (clearTimer <= 0) {
          removeClearedRows();
        }
        return;
      }

      // Rotation
      if (v.keys.pressed('ArrowUp') || v.keys.pressed('KeyW') || v.keys.pressed('KeyX')) {
        tryRotate(v);
      }

      // Horizontal movement with DAS
      const leftDown = v.keys.down('ArrowLeft') || v.keys.down('KeyA');
      const rightDown = v.keys.down('ArrowRight') || v.keys.down('KeyD');
      const leftPressed = v.keys.pressed('ArrowLeft') || v.keys.pressed('KeyA');
      const rightPressed = v.keys.pressed('ArrowRight') || v.keys.pressed('KeyD');

      if (leftPressed) {
        moveH(-1, v);
        dasDir = -1;
        dasTimer = DAS_DELAY;
      } else if (rightPressed) {
        moveH(1, v);
        dasDir = 1;
        dasTimer = DAS_DELAY;
      }

      if (dasDir === -1 && leftDown || dasDir === 1 && rightDown) {
        dasTimer -= dt;
        if (dasTimer <= 0) {
          moveH(dasDir, v);
          dasTimer = DAS_REPEAT;
        }
      } else {
        dasDir = 0;
      }

      // Hard drop
      if (v.keys.pressed('Space')) {
        const gy = ghostY();
        score += (gy - py) * 2;
        py = gy;
        lock(v);
        v.audio.sfx('hit');
        return;
      }

      // Soft drop
      const softDrop = v.keys.down('ArrowDown') || v.keys.down('KeyS');

      // Gravity
      dropTimer += dt;
      const speed = softDrop ? dropSpeed() * 0.1 : dropSpeed();
      if (dropTimer >= speed) {
        dropTimer = 0;
        if (fits(pieceType, rotation, py + 1, px)) {
          py++;
          if (softDrop) score++;
          landed = false;
          lockTimer = 0;
        } else {
          landed = true;
        }
      }

      // Lock delay
      if (landed) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY) {
          lock(v);
        }
      }
    },

    draw(fb: Framebuffer, v: Vocssel) {
      fb.clear(P[0]!);

      // Board border
      fb.strokeRect(BX - 1, BY - 1, COLS * CELL + 2, ROWS * CELL + 2, P[10]!);

      // Board cells
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const color = board[r * COLS + c]!;
          const cx = BX + c * CELL;
          const cy = BY + r * CELL;
          if (color !== 0) {
            fb.fillRect(cx, cy, CELL - 1, CELL - 1, color);
            // Highlight
            fb.set(cx, cy, 0xffffff);
          } else {
            // Subtle grid
            fb.fillRect(cx, cy, CELL - 1, CELL - 1, P[1]!);
          }
        }
      }

      // Line clear flash
      if (clearingRows.length > 0) {
        const flash = Math.sin(clearTimer * 20) > 0;
        for (const row of clearingRows) {
          const cy = BY + row * CELL;
          fb.fillRect(BX, cy, COLS * CELL, CELL, flash ? P[13]! : P[7]!);
        }
      }

      if (!gameOver) {
        // Ghost piece
        const gy = ghostY();
        const ghostCells = PIECES[pieceType]![rotation]!;
        for (const [r, c] of ghostCells) {
          const nr = gy + r;
          const nc = px + c;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            const cx = BX + nc * CELL;
            const cy = BY + nr * CELL;
            fb.strokeRect(cx, cy, CELL - 1, CELL - 1, P[10]!);
          }
        }

        // Active piece
        const color = PIECE_COLORS[pieceType]!;
        const cells = PIECES[pieceType]![rotation]!;
        for (const [r, c] of cells) {
          const nr = py + r;
          const nc = px + c;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            const cx = BX + nc * CELL;
            const cy = BY + nr * CELL;
            fb.fillRect(cx, cy, CELL - 1, CELL - 1, color);
            fb.set(cx, cy, 0xffffff);
          }
        }
      }

      // --- Sidebar ---
      const SX = BX + COLS * CELL + 12;

      // Next piece
      fb.text('NEXT', SX, BY, P[14]!);
      const nextCells = PIECES[nextType]![0]!;
      const nextColor = PIECE_COLORS[nextType]!;
      for (const [r, c] of nextCells) {
        const cx = SX + c * 4;
        const cy = BY + 10 + r * 4;
        fb.fillRect(cx, cy, 3, 3, nextColor);
      }

      // Score
      fb.text('SCORE', SX, BY + 32, P[14]!);
      fb.text(`${score}`, SX, BY + 40, P[7]!);

      // Level
      fb.text('LEVEL', SX, BY + 54, P[14]!);
      fb.text(`${level}`, SX, BY + 62, P[9]!);

      // Lines
      fb.text('LINES', SX, BY + 76, P[14]!);
      fb.text(`${lines}`, SX, BY + 84, P[8]!);

      // Title
      fb.text('VOCSSEL', 2, 2, P[5]!);
      fb.text('TETRIS', 42, 2, P[4]!);
      fb.text(`FPS ${v.clock.fps}`, 218, 246, P[10]!);

      // Game over
      if (gameOver) {
        fb.fillRect(84, 108, 88, 28, P[0]!);
        fb.strokeRect(84, 108, 88, 28, P[5]!);
        fb.text('GAME OVER', 94, 113, P[5]!);
        fb.text('PRESS SPACE', 90, 123, P[14]!);
      }

      // Controls hint
      fb.text('ESC MENU', SX, BY + 96, P[10]!);
    },
  };
}
