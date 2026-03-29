import { Framebuffer, Sprite, Random, VOCSSEL16, TRANSPARENT } from '../../src/index.js';
import type { Game, Vocssel } from '../../src/index.js';

const P = VOCSSEL16;
const _ = TRANSPARENT;

// --- Sprites ---

// Spaceman with jetpack
const hero = new Sprite(8, 8, [
  _, _, P[13]!, P[13]!, P[13]!, _, _, _,
  _, P[13]!, P[9]!, P[13]!, P[9]!, P[13]!, _, _,
  _, _, P[13]!, P[13]!, P[13]!, _, _, _,
  _, P[14]!, P[14]!, P[13]!, P[14]!, P[14]!, _, _,
  P[10]!, P[14]!, P[14]!, P[14]!, P[14]!, P[14]!, P[10]!, _,
  P[10]!, P[11]!, P[14]!, P[14]!, P[14]!, P[11]!, P[10]!, _,
  _, _, P[14]!, _, P[14]!, _, _, _,
  _, _, P[10]!, _, P[10]!, _, _, _,
]);

// Space bug — green alien drone
const slimeSprite = new Sprite(6, 5, [
  P[8]!, _, P[8]!, P[8]!, _, P[8]!,
  _, P[8]!, P[12]!, P[12]!, P[8]!, _,
  P[8]!, P[12]!, P[1]!, P[1]!, P[12]!, P[8]!,
  _, P[8]!, P[12]!, P[12]!, P[8]!, _,
  _, _, P[8]!, P[8]!, _, _,
]);

// Asteroid brute — big rocky tank
const bruteSprite = new Sprite(7, 6, [
  _, _, P[15]!, P[15]!, P[15]!, _, _,
  _, P[15]!, P[14]!, P[15]!, P[14]!, P[15]!, _,
  P[15]!, P[14]!, P[5]!, P[5]!, P[5]!, P[14]!, P[15]!,
  P[15]!, P[15]!, P[5]!, P[14]!, P[15]!, P[15]!, P[15]!,
  _, P[15]!, P[14]!, P[15]!, P[14]!, P[15]!, _,
  _, _, P[15]!, _, P[15]!, _, _,
]);

// Phase warper — glowing cyan ghost
const warperSprite = new Sprite(6, 5, [
  _, P[9]!, _, _, P[9]!, _,
  P[9]!, P[3]!, P[9]!, P[9]!, P[3]!, P[9]!,
  P[3]!, P[13]!, P[3]!, P[3]!, P[13]!, P[3]!,
  _, P[9]!, P[3]!, P[3]!, P[9]!, _,
  P[9]!, _, P[9]!, P[9]!, _, P[9]!,
]);

const coin = new Sprite(5, 5, [
  _, P[7]!, P[7]!, P[7]!, _,
  P[7]!, P[7]!, P[15]!, P[7]!, P[7]!,
  P[7]!, P[15]!, P[15]!, P[15]!, P[7]!,
  P[7]!, P[7]!, P[15]!, P[7]!, P[7]!,
  _, P[7]!, P[7]!, P[7]!, _,
]);

const gunPickup = new Sprite(7, 5, [
  _, _, P[14]!, P[14]!, P[14]!, _, _,
  _, P[14]!, P[11]!, P[11]!, P[11]!, P[14]!, _,
  P[14]!, P[11]!, P[13]!, P[13]!, P[11]!, P[11]!, P[14]!,
  _, P[14]!, P[11]!, P[11]!, P[11]!, P[14]!, _,
  _, _, _, P[14]!, _, _, _,
]);

const shotgunPickup = new Sprite(7, 5, [
  _, _, P[5]!, P[5]!, P[5]!, _, _,
  _, P[5]!, P[15]!, P[15]!, P[15]!, P[5]!, _,
  P[5]!, P[15]!, P[13]!, P[13]!, P[15]!, P[15]!, P[5]!,
  _, P[5]!, P[15]!, P[15]!, P[15]!, P[5]!, _,
  _, _, _, P[5]!, _, _, _,
]);

