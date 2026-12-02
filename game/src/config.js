// Lantern Reef — shared constants: the reef, the fish, the ink creatures.
// A fast, fair arcade shooter in a neon reef: one rule in ten seconds, a hundred
// rounds to master. The fish is a lanternfish; its light is its weapon.

export const VIEW = { width: 1280, height: 720 };

// The reef floor the fish swims above; enemies that reach it damage the coral.
export const FLOOR_Y = 648;
export const TOP_Y = 84;

// The player: a lanternfish with a glowing lure.
export const PLAYER = {
  y: 600,
  speed: 460,
  radius: 20,
  fireInterval: 0.16,
  maxLives: 3,
};

// A light bubble: fast, small, straight up.
export const BULLET = { speed: 780, radius: 6 };

// Enemy kinds. Points are before the combo multiplier.
export const ENEMIES = {
  blob: {
    name: 'Ink Blob', color: '#b06cff', dark: '#7a3fd4', radius: 22,
    hp: 1, points: 100, speed: 55, wobble: 26, shoots: false,
  },
  jelly: {
    name: 'Jellyfish', color: '#ff7ad9', dark: '#c93a9e', radius: 24,
    hp: 2, points: 150, speed: 42, wobble: 46, shoots: true, shootInterval: 2.4,
  },
  urchin: {
    name: 'Urchin', color: '#ffb03a', dark: '#c97a12', radius: 18,
    hp: 1, points: 200, speed: 120, wobble: 0, shoots: false,
  },
  mother: {
    name: 'Ink Mother', color: '#ff5a5a', dark: '#b02e2e', radius: 58,
    hp: 12, points: 1000, speed: 26, wobble: 18, shoots: true, shootInterval: 1.6,
  },
};
export const ENEMY_ORDER = ['blob', 'jelly', 'urchin', 'mother'];

// An ink drop: slow, arcing, easy to see and dodge.
export const INK = { speed: 190, radius: 7 };

// A pearl: what defeated enemies drop. Catch one for +50 and a combo step.
export const PEARL = { points: 50, radius: 10, fallSpeed: 90 };

// Combo: each kill without taking a hit steps the multiplier up, to x5.
export const COMBO_MAX = 5;
export const COMBO_WINDOW = 6; // seconds without a kill before the combo cools off

// Wave shape: how many of each kind a wave queues, and how fast they come.
export function wavePlan(wave) {
  const blobs = 4 + wave * 2;
  const jellies = wave >= 2 ? 1 + wave : 0;
  const urchins = wave >= 3 ? wave : 0;
  const mothers = wave >= 4 ? Math.min(1 + Math.floor((wave - 4) / 3), 3) : 0;
  return {
    blobs, jellies, urchins, mothers,
    interval: Math.max(0.55, 1.15 - wave * 0.07),
    speedMul: 1 + (wave - 1) * 0.09,
  };
}

export const WAVE_CLEAR_BONUS = 250;
export const START_LIVES = 3;
