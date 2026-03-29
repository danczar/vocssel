import { Framebuffer, Sprite, VOCSSEL16, TRANSPARENT } from '../../src/index.js';
import type { Game, Vocssel } from '../../src/index.js';

const P = VOCSSEL16;
const _ = TRANSPARENT;

// --- Sprites ---

const cooperSprite = new Sprite(6, 12, [
  _, P[1]!, P[1]!, P[1]!, P[1]!, _,
  _, P[1]!, P[6]!, P[6]!, P[1]!, _,
  _, _, P[6]!, P[6]!, _, _,
  _, P[10]!, P[10]!, P[10]!, P[10]!, _,
  P[10]!, P[10]!, P[13]!, P[10]!, P[10]!, P[10]!,
  _, P[10]!, P[10]!, P[10]!, P[10]!, _,
  _, P[10]!, P[10]!, P[10]!, P[10]!, _,
  _, P[10]!, P[10]!, P[10]!, P[10]!, _,
  _, _, P[10]!, P[10]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, P[1]!, _, _, P[1]!, _,
]);

const shellySprite = new Sprite(6, 12, [
  _, P[7]!, P[7]!, P[7]!, P[7]!, _,
  _, P[7]!, P[6]!, P[6]!, P[7]!, _,
  _, _, P[6]!, P[6]!, _, _,
  _, P[6]!, P[6]!, P[6]!, P[6]!, _,
  _, P[8]!, P[8]!, P[8]!, P[8]!, _,
  _, P[8]!, P[13]!, P[8]!, P[8]!, _,
  _, P[8]!, P[8]!, P[8]!, P[8]!, _,
  _, P[8]!, P[8]!, P[8]!, P[8]!, _,
  _, _, P[1]!, P[1]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, P[1]!, _, _, P[1]!, _,
]);

const trumanSprite = new Sprite(7, 12, [
  _, P[15]!, P[15]!, P[15]!, P[15]!, P[15]!, _,
  _, _, P[15]!, P[15]!, P[15]!, _, _,
  _, _, P[6]!, P[6]!, P[6]!, _, _,
  _, _, P[6]!, P[6]!, P[6]!, _, _,
  _, P[15]!, P[15]!, P[15]!, P[15]!, P[15]!, _,
  _, P[15]!, P[14]!, P[15]!, P[14]!, P[15]!, _,
  _, P[15]!, P[15]!, P[15]!, P[15]!, P[15]!, _,
  _, P[15]!, P[15]!, P[15]!, P[15]!, P[15]!, _,
  _, _, P[15]!, P[15]!, P[15]!, _, _,
  _, _, P[1]!, _, P[1]!, _, _,
  _, _, P[1]!, _, P[1]!, _, _,
  _, P[1]!, _, _, _, P[1]!, _,
]);

const logLadySprite = new Sprite(6, 12, [
  _, P[14]!, P[14]!, P[14]!, P[14]!, _,
  _, P[14]!, P[6]!, P[6]!, P[14]!, _,
  _, _, P[6]!, P[6]!, _, _,
  _, P[4]!, P[4]!, P[4]!, P[4]!, _,
  _, P[4]!, P[4]!, P[4]!, P[4]!, _,
  _, P[4]!, P[15]!, P[4]!, P[4]!, _,
  _, P[4]!, P[15]!, P[4]!, P[4]!, _,
  _, P[4]!, P[15]!, P[4]!, P[4]!, _,
  _, _, P[4]!, P[4]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, _, P[1]!, P[1]!, _, _,
  _, P[1]!, _, _, P[1]!, _,
]);

