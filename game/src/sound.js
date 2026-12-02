// Lantern Reef — tiny WebAudio bleeps, synthesized, no audio files.
// Shoot is a short blip, a kill is a two-note chirp, a pearl is a chime,
// a wave clear is a little arpeggio. M mutes everything.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playShoot() {
  blip(880, 0.07, 'square', 0.05);
}

export function playKill() {
  blip(520, 0.09, 'triangle', 0.09);
  blip(780, 0.12, 'triangle', 0.09, 0.06);
}

export function playPearl() {
  blip(1180, 0.1, 'sine', 0.08);
  blip(1560, 0.14, 'sine', 0.06, 0.05);
}

export function playHurt() {
  blip(180, 0.25, 'sawtooth', 0.1);
  blip(120, 0.3, 'sawtooth', 0.08, 0.08);
}

export function playWaveClear() {
  [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.14, 'triangle', 0.08, i * 0.09));
}

export function playGameOver() {
  [392, 330, 262, 196].forEach((f, i) => blip(f, 0.22, 'triangle', 0.08, i * 0.14));
}