const spearPickup = new Sprite(7, 5, [
  _, _, P[9]!, P[9]!, P[9]!, _, _,
  _, P[9]!, P[3]!, P[3]!, P[3]!, P[9]!, _,
  P[9]!, P[3]!, P[13]!, P[13]!, P[3]!, P[3]!, P[9]!,
  _, P[9]!, P[3]!, P[3]!, P[3]!, P[9]!, _,
  _, _, _, P[9]!, _, _, _,
]);

const healthPack = new Sprite(5, 5, [
  _, _, P[5]!, _, _,
  _, P[5]!, P[6]!, P[5]!, _,
  P[5]!, P[6]!, P[13]!, P[6]!, P[5]!,
  _, P[5]!, P[6]!, P[5]!, _,
  _, _, P[5]!, _, _,
]);

// --- Types ---

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  color: number;
}

interface Bullet {
  x: number; y: number;
  vx: number; vy: number;
  life: number;
  damage: number;
  size: number;
  color: number;
  pierce: boolean;
}

type WeaponType = 'sword' | 'gun' | 'shotgun' | 'spear';

interface WeaponDef {
  name: string;
  color: number;
  ammo: number;
  cooldown: number;
}

interface WeaponPickup {
  x: number; y: number;
  type: WeaponType;
  bob: number;
}

type EnemyType = 'slime' | 'brute' | 'warper';

interface Enemy {
  x: number; y: number;
  vx: number; vy: number;
  hp: number;
  maxHp: number;
  type: EnemyType;
  hitFlash: number;
  warpTimer: number;
  warpFlash: number;
}

const WEAPONS: Record<WeaponType, WeaponDef> = {
  sword:   { name: 'SWORD',   color: P[7]!,  ammo: -1,  cooldown: 0.2 },
  gun:     { name: 'GUN',     color: P[14]!, ammo: 30,  cooldown: 0.15 },
  shotgun: { name: 'SHOTGUN', color: P[5]!,  ammo: 12,  cooldown: 0.5 },
  spear:   { name: 'SPEAR',   color: P[9]!,  ammo: 20,  cooldown: 0.3 },
};

const ENEMY_SPRITES: Record<EnemyType, Sprite> = {
  slime: slimeSprite,
  brute: bruteSprite,
  warper: warperSprite,
};

const PICKUP_SPRITES: Record<WeaponType, Sprite> = {
  sword: coin,
  gun: gunPickup,
  shotgun: shotgunPickup,
  spear: spearPickup,
};

// --- Game Factory ---