const lauraSprite = new Sprite(6, 12, [
  _, P[7]!, P[7]!, P[7]!, P[7]!, _,
  P[7]!, P[7]!, P[6]!, P[6]!, P[7]!, P[7]!,
  _, _, P[6]!, P[6]!, _, _,
  _, P[13]!, P[13]!, P[13]!, P[13]!, _,
  _, P[13]!, P[13]!, P[13]!, P[13]!, _,
  _, P[13]!, P[13]!, P[13]!, P[13]!, _,
  _, P[13]!, P[13]!, P[13]!, P[13]!, _,
  _, P[13]!, P[13]!, P[13]!, P[13]!, _,
  _, _, P[13]!, P[13]!, _, _,
  _, _, P[6]!, P[6]!, _, _,
  _, _, P[6]!, P[6]!, _, _,
  _, P[6]!, _, _, P[6]!, _,
]);

/** Draw a sprite at 2x scale so characters aren't tiny at 320x300. */
function blit2x(fb: Framebuffer, sprite: Sprite, x: number, y: number) {
  const sw = sprite.width;
  const sh = sprite.height;
  const px = sprite.pixels;
  for (let sy = 0; sy < sh; sy++) {
    for (let sx = 0; sx < sw; sx++) {
      const c = px[sy * sw + sx]!;
      if (c === TRANSPARENT) continue;
      const dx = x + sx * 2;
      const dy = y + sy * 2;
      fb.set(dx, dy, c);
      fb.set(dx + 1, dy, c);
      fb.set(dx, dy + 1, c);
      fb.set(dx + 1, dy + 1, c);
    }
  }
}

// --- Types ---

interface Hotspot {
  x: number; y: number; w: number; h: number;
  name: string;
  onLook?: string;
  onTalk?: string;
  onTake?: string;
  onUse?: string;
  exit?: string;
}

type Verb = 'WALK' | 'LOOK' | 'TALK' | 'TAKE' | 'USE';
const VERBS: Verb[] = ['WALK', 'LOOK', 'TALK', 'TAKE', 'USE'];

const W = 320;
const ROOM_H = 220;
const UI_Y = 226;
const INV_Y = 262;

// --- Room Drawing (320x220 room area) ---

function drawDiner(fb: Framebuffer, time: number) {
  // Floor
  fb.fillRect(0, 150, W, 70, P[15]!);
  // Back wall
  fb.fillRect(0, 0, W, 150, P[1]!);
  // Wainscoting
  fb.fillRect(0, 75, W, 75, P[2]!);
  fb.line(0, 75, W - 1, 75, P[10]!);
  // Window
  fb.fillRect(17, 15, 66, 55, P[3]!);
  fb.strokeRect(17, 15, 66, 55, P[10]!);
  fb.line(50, 15, 50, 69, P[10]!);
  // Counter
  fb.fillRect(0, 138, W, 15, P[14]!);
  fb.line(0, 138, W - 1, 138, P[13]!);
  // Stools
  for (let i = 0; i < 5; i++) {
    const sx = 30 + i * 45;
    fb.fillRect(sx, 165, 14, 8, P[5]!);
    fb.fillRect(sx + 5, 173, 4, 20, P[14]!);
  }
  // Pie case
  fb.fillRect(217, 90, 36, 44, P[14]!);
  fb.strokeRect(217, 90, 36, 44, P[10]!);
  // Pies inside
  fb.fillRect(222, 108, 12, 10, P[5]!);
  fb.fillRect(238, 108, 12, 10, P[7]!);
  // Coffee pot
  fb.fillRect(267, 100, 16, 34, P[15]!);
  fb.fillRect(267, 94, 16, 10, P[14]!);
  // Neon sign "DOUBLE R"
  const glow = Math.sin(time * 2) > 0 ? P[5]! : P[6]!;
  fb.text('DOUBLE R', 120, 25, glow);
  // Door right
  fb.fillRect(298, 95, 22, 125, P[15]!);
  fb.set(302, 155, P[7]!);
}

