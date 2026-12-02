// Lantern Reef — the main loop: title, playing, game over, and screenshots.
// A shot query (?shot=cover|play|surge|end&seed=1) stages a deterministic scene
// and raises window.__shotReady when the frame is drawn.

import { VIEW } from './config.js';
import { bindInput, endFrame } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, toggleMute } from './sound.js';
import { freshWorld, startGame, update } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
const world = freshWorld(seed);
window.__world = world; // test hook: the playtest reads score/state through it

function restart() {
  if (world.state === 'over' || world.state === 'title') startGame(world);
}

function start() {
  if (world.state === 'title') startGame(world);
}

const input = bindInput(
  canvas,
  () => restart(),
  () => toggleMute(),
  () => start(),
);
void isMuted;

let last = performance.now();
let readyRaised = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (world.state === 'playing') update(world, dt, input);
    else world.time += dt;
    endFrame(input);
  }
  render(ctx, world);
  if (shot && !readyRaised) {
    readyRaised = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

if (shot) {
  // Stage the scene before the first frame: start a run, then play it forward.
  startGame(world);
  stageShot(shot, world);
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}