export function createArena(onExit: () => void): Game {
  const rng = new Random(42);

  const state = {
    px: 60, py: 60,
    fdx: 1, fdy: 0,
    hp: 5,
    maxHp: 5,
    iframes: 0,
    score: 0,
    kills: 0,
    coinStreak: 0,
    level: 1,
    killsForNext: 5,
    levelUpTimer: 0,
    weapon: 'sword' as WeaponType,
    ammo: -1,
    attackCooldown: 0,
    particles: [] as Particle[],
    bullets: [] as Bullet[],
    enemies: [] as Enemy[],
    coins: [] as { x: number; y: number; bob: number }[],
    pickups: [] as WeaponPickup[],
    healthPacks: [] as { x: number; y: number; bob: number }[],
    stars: [] as { x: number; y: number; bright: number; speed: number }[],
    time: 0,
    shakeTimer: 0,
    dead: false,
  };

  for (let i = 0; i < 35; i++) {
    state.stars.push({ x: rng.int(0, 128), y: rng.int(0, 128), bright: 0.2, speed: 0.8 + rng.next() * 1.2 });
  }
  for (let i = 0; i < 10; i++) {
    state.stars.push({ x: rng.int(0, 128), y: rng.int(0, 128), bright: 0.5, speed: 2 + rng.next() * 1.5 });
  }

  function killsToLevel(lvl: number): number {
    return 5 + (lvl - 1) * 3 + Math.floor((lvl - 1) * (lvl - 1) * 0.5);
  }

  const MAX_HP = 8;

  function checkLevelUp(v: Vocssel) {
    if (state.kills >= state.killsForNext) {
      state.kills -= state.killsForNext;
      state.level++;
      state.killsForNext = killsToLevel(state.level);
      state.levelUpTimer = 2.0;
      if (state.maxHp < MAX_HP) state.maxHp++;
      state.hp = Math.min(state.hp + 2, state.maxHp);
      if (state.weapon !== 'sword' && state.ammo > 0) state.ammo += 5;
      v.audio.sfx('powerup');
      spawnParticles(state.px + 4, state.py + 4, P[7]!, 15);
      spawnParticles(state.px + 4, state.py + 4, P[9]!, 10);
    }
  }

  function spawnEnemy() {
    const side = rng.int(0, 4);
    let x: number, y: number;
    switch (side) {
      case 0: x = rng.int(0, 128); y = -8; break;
      case 1: x = 136; y = rng.int(0, 128); break;
      case 2: x = rng.int(0, 128); y = 136; break;
      default: x = -8; y = rng.int(0, 128); break;
    }
    let type: EnemyType = 'slime';
    if (state.level >= 5 && rng.chance(0.15)) type = 'warper';
    else if (state.level >= 3 && rng.chance(0.2)) type = 'brute';
    const bonusHp = Math.min(3, Math.floor((state.level - 1) / 3));
    let hp: number;
    switch (type) {
      case 'slime':  hp = 2 + bonusHp; break;
      case 'brute':  hp = 5 + bonusHp; break;
      case 'warper': hp = 3 + bonusHp; break;
    }
    state.enemies.push({ x, y, vx: 0, vy: 0, hp, maxHp: hp, type, hitFlash: 0, warpTimer: 2 + rng.next() * 3, warpFlash: 0 });
  }

  function spawnCoin() {
    state.coins.push({ x: rng.int(10, 118), y: rng.int(10, 118), bob: rng.next() * Math.PI * 2 });
  }

  function spawnWeaponPickup() {
    const types: WeaponType[] = ['gun', 'shotgun', 'spear'];
    state.pickups.push({ x: rng.int(10, 110), y: rng.int(20, 110), type: rng.pick(types), bob: rng.next() * Math.PI * 2 });
  }

  function spawnParticles(x: number, y: number, color: number, count: number) {
    for (let i = 0; i < count; i++) {
      const angle = rng.next() * Math.PI * 2;
      const speed = 20 + rng.next() * 60;
      state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.3 + rng.next() * 0.5, maxLife: 0.3 + rng.next() * 0.5, color });
    }
  }

  function killEnemy(i: number, v: Vocssel) {
    const e = state.enemies[i]!;
    spawnParticles(e.x + 3, e.y + 2, e.type === 'brute' ? P[4]! : e.type === 'warper' ? P[9]! : P[8]!, 12);
    state.enemies.splice(i, 1);
    state.score += e.type === 'brute' ? 25 : e.type === 'warper' ? 20 : 10;
    state.kills++;
    v.audio.sfx('explode');
    checkLevelUp(v);
  }

  function hurtPlayer(v: Vocssel) {
    if (state.iframes > 0 || state.dead) return;
    state.hp--;
    state.iframes = 1.0;
    state.shakeTimer = 0.15;
    v.audio.sfx('hit');
    spawnParticles(state.px + 4, state.py + 4, P[5]!, 6);
    if (state.hp <= 0) {
      state.dead = true;
      spawnParticles(state.px + 4, state.py + 4, P[5]!, 20);
      v.audio.sfx('explode');
    }
  }

  function doSwordAttack(v: Vocssel) {
    v.audio.play(500, 0.06, 'sawtooth', 0.1);
    state.shakeTimer = 0.08;
    const ax = state.px + 4 + state.fdx * 10;
    const ay = state.py + 4 + state.fdy * 10;
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i]!;
      if (Math.abs(e.x + 3 - ax) < 12 && Math.abs(e.y + 2 - ay) < 12) {
        e.hp -= 2; e.hitFlash = 0.1;
        const dx = e.x - state.px, dy = e.y - state.py;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        e.x += (dx / d) * 8; e.y += (dy / d) * 8;
        if (e.hp <= 0) killEnemy(i, v);
      }
    }
  }

  function fireGun(v: Vocssel) {
    v.audio.play(800, 0.05, 'square', 0.1);
    let fdx = state.fdx, fdy = state.fdy;
    if (fdx !== 0 && fdy !== 0) { const l = Math.SQRT2; fdx /= l; fdy /= l; }
    state.bullets.push({ x: state.px + 4, y: state.py + 4, vx: fdx * 200, vy: fdy * 200, life: 0.8, damage: 2, size: 2, color: P[7]!, pierce: false });
    spawnParticles(state.px + 4 + state.fdx * 6, state.py + 4 + state.fdy * 6, P[7]!, 3);
  }

  function fireShotgun(v: Vocssel) {
    v.audio.noise(0.1, 0.2);
    v.audio.play(200, 0.08, 'sawtooth', 0.12);
    state.shakeTimer = 0.1;
    const baseAngle = Math.atan2(state.fdy, state.fdx);
    for (let i = -2; i <= 2; i++) {
      const angle = baseAngle + i * 0.15;
      const speed = 160 + rng.next() * 40;
      state.bullets.push({ x: state.px + 4, y: state.py + 4, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.35, damage: 1, size: 1, color: P[5]!, pierce: false });
    }
    spawnParticles(state.px + 4 + state.fdx * 6, state.py + 4 + state.fdy * 6, P[5]!, 5);
  }

  function fireSpear(v: Vocssel) {
    v.audio.play(600, 0.08, 'triangle', 0.1);
    let fdx = state.fdx, fdy = state.fdy;
    if (fdx !== 0 && fdy !== 0) { const l = Math.SQRT2; fdx /= l; fdy /= l; }
    state.bullets.push({ x: state.px + 4, y: state.py + 4, vx: fdx * 180, vy: fdy * 180, life: 1.0, damage: 3, size: 3, color: P[9]!, pierce: true });
  }

  function attack(v: Vocssel) {
    if (state.attackCooldown > 0) return;
    state.attackCooldown = WEAPONS[state.weapon].cooldown;
    if (state.weapon === 'sword') { doSwordAttack(v); return; }
    if (state.ammo <= 0) { state.weapon = 'sword'; state.ammo = -1; doSwordAttack(v); return; }
    state.ammo--;
    switch (state.weapon) {
      case 'gun': fireGun(v); break;
      case 'shotgun': fireShotgun(v); break;
      case 'spear': fireSpear(v); break;
    }
    if (state.ammo === 0) { state.weapon = 'sword'; state.ammo = -1; }
  }

  for (let i = 0; i < 3; i++) spawnEnemy();
  for (let i = 0; i < 5; i++) spawnCoin();

  return {
    resolution: { width: 128, height: 128 },

    update(dt: number, v: Vocssel) {
      state.time += dt;
      if (state.attackCooldown > 0) state.attackCooldown -= dt;
      if (state.iframes > 0) state.iframes -= dt;
      if (state.levelUpTimer > 0) state.levelUpTimer -= dt;

      if (v.keys.pressed('Escape')) { onExit(); return; }

      if (state.dead) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i]!;
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; p.life -= dt;
          if (p.life <= 0) state.particles.splice(i, 1);
        }
        if (state.shakeTimer > 0) state.shakeTimer -= dt;
        if (v.keys.pressed('Space')) {
          state.px = 60; state.py = 60; state.hp = 5; state.maxHp = 5;
          state.dead = false; state.score = 0; state.kills = 0; state.coinStreak = 0;
          state.level = 1; state.killsForNext = 5; state.time = 0;
          state.weapon = 'sword'; state.ammo = -1;
          state.enemies.length = 0; state.coins.length = 0;
          state.bullets.length = 0; state.pickups.length = 0; state.healthPacks.length = 0;
          for (let i = 0; i < 3; i++) spawnEnemy();
          for (let i = 0; i < 5; i++) spawnCoin();
        }
        return;
      }

      const speed = 50;
      let mdx = 0, mdy = 0;
      if (v.keys.down('ArrowLeft') || v.keys.down('KeyA')) mdx -= 1;
      if (v.keys.down('ArrowRight') || v.keys.down('KeyD')) mdx += 1;
      if (v.keys.down('ArrowUp') || v.keys.down('KeyW')) mdy -= 1;
      if (v.keys.down('ArrowDown') || v.keys.down('KeyS')) mdy += 1;
      state.px += mdx * speed * dt; state.py += mdy * speed * dt;
      if (mdx !== 0 || mdy !== 0) { state.fdx = mdx; state.fdy = mdy; }
      state.px = Math.max(0, Math.min(120, state.px));
      state.py = Math.max(10, Math.min(120, state.py));

      if (v.keys.pressed('Space') || v.mouse.pressed()) attack(v);
      if (state.shakeTimer > 0) state.shakeTimer -= dt;

      // Bullets
      for (let i = state.bullets.length - 1; i >= 0; i--) {
        const b = state.bullets[i]!;
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0 || b.x < -4 || b.x > 132 || b.y < -4 || b.y > 132) { state.bullets.splice(i, 1); continue; }
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j]!;
          if (Math.abs((e.x + 3) - b.x) < 6 && Math.abs((e.y + 2) - b.y) < 6) {
            e.hp -= b.damage; e.hitFlash = 0.1;
            const d = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
            e.x += (b.vx / d) * 4; e.y += (b.vy / d) * 4;
            spawnParticles(b.x, b.y, b.color, 3);
            if (e.hp <= 0) killEnemy(j, v);
            if (!b.pierce) { state.bullets.splice(i, 1); break; }
          }
        }
      }

      // Enemies
      const baseSpeed = Math.min(35, 16 + state.level * 0.6);
      for (const e of state.enemies) {
        if (e.hitFlash > 0) e.hitFlash -= dt;
        const dx = state.px + 4 - e.x, dy = state.py + 4 - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (e.type === 'warper') {
          e.warpTimer -= dt;
          if (e.warpFlash > 0) e.warpFlash -= dt;
          if (e.warpTimer <= 0) {
            const angle = rng.next() * Math.PI * 2;
            const wd = 20 + rng.next() * 25;
            e.x = state.px + 4 + Math.cos(angle) * wd;
            e.y = state.py + 4 + Math.sin(angle) * wd;
            e.x = Math.max(-4, Math.min(128, e.x));
            e.y = Math.max(10, Math.min(128, e.y));
            e.warpTimer = 1.5 + rng.next() * 2;
            e.warpFlash = 0.2;
            spawnParticles(e.x + 3, e.y + 2, P[9]!, 5);
            v.audio.play(1200, 0.04, 'sine', 0.06);
          }
          const ws = Math.min(42, baseSpeed * 1.3);
          e.vx = (dx / dist) * ws; e.vy = (dy / dist) * ws;
        } else if (e.type === 'brute') {
          const bs = baseSpeed * 0.65;
          e.vx = (dx / dist) * bs; e.vy = (dy / dist) * bs;
        } else {
          e.vx = (dx / dist) * baseSpeed; e.vy = (dy / dist) * baseSpeed;
        }
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (Math.abs((state.px + 4) - (e.x + 3)) < 4 && Math.abs((state.py + 4) - (e.y + 2)) < 4) hurtPlayer(v);
      }

      // Coins
      for (let i = state.coins.length - 1; i >= 0; i--) {
        const c = state.coins[i]!;
        if (Math.abs(c.x - state.px) < 8 && Math.abs(c.y - state.py) < 8) {
          state.coins.splice(i, 1); state.score += 5; state.kills += 0.5; state.coinStreak++;
          v.audio.sfx('coin'); spawnParticles(c.x + 2, c.y + 2, P[7]!, 8);
          if (state.coinStreak % 5 === 0 && state.hp < state.maxHp) { state.hp++; spawnParticles(c.x + 2, c.y + 2, P[5]!, 4); }
          checkLevelUp(v);
        }
      }

      // Weapon pickups
      for (let i = state.pickups.length - 1; i >= 0; i--) {
        const wp = state.pickups[i]!;
        if (Math.abs(wp.x - state.px) < 10 && Math.abs(wp.y - state.py) < 10) {
          state.pickups.splice(i, 1); state.weapon = wp.type; state.ammo = WEAPONS[wp.type].ammo + state.level * 3;
          v.audio.sfx('powerup');
        }
      }

      // Health packs
      for (let i = state.healthPacks.length - 1; i >= 0; i--) {
        const h = state.healthPacks[i]!;
        if (Math.abs(h.x - state.px) < 8 && Math.abs(h.y - state.py) < 8) {
          state.healthPacks.splice(i, 1); state.hp = Math.min(state.hp + 2, state.maxHp);
          v.audio.sfx('powerup'); spawnParticles(h.x + 2, h.y + 2, P[5]!, 6);
        }
      }

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i]!;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; p.life -= dt;
        if (p.life <= 0) state.particles.splice(i, 1);
      }

      // Spawning
      const maxEnemies = Math.min(10, 3 + Math.floor(state.level / 2) + Math.floor(state.time / 20));
      if (state.enemies.length < maxEnemies) spawnEnemy();
      if (state.coins.length < 3) spawnCoin();
      if (state.pickups.length < 2 && rng.chance(dt / 15)) spawnWeaponPickup();
      if (state.healthPacks.length < 1 && rng.chance(dt / (state.hp <= 2 ? 8 : 20))) {
        state.healthPacks.push({ x: rng.int(10, 110), y: rng.int(20, 110), bob: rng.next() * Math.PI * 2 });
      }

      for (const s of state.stars) { s.y += s.speed; if (s.y > 128) { s.y = 0; s.x = rng.int(0, 128); } }
    },

    draw(fb: Framebuffer, v: Vocssel) {
      const sx = state.shakeTimer > 0 ? rng.int(-1, 2) : 0;
      const sy = state.shakeTimer > 0 ? rng.int(-1, 2) : 0;
      fb.clear(P[0]!);

      for (const s of state.stars) fb.set((s.x + sx) | 0, (s.y + sy) | 0, s.bright >= 0.5 ? P[14]! : P[10]!);

      for (const wp of state.pickups) { const bobY = Math.sin(state.time * 3 + wp.bob) * 2; fb.blit(PICKUP_SPRITES[wp.type], (wp.x + sx) | 0, (wp.y + bobY + sy) | 0); }
      for (const h of state.healthPacks) { const bobY = Math.sin(state.time * 3 + h.bob) * 2; fb.blit(healthPack, (h.x + sx) | 0, (h.y + bobY + sy) | 0); }
      for (const c of state.coins) { const bobY = Math.sin(state.time * 4 + c.bob) * 2; fb.blit(coin, (c.x + sx) | 0, (c.y + bobY + sy) | 0); }

      for (const e of state.enemies) {
        const ex = (e.x + sx) | 0, ey = (e.y + sy) | 0;
        const squish = e.type === 'brute' ? 0 : Math.sin(state.time * 6) * 0.5;
        if (e.hitFlash > 0) { const s = ENEMY_SPRITES[e.type]; fb.fillRect(ex, (ey + squish) | 0, s.width, s.height, P[13]!); }
        else if (e.type === 'warper' && e.warpFlash > 0) { const s = ENEMY_SPRITES[e.type]; fb.fillRect(ex, (ey + squish) | 0, s.width, s.height, P[9]!); }
        else fb.blit(ENEMY_SPRITES[e.type], ex, (ey + squish) | 0);
        if (e.maxHp > 3 && e.hp > 0 && e.hp < e.maxHp) {
          const bw = ENEMY_SPRITES[e.type].width; const filled = Math.ceil((e.hp / e.maxHp) * bw);
          fb.fillRect(ex, ey - 2, bw, 1, P[1]!); fb.fillRect(ex, ey - 2, filled, 1, P[5]!);
        }
      }

      for (const b of state.bullets) {
        if (b.size <= 1) fb.set((b.x + sx) | 0, (b.y + sy) | 0, b.color);
        else fb.fillRect((b.x - b.size / 2 + sx) | 0, (b.y - b.size / 2 + sy) | 0, b.size, b.size, b.color);
      }

      if (!state.dead && (state.iframes <= 0 || Math.sin(state.time * 30) > 0)) {
        fb.blit(hero, (state.px + sx) | 0, (state.py + sy) | 0, state.fdx < 0);
        const flicker = Math.sin(state.time * 40) > 0;
        fb.set((state.px + 2 + sx) | 0, (state.py + 8 + sy) | 0, flicker ? P[7]! : P[5]!);
        fb.set((state.px + 5 + sx) | 0, (state.py + 8 + sy) | 0, flicker ? P[5]! : P[7]!);
        fb.set((state.px + 2 + sx) | 0, (state.py + 9 + sy) | 0, flicker ? P[5]! : P[6]!);
        fb.set((state.px + 5 + sx) | 0, (state.py + 9 + sy) | 0, flicker ? P[6]! : P[5]!);
      }

      if (state.weapon === 'sword' && state.attackCooldown > WEAPONS.sword.cooldown * 0.5) {
        fb.fillRect((state.px + 2 + state.fdx * 8 + sx) | 0, (state.py + 2 + state.fdy * 8 + sy) | 0, 4, 4, P[7]!);
      }

      for (const p of state.particles) fb.set((p.x + sx) | 0, (p.y + sy) | 0, p.life / p.maxLife > 0.5 ? p.color : P[14]!);

      // HUD
      fb.fillRect(0, 0, 128, 10, P[0]!);
      const heartsToShow = Math.min(state.maxHp, 8);
      for (let i = 0; i < heartsToShow; i++) {
        fb.fillRect(2 + i * 5, 2, 4, 4, i < state.hp ? P[5]! : P[1]!);
        if (i < state.hp) fb.set(3 + i * 5, 2, P[6]!);
      }
      if (state.maxHp > 8) fb.text(`+${state.maxHp - 8}`, 2 + 8 * 5, 2, P[5]!);
      fb.text(`L${state.level}`, 48, 2, P[9]!);
      fb.text(`${state.score}`, 66, 2, P[7]!);
      if (state.weapon !== 'sword') {
        fb.text(WEAPONS[state.weapon].name.slice(0, 3), 96, 2, WEAPONS[state.weapon].color);
        if (state.ammo > 0) fb.text(`${state.ammo}`, 116, 2, P[14]!);
      }
      const xpFill = Math.floor((state.kills / state.killsForNext) * 40);
      fb.fillRect(44, 8, 40, 1, P[1]!); fb.fillRect(44, 8, xpFill, 1, P[9]!);

      if (state.levelUpTimer > 1.5) { fb.text(`LEVEL ${state.level}!`, 34, 30, P[7]!); fb.text('+1 HP', 44, 40, P[5]!); }
      else if (state.levelUpTimer > 0.5) fb.text(`LEVEL ${state.level}!`, 34, 30, P[9]!);

      if (state.time < 5) { fb.text('WASD MOVE', 30, 50, P[14]!); fb.text('SPACE ATK', 30, 58, P[14]!); }

      if (state.dead) {
        fb.fillRect(16, 40, 96, 44, P[0]!); fb.strokeRect(16, 40, 96, 44, P[5]!);
        fb.text('GAME OVER', 30, 44, P[5]!); fb.text(`SCORE ${state.score}`, 30, 54, P[7]!);
        fb.text(`LEVEL ${state.level}`, 30, 64, P[9]!); fb.text('PRESS SPACE', 26, 74, P[14]!);
      }
    },
  };
}
