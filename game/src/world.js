// Lantern Reef — the world: the fish, the ink creatures, the pearls, the waves.
// Everything the game does runs through here: spawn, move, collide, score.
// A frame is update(world, dt, input); the renderer only draws what is here.

import {
  BULLET, COMBO_MAX, COMBO_WINDOW, ENEMIES, FLOOR_Y, INK, PEARL, PLAYER,
  START_LIVES, TOP_Y, VIEW, WAVE_CLEAR_BONUS, wavePlan,
} from './config.js';
import { makeRng, range } from './random.js';
import {
  playGameOver, playHurt, playKill, playPearl, playShoot, playWaveClear,
} from './sound.js';

let nextId = 1;

export function freshWorld(seed = 1) {
  return {
    rng: makeRng(seed),
    seed,
    state: 'title', // title | playing | over
    time: 0,
    score: 0,
    lives: START_LIVES,
    wave: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    pearls: 0,
    kills: 0,
    shots: 0,
    player: {
      x: VIEW.width / 2, y: PLAYER.y, vx: 0,
      cooldown: 0, invuln: 0, alive: true, tilt: 0,
    },
    bullets: [],
    enemies: [],
    inks: [],
    drops: [],
    particles: [],
    floats: [],
    spawnQueue: [],
    spawnTimer: 0,
    waveActive: false,
    waveClearTimer: 0,
    shake: 0,
    overAt: 0,
    best: 0,
  };
}

/** Start a fresh run from the title screen. */
export function startGame(world) {
  const seed = world.seed;
  const fresh = freshWorld(seed);
  Object.assign(world, fresh, { state: 'playing' });
  beginWave(world, 1);
}

/** Queue one wave's creatures, shuffled, with the wave's pacing. */
export function beginWave(world, n) {
  const plan = wavePlan(n);
  world.wave = n;
  world.waveActive = true;
  const kinds = [];
  for (let i = 0; i < plan.blobs; i += 1) kinds.push('blob');
  for (let i = 0; i < plan.jellies; i += 1) kinds.push('jelly');
  for (let i = 0; i < plan.urchins; i += 1) kinds.push('urchin');
  for (let i = 0; i < plan.mothers; i += 1) kinds.push('mother');
  // Shuffle the queue so the wave never comes in a fixed order.
  for (let i = kinds.length - 1; i > 0; i -= 1) {
    const j = Math.floor(world.rng() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  world.spawnQueue = kinds;
  world.spawnTimer = 0.6;
  world.plan = plan;
}

function spawnEnemy(world, kind) {
  const def = ENEMIES[kind];
  const plan = world.plan || wavePlan(world.wave);
  const margin = def.radius + 30;
  const enemy = {
    id: nextId += 1,
    kind,
    x: range(world.rng, margin, VIEW.width - margin),
    y: TOP_Y + 10 + range(world.rng, 0, 60),
    vx: kind === 'urchin' ? (world.rng() < 0.5 ? -1 : 1) * def.speed : 0,
    vy: def.speed * plan.speedMul,
    radius: def.radius,
    hp: def.hp,
    maxHp: def.hp,
    phase: world.rng() * Math.PI * 2,
    shootTimer: range(world.rng, 1.2, 2.4),
    flash: 0,
  };
  world.enemies.push(enemy);
}

/** The fish fires one light bubble straight up. */
function fire(world) {
  const p = world.player;
  if (p.cooldown > 0) return;
  p.cooldown = PLAYER.fireInterval;
  world.shots += 1;
  world.bullets.push({
    id: nextId += 1,
    x: p.x, y: p.y - PLAYER.radius - 4,
    vy: -BULLET.speed, radius: BULLET.radius,
  });
  playShoot();
}

function hurtPlayer(world, cause) {
  const p = world.player;
  if (p.invuln > 0 || world.state !== 'playing') return;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  p.invuln = 2.2;
  world.shake = 10;
  burst(world, p.x, p.y, '#ff5a5a', 18);
  addFloat(world, p.x, p.y - 40, cause, '#ff8a8a');
  playHurt();
  if (world.lives <= 0) {
    world.state = 'over';
    world.overAt = world.time;
    world.best = Math.max(world.best, world.score);
    playGameOver();
  }
}

function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    const a = world.rng() * Math.PI * 2;
    const sp = range(world.rng, 40, 220);
    world.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: range(world.rng, 0.3, 0.8), maxLife: 0.8, color, radius: range(world.rng, 2, 5),
    });
  }
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