function drawStation(fb: Framebuffer, _time: number) {
  // Floor
  fb.fillRect(0, 150, W, 70, P[10]!);
  // Walls
  fb.fillRect(0, 0, W, 150, P[2]!);
  // Desk
  fb.fillRect(100, 118, 100, 36, P[15]!);
  fb.line(100, 118, 199, 118, P[14]!);
  // Evidence board
  fb.fillRect(117, 15, 86, 88, P[1]!);
  fb.strokeRect(117, 15, 86, 88, P[15]!);
  // Pins and strings
  fb.set(135, 38, P[5]!); fb.set(158, 30, P[5]!); fb.set(178, 50, P[5]!);
  fb.line(135, 38, 158, 30, P[7]!);
  fb.line(158, 30, 178, 50, P[7]!);
  fb.text('?', 150, 62, P[5]!);
  // Donuts
  fb.fillCircle(118, 132, 6, P[7]!);
  fb.set(118, 132, P[15]!);
  fb.fillCircle(132, 134, 6, P[7]!);
  fb.set(132, 134, P[15]!);
  // File cabinet
  fb.fillRect(233, 48, 30, 104, P[14]!);
  fb.strokeRect(233, 48, 30, 104, P[10]!);
  fb.line(233, 83, 262, 83, P[10]!);
  fb.line(233, 118, 262, 118, P[10]!);
  // Doors
  fb.fillRect(0, 95, 22, 125, P[15]!);
  fb.set(18, 155, P[7]!);
  fb.fillRect(298, 95, 22, 125, P[15]!);
  fb.set(302, 155, P[7]!);
  // Twin Peaks map
  fb.fillRect(30, 22, 55, 55, P[8]!);
  fb.strokeRect(30, 22, 55, 55, P[10]!);
  fb.text('TP', 46, 42, P[1]!);
}

function drawHotel(fb: Framebuffer, _time: number) {
  // Floor - patterned carpet
  for (let x = 0; x < W; x += 14) {
    fb.fillRect(x, 150, 7, 70, P[4]!);
    fb.fillRect(x + 7, 150, 7, 70, P[1]!);
  }
  // Walls - wood paneling
  fb.fillRect(0, 0, W, 150, P[15]!);
  for (let x = 0; x < W; x += 20) {
    fb.line(x, 0, x, 149, P[1]!);
  }
  fb.line(0, 75, W - 1, 75, P[1]!);
  // Deer head mount
  fb.fillRect(148, 18, 24, 38, P[15]!);
  fb.fillRect(154, 8, 12, 14, P[15]!);
  fb.set(150, 14, P[14]!); fb.set(168, 14, P[14]!);
  // Room doors
  fb.fillRect(50, 60, 28, 88, P[1]!);
  fb.strokeRect(50, 60, 28, 88, P[15]!);
  fb.text('315', 53, 65, P[7]!);
  fb.set(75, 104, P[7]!);
  fb.fillRect(217, 60, 28, 88, P[1]!);
  fb.strokeRect(217, 60, 28, 88, P[15]!);
  fb.text('316', 220, 65, P[7]!);
  // Red curtains at far end
  for (let y = 60; y < 200; y += 2) {
    fb.fillRect(280, y, 38, 2, y % 4 === 0 ? P[5]! : P[6]!);
  }
  fb.fillRect(296, 60, 6, 140, P[1]!);
  // Exit left
  fb.fillRect(0, 95, 22, 125, P[15]!);
  fb.set(18, 155, P[7]!);
}

function drawRedRoom(fb: Framebuffer, time: number) {
  // Chevron floor
  for (let y = 125; y < ROOM_H; y++) {
    for (let x = 0; x < W; x++) {
      const checker = ((x + y) % 20 < 10) !== ((x - y + 400) % 20 < 10);
      fb.set(x, y, checker ? P[13]! : P[0]!);
    }
  }
  // Red curtains — column-based for performance
  for (let x = 0; x < W; x++) {
    const isLight = Math.sin(x * 0.08 + time * 0.5) > 0;
    const color = isLight ? P[5]! : P[6]!;
    for (let y = 0; y < 125; y++) {
      fb.set(x, y, color);
    }
  }
  // Darker folds
  for (let x = 0; x < W; x += 34) {
    for (let y = 0; y < 125; y++) {
      fb.set(x, y, P[1]!);
    }
  }
  // Chair
  fb.fillRect(36, 105, 26, 22, P[5]!);
  fb.fillRect(36, 88, 26, 18, P[5]!);
  fb.fillRect(36, 127, 6, 16, P[1]!);
  fb.fillRect(56, 127, 6, 16, P[1]!);
  // Lamp
  fb.fillRect(258, 72, 4, 52, P[1]!);
  const lampGlow = Math.sin(time * 1.5) > -0.5 ? P[7]! : P[15]!;
  fb.fillCircle(260, 68, 8, lampGlow);
  // Exit curtains
  fb.fillRect(145, 0, 30, 125, P[1]!);
  fb.text('EXIT', 147, 55, P[5]!);
}

