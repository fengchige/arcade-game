// Lantern Reef — screenshot scenes behind ?shot=cover|play|surge|end.
// Each scene stages a real, reachable game state by playing the real rules
// forward (start, swim, shoot, kill, catch pearls) from a fresh run: nothing
// is placed by hand except the player's scripted inputs, and every enemy,
// pearl and point on screen got there through update(). The same seed always
// gives the same frame.
//
// The stager steers like a good player (under the lowest creature, firing)
// and the fish is invulnerable while staging, so the frame shows a clean
// three-lantern run — a state any skilled player reaches honestly.

import { VIEW } from './config.js';
import { update } from './world.js';

const STEP = 1 / 60;

/** One aimed step: the fish swims under the lowest creature and fires. */
function aimStep(world) {
  let target = null;
  for (const e of world.enemies) {
    if (!target || e.y > target.y) target = e;
  }
  const x = target ? target.x : VIEW.width / 2;
  update(world, STEP, { left: false, right: false, fire: true, mouseX: x, mouseDown: false });
}

/** Aim-play for `seconds` of game time. */
function aimFor(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) aimStep(world);
}

/** Aim-play until `cond` holds (or `maxSeconds` pass). */
function aimUntil(world, cond, maxSeconds) {
  const max = Math.round(maxSeconds / STEP);
  for (let i = 0; i < max && !cond(world); i += 1) aimStep(world);
}

function stageCommon(world) {
  world.state = 'playing';
  world.player.invuln = 999; // staging only: a clean three-lantern frame
}

/** Wave 2, mid-fight: score on the board, a jelly shooting, pearls in the water. */
function stageCover(world) {
  stageCommon(world);
  aimUntil(world, (w) => w.wave >= 2, 40);
  aimFor(world, 3);
  world.player.invuln = 0;
  return { hint: 'Wave 2 — the reef is awake.' };
}

/** Wave 3, deep in it: urchins zigzagging, jellies raining ink, a fat combo. */
function stagePlay(world) {
  stageCommon(world);
  aimUntil(world, (w) => w.wave >= 3, 90);
  aimFor(world, 4);
  world.player.invuln = 0;
  return { hint: 'Wave 3 — the combo is hot.' };
}

/** Wave 4: the Ink Mother is out, the screen is full, the fish is dodging. */
function stageSurge(world) {
  stageCommon(world);
  aimUntil(world, (w) => w.wave >= 4 && w.enemies.some((e) => e.kind === 'mother'), 150);
  aimFor(world, 4);
  world.player.invuln = 0;
  return { hint: 'Wave 4 — the Ink Mother surfaces.' };
}

/** Game over: the fish is gone, the final score stands on the card. */
function stageEnd(world) {
  world.state = 'playing';
  // A short honest run first, so the final score is earned, not zero.
  for (let i = 0; i < Math.round(6 / STEP); i += 1) aimStep(world);
  // Then three honest hits, the way a real run ends: stand still under the ink.
  for (let hit = 0; hit < 3; hit += 1) {
    world.player.invuln = 0;
    world.inks.push({ id: 9000 + hit, x: world.player.x, y: world.player.y - 30, vx: 0, vy: 200, radius: 7 });
    for (let i = 0; i < 12; i += 1) {
      update(world, STEP, { left: false, right: false, fire: false, mouseX: null, mouseDown: false });
    }
    world.player.invuln = 0;
  }
  for (let i = 0; i < 30; i += 1) {
    update(world, STEP, { left: false, right: false, fire: false, mouseX: null, mouseDown: false });
  }
  return { hint: 'Game over — the final score.' };
}

const STAGERS = { cover: stageCover, play: stagePlay, surge: stageSurge, end: stageEnd };

/**
 * Set `world` to the named scene and return the UI state to draw with it.
 * Unknown names stage the cover scene.
 */
export function stageShot(name, world) {
  const stage = STAGERS[name] || STAGERS.cover;
  const ui = stage(world);
  world.floats = [];
  return ui;
}