function killEnemy(world, enemy, byBullet) {
  const def = ENEMIES[enemy.kind];
  const mult = 1 + Math.min(world.combo, COMBO_MAX - 1) * 0.5;
  const gained = Math.round(def.points * mult);
  world.score += gained;
  world.kills += 1;
  world.combo += 1;
  world.comboTimer = COMBO_WINDOW;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  addFloat(world, enemy.x, enemy.y - enemy.radius, `+${gained}`, '#ffe066');
  burst(world, enemy.x, enemy.y, def.color, enemy.kind === 'mother' ? 40 : 14);
  // Pearls: a blob or jelly drops one; a mother drops three.
  const drops = enemy.kind === 'mother' ? 3 : enemy.kind === 'urchin' ? 0 : 1;
  for (let i = 0; i < drops; i += 1) {
    world.drops.push({
      id: nextId += 1,
      x: enemy.x + range(world.rng, -24, 24), y: enemy.y,
      vy: PEARL.fallSpeed, radius: PEARL.radius, phase: world.rng() * Math.PI * 2,
    });
  }
  if (byBullet) playKill();
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/** One fixed step of the game. Input is {left, right, fire, mouseX, mouseDown}. */
export function update(world, dt, input) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 26);
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floats) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  world.floats = world.floats.filter((f) => f.life > 0);

  if (world.state !== 'playing') return;

  const p = world.player;
  if (p.invuln > 0) p.invuln -= dt;
  if (p.cooldown > 0) p.cooldown -= dt;
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Move: keys steer, the mouse leads (the fish follows the pointer).
  let dir = 0;
  if (input.left) dir -= 1;
  if (input.right) dir += 1;
  if (input.mouseX !== null && input.mouseX !== undefined) {
    const dx = input.mouseX - p.x;
    if (Math.abs(dx) > 4) dir = Math.sign(dx) * Math.min(1, Math.abs(dx) / 60);
  }
  p.x += dir * PLAYER.speed * dt;
  p.x = Math.max(PLAYER.radius + 8, Math.min(VIEW.width - PLAYER.radius - 8, p.x));
  p.tilt = dir * 0.22;
  if (input.fire || input.mouseDown) fire(world);

  // Spawn the wave's queue on its timer.
  if (world.spawnQueue.length > 0) {
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnEnemy(world, world.spawnQueue.shift());
      world.spawnTimer = world.plan.interval;
    }
  }

  // Bullets fly up and out.
  for (const b of world.bullets) b.y += b.vy * dt;
  world.bullets = world.bullets.filter((b) => b.y > -20);

  // Enemies drift down; jellies and mothers shoot; urchins zigzag.
  for (const e of world.enemies) {
    const def = ENEMIES[e.kind];
    e.phase += dt * 2;
    e.y += e.vy * dt;
    if (e.kind === 'urchin') {
      e.x += e.vx * dt;
      if (e.x < e.radius + 10 || e.x > VIEW.width - e.radius - 10) e.vx *= -1;
    } else {
      e.x += Math.sin(e.phase) * def.wobble * dt;
    }
    if (e.flash > 0) e.flash -= dt;
    if (def.shoots) {
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && e.y < FLOOR_Y - 120) {
        e.shootTimer = def.shootInterval * range(world.rng, 0.85, 1.2);
        const n = e.kind === 'mother' ? 3 : 1;
        for (let i = 0; i < n; i += 1) {
          const spread = e.kind === 'mother' ? (i - 1) * 0.55 : 0;
          const dx = p.x - e.x;
          const ang = Math.atan2(220, dx) + spread;
          world.inks.push({
            id: nextId += 1,
            x: e.x, y: e.y + e.radius,
            vx: Math.sin(ang) * INK.speed * 0.45, vy: Math.cos(ang) * INK.speed,
            radius: INK.radius,
          });
        }
      }
    }
    // An enemy that reaches the reef floor damages the coral: a life lost.
    if (e.y + e.radius >= FLOOR_Y) {
      world.enemies = world.enemies.filter((o) => o !== e);
      burst(world, e.x, FLOOR_Y, def.color, 10);
      hurtPlayer(world, 'The coral is breached!');
    }
  }

  // Ink drops drift down and out.
  for (const ink of world.inks) {
    ink.x += ink.vx * dt;
    ink.y += ink.vy * dt;
  }
  world.inks = world.inks.filter((i) => i.y < VIEW.height + 20);

  // Pearls fall gently; the fish catches them by touch.
  for (const d of world.drops) {
    d.phase += dt * 3;
    d.y += d.vy * dt;
    d.x += Math.sin(d.phase) * 12 * dt;
  }
  world.drops = world.drops.filter((d) => {
    if (d.y > FLOOR_Y - 6) return false;
    if (distance(d.x, d.y, p.x, p.y) < d.radius + PLAYER.radius) {
      world.score += PEARL.points;
      world.pearls += 1;
      addFloat(world, d.x, d.y - 16, `+${PEARL.points}`, '#b8fff1');
      playPearl();
      return false;
    }
    return true;
  });

  // Bullets meet enemies.
  for (const b of [...world.bullets]) {
    let hit = null;
    for (const e of world.enemies) {
      if (distance(b.x, b.y, e.x, e.y) < b.radius + e.radius) {
        hit = e;
        break;
      }
    }
    if (hit) {
      world.bullets = world.bullets.filter((o) => o !== b);
      hit.hp -= 1;
      hit.flash = 0.12;
      if (hit.hp <= 0) {
        world.enemies = world.enemies.filter((o) => o !== hit);
        killEnemy(world, hit, true);
      }
    }
  }

  // Ink meets the fish.
  for (const ink of [...world.inks]) {
    if (distance(ink.x, ink.y, p.x, p.y) < ink.radius + PLAYER.radius - 4) {
      world.inks = world.inks.filter((o) => o !== ink);
      hurtPlayer(world, 'Ink hit!');
    }
  }

  // A creature that touches the fish costs a life too.
  for (const e of [...world.enemies]) {
    if (distance(e.x, e.y, p.x, p.y) < e.radius + PLAYER.radius - 4) {
      world.enemies = world.enemies.filter((o) => o !== e);
      burst(world, e.x, e.y, ENEMIES[e.kind].color, 16);
      hurtPlayer(world, 'Bumped!');
    }
  }

  // Wave cleared: bonus, then the next wave, harder.
  if (world.waveActive && world.spawnQueue.length === 0 && world.enemies.length === 0) {
    world.waveActive = false;
    world.score += WAVE_CLEAR_BONUS;
    addFloat(world, VIEW.width / 2, 200, `WAVE CLEAR +${WAVE_CLEAR_BONUS}`, '#ffe066');
    playWaveClear();
    world.waveClearTimer = 1.4;
  }
  if (!world.waveActive && world.waveClearTimer > 0) {
    world.waveClearTimer -= dt;
    if (world.waveClearTimer <= 0 && world.state === 'playing') beginWave(world, world.wave + 1);
  }
}

/** A one-line summary for the title screen and the game-over card. */
export function summary(world) {
  return {
    score: world.score,
    wave: world.wave,
    kills: world.kills,
    pearls: world.pearls,
    bestCombo: world.bestCombo,
    best: world.best,
  };
}