// --- Dialog Data ---

const DIALOGS: Record<string, string[][]> = {
  shelly_intro: [
    ['SHELLY', "Welcome to the Double R, honey."],
    ['SHELLY', "Best coffee and cherry pie\nin the whole state."],
    ['COOPER', "Diane, I have just arrived\nat the most wonderful diner."],
  ],
  shelly_talk: [
    ['SHELLY', "That cherry pie will change\nyour life, Agent Cooper."],
    ['COOPER', "I have no doubt about that."],
  ],
  truman_intro: [
    ['TRUMAN', "Agent Cooper, welcome to\nTwin Peaks."],
    ['TRUMAN', "We've got a real situation\non our hands."],
    ['COOPER', "Harry, I'm going to let you\nin on a little secret."],
    ['COOPER', "Every day, once a day, give\nyourself a present."],
    ['TRUMAN', "...What kind of present?"],
    ['COOPER', "Don't plan it. Just let it\nhappen."],
  ],
  truman_talk: [
    ['TRUMAN', "The evidence board has\neverything we know so far."],
    ['TRUMAN', "Which, I'm afraid, isn't\nmuch."],
  ],
  loglady_intro: [
    ['LOG LADY', "I carry a log. Yes."],
    ['LOG LADY', "My log has something to\ntell you."],
    ['COOPER', "What does the log want to\ntell me?"],
    ['LOG LADY', "The owls are not what\nthey seem."],
    ['LOG LADY', "Do not search for all the\nanswers at once."],
  ],
  loglady_talk: [
    ['LOG LADY', "There is fire where you\nare going."],
    ['LOG LADY', "My log does not judge."],
  ],
  laura_intro: [
    ['LAURA', "I feel like I know her."],
    ['LAURA', "But sometimes my arms\nbend back."],
    ['COOPER', "Who killed you?"],
    ['LAURA', "Meanwhile..."],
  ],
  laura_file: [
    ['LAURA', "You found the answers\nin the wrong place."],
    ['LAURA', "I'll see you again\nin 25 years."],
    ['COOPER', "Diane, I have no idea\nwhere this will lead us."],
    ['COOPER', "But I have a definite\nfeeling it will be a place\nboth wonderful and strange."],
  ],
};

// --- Game ---

export function createCherry(onExit: () => void): Game {
  type RoomId = 'diner' | 'station' | 'hotel' | 'redroom';

  const state = {
    room: 'diner' as RoomId,
    verb: 'WALK' as Verb,
    coopX: 140, coopY: 170,
    targetX: 140, targetY: 170,
    inventory: [] as string[],
    flags: {} as Record<string, boolean>,
    dialog: null as string[][] | null,
    dialogIndex: 0,
    statusText: '',
    statusTimer: 0,
    time: 0,
    useItem: null as string | null,
  };

  function hasItem(name: string) { return state.inventory.includes(name); }
  function addItem(name: string, v: Vocssel) {
    if (!hasItem(name)) { state.inventory.push(name); v.audio.sfx('coin'); }
  }

  function showDialog(id: string) {
    const d = DIALOGS[id];
    if (d) { state.dialog = d; state.dialogIndex = 0; }
  }

  function setStatus(text: string) { state.statusText = text; state.statusTimer = 2; }

  function getHotspots(): Hotspot[] {
    switch (state.room) {
      case 'diner': return [
        { x: 217, y: 90, w: 36, h: 44, name: 'PIE CASE', onLook: "Damn fine cherry pie.\nI can almost taste it.", onTake: 'CHERRY PIE' },
        { x: 267, y: 94, w: 18, h: 40, name: 'COFFEE POT', onLook: "Black as midnight\non a moonless night.", onTake: 'COFFEE' },
        { x: 100, y: 10, w: 120, h: 40, name: 'NEON SIGN', onLook: "The Double R Diner.\nA damn fine establishment." },
        { x: 82, y: 130, w: 24, h: 36, name: 'SHELLY', onTalk: state.flags['met_shelly'] ? 'shelly_talk' : 'shelly_intro' },
        { x: 298, y: 95, w: 22, h: 125, name: 'DOOR', exit: 'station' },
      ];
      case 'station': return [
        { x: 117, y: 15, w: 86, h: 88, name: 'EVIDENCE BOARD', onLook: "Photos, strings, questions.\nThe work of a mind\nsearching for truth." },
        { x: 233, y: 48, w: 30, h: 104, name: 'FILE CABINET', onLook: "Case files. Decades worth.", onTake: 'CASE FILE' },
        { x: 110, y: 126, w: 30, h: 18, name: 'DONUTS', onLook: "A law enforcement staple.\nHarry has good taste." },
        { x: 157, y: 130, w: 26, h: 36, name: 'TRUMAN', onTalk: state.flags['met_truman'] ? 'truman_talk' : 'truman_intro' },
        { x: 0, y: 95, w: 22, h: 125, name: 'DOOR', exit: 'diner' },
        { x: 298, y: 95, w: 22, h: 125, name: 'DOOR', exit: 'hotel' },
      ];
      case 'hotel': return [
        { x: 50, y: 60, w: 28, h: 88, name: 'ROOM 315', onLook: "My room. The bed is\nremarkably comfortable." },
        { x: 148, y: 8, w: 24, h: 48, name: 'DEER HEAD', onLook: "A majestic creature,\nforever watchful." },
        { x: 100, y: 140, w: 24, h: 36, name: 'LOG LADY', onTalk: state.flags['met_loglady'] ? 'loglady_talk' : 'loglady_intro' },
        { x: 280, y: 60, w: 38, h: 140, name: 'RED CURTAINS', onLook: "Something pulls me\ntoward them...", exit: 'redroom' },
        { x: 0, y: 95, w: 22, h: 125, name: 'DOOR', exit: 'station' },
      ];
      case 'redroom': return [
        { x: 36, y: 88, w: 26, h: 40, name: 'CHAIR', onLook: "Sit down. Or don't.\nTime has no meaning here." },
        { x: 250, y: 62, w: 24, h: 62, name: 'LAMP', onLook: "The light flickers\nbetween worlds." },
        { x: 173, y: 100, w: 24, h: 36, name: 'LAURA', onTalk: state.flags['met_laura'] ? undefined : 'laura_intro',
          onUse: state.useItem === 'CASE FILE' ? 'laura_file' : undefined },
        { x: 135, y: 0, w: 50, h: 125, name: 'EXIT', exit: 'hotel' },
      ];
    }
  }

  function enterRoom(id: RoomId) {
    const prev = state.room;
    state.room = id;
    switch (id) {
      case 'diner': state.coopX = 270; break;
      case 'station': state.coopX = prev === 'diner' ? 35 : 270; break;
      case 'hotel': state.coopX = 35; break;
      case 'redroom': state.coopX = 160; break;
    }
    state.targetX = state.coopX;
    state.coopY = 170;
    state.targetY = 170;
  }

  function handleClick(mx: number, my: number, v: Vocssel) {
    // Dialog active — advance
    if (state.dialog) {
      state.dialogIndex++;
      v.audio.play(600, 0.03, 'square', 0.05);
      if (state.dialogIndex >= state.dialog.length) {
        state.dialog = null;
      }
      return;
    }

    // Verb bar click
    if (my >= UI_Y && my < INV_Y) {
      const vi = Math.floor((mx / W) * VERBS.length);
      if (vi >= 0 && vi < VERBS.length) {
        state.verb = VERBS[vi]!;
        state.useItem = null;
        v.audio.play(400, 0.03, 'square', 0.04);
      }
      return;
    }

    // Inventory click
    if (my >= INV_Y) {
      const itemW = 64;
      const idx = Math.floor(mx / itemW);
      if (idx < state.inventory.length) {
        if (state.verb === 'USE') {
          state.useItem = state.inventory[idx]!;
          setStatus(`USE ${state.useItem} WITH...`);
        } else if (state.verb === 'LOOK') {
          setStatus(state.inventory[idx]!);
        }
      }
      return;
    }

    // Room click
    if (my < ROOM_H) {
      const hotspots = getHotspots();
      for (const hs of hotspots) {
        if (mx >= hs.x && mx < hs.x + hs.w && my >= hs.y && my < hs.y + hs.h) {
          state.targetX = Math.max(20, Math.min(296, hs.x + hs.w / 2));
          state.targetY = Math.max(140, Math.min(200, hs.y + hs.h));

          switch (state.verb) {
            case 'LOOK':
              if (hs.onLook) setStatus(hs.onLook);
              else setStatus(`Nothing special about\nthe ${hs.name}.`);
              break;
            case 'TALK':
              if (hs.onTalk) {
                showDialog(hs.onTalk);
                if (hs.name === 'SHELLY') state.flags['met_shelly'] = true;
                if (hs.name === 'TRUMAN') state.flags['met_truman'] = true;
                if (hs.name === 'LOG LADY') state.flags['met_loglady'] = true;
                if (hs.name === 'LAURA') state.flags['met_laura'] = true;
              } else {
                setStatus(`You can't talk to the\n${hs.name}.`);
              }
              break;
            case 'TAKE':
              if (hs.onTake) {
                if (!hasItem(hs.onTake)) {
                  addItem(hs.onTake, v);
                  setStatus(`Picked up ${hs.onTake}.`);
                } else {
                  setStatus("Already got it.");
                }
              } else {
                setStatus(`Can't take the ${hs.name}.`);
              }
              break;
            case 'USE':
              if (state.useItem && hs.onUse) {
                showDialog(hs.onUse);
                state.useItem = null;
              } else if (hs.exit) {
                enterRoom(hs.exit as RoomId);
                v.audio.play(300, 0.08, 'triangle', 0.06);
              } else {
                setStatus("That doesn't work.");
              }
              break;
            case 'WALK':
              if (hs.exit) {
                enterRoom(hs.exit as RoomId);
                v.audio.play(300, 0.08, 'triangle', 0.06);
              }
              break;
          }
          return;
        }
      }
      // No hotspot — just walk
      state.targetX = Math.max(20, Math.min(296, mx));
      state.targetY = Math.max(140, Math.min(200, my));
    }
  }

  return {
    resolution: { width: 320, height: 300 },

    update(dt: number, v: Vocssel) {
      state.time += dt;
      if (state.statusTimer > 0) state.statusTimer -= dt;
      if (v.keys.pressed('Escape')) { onExit(); return; }

      // Walk Cooper toward target
      const dx = state.targetX - state.coopX;
      const dy = state.targetY - state.coopY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1) {
        const speed = 65;
        const step = Math.min(speed * dt, dist);
        state.coopX += (dx / dist) * step;
        state.coopY += (dy / dist) * step;
      }

      // Mouse click
      if (v.mouse.pressed()) {
        handleClick(v.mouse.x, v.mouse.y, v);
      }
    },

    draw(fb: Framebuffer, v: Vocssel) {
      fb.clear(P[0]!);

      // Draw room background
      switch (state.room) {
        case 'diner': drawDiner(fb, state.time); break;
        case 'station': drawStation(fb, state.time); break;
        case 'hotel': drawHotel(fb, state.time); break;
        case 'redroom': drawRedRoom(fb, state.time); break;
      }

      // Draw room NPCs (2x scale)
      if (state.room === 'diner') blit2x(fb, shellySprite, 85, 132);
      if (state.room === 'station') blit2x(fb, trumanSprite, 160, 132);
      if (state.room === 'hotel') blit2x(fb, logLadySprite, 103, 146);
      if (state.room === 'redroom') blit2x(fb, lauraSprite, 178, 105);

      // Draw Cooper (2x scale)
      blit2x(fb, cooperSprite, (state.coopX - 6) | 0, (state.coopY - 12) | 0);

      // Room label (top-left with dark backing)
      const roomNames: Record<string, string> = {
        diner: 'THE DOUBLE R DINER',
        station: "SHERIFF'S STATION",
        hotel: 'GREAT NORTHERN HOTEL',
        redroom: 'THE RED ROOM',
      };
      const roomName = roomNames[state.room] ?? '';
      fb.fillRect(0, 0, roomName.length * 5 + 8, 10, P[0]!);
      fb.text(roomName, 4, 2, P[14]!);

      // --- UI ---
      fb.fillRect(0, UI_Y, W, 74, P[0]!);
      fb.line(0, UI_Y, W - 1, UI_Y, P[10]!);

      // Verb bar
      const vw = W / VERBS.length;
      for (let i = 0; i < VERBS.length; i++) {
        const vx = (i * vw + 10) | 0;
        const selected = VERBS[i] === state.verb;
        fb.text(VERBS[i]!, vx, UI_Y + 6, selected ? P[7]! : P[14]!);
      }

      // Inventory
      fb.line(0, INV_Y - 1, W - 1, INV_Y - 1, P[10]!);
      for (let i = 0; i < state.inventory.length; i++) {
        const ix = 4 + i * 64;
        fb.text(state.inventory[i]!, ix, INV_Y + 4, P[8]!);
      }

      // Cursor highlight
      const mx = v.mouse.x, my = v.mouse.y;
      if (my < ROOM_H) {
        fb.set(mx, my, P[13]!);
        fb.set(mx - 1, my, P[13]!); fb.set(mx + 1, my, P[13]!);
        fb.set(mx, my - 1, P[13]!); fb.set(mx, my + 1, P[13]!);
        // Hotspot name tooltip
        for (const hs of getHotspots()) {
          if (mx >= hs.x && mx < hs.x + hs.w && my >= hs.y && my < hs.y + hs.h) {
            fb.text(hs.name, mx + 6, my - 8, P[7]!);
            break;
          }
        }
      }

      // Status text / dialog
      if (state.dialog && state.dialogIndex < state.dialog.length) {
        const line = state.dialog[state.dialogIndex]!;
        const speaker = line[0]!;
        const text = line[1]!;
        fb.fillRect(4, ROOM_H - 58, W - 8, 54, P[0]!);
        fb.strokeRect(4, ROOM_H - 58, W - 8, 54, P[10]!);
        const nameColor = speaker === 'COOPER' ? P[9]! :
          speaker === 'LAURA' ? P[6]! :
          speaker === 'LOG LADY' ? P[4]! : P[8]!;
        fb.text(speaker, 10, ROOM_H - 54, nameColor);
        fb.text(text, 10, ROOM_H - 42, P[13]!);
      } else if (state.statusTimer > 0) {
        fb.fillRect(4, ROOM_H - 44, W - 8, 40, P[0]!);
        fb.strokeRect(4, ROOM_H - 44, W - 8, 40, P[10]!);
        fb.text(state.statusText, 10, ROOM_H - 38, P[13]!);
      }

      // FPS
      fb.text(`FPS ${v.clock.fps}`, W - 42, 292, P[10]!);
    },
  };
}
