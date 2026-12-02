// Lantern Reef — everything drawn: the reef, the fish, the ink creatures,
// the HUD (score on top, lives in a corner, the wave number) and the screens.
// Drawing reads the world only; nothing here changes it.

import { ENEMIES, FLOOR_Y, PLAYER, TOP_Y, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#04122e');
  g.addColorStop(0.55, '#072a4d');
  g.addColorStop(1, '#0a3a56');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Light rays from the surface.
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#bfe8ff';
  for (let i = 0; i < 5; i += 1) {
    const x = 120 + i * 260 + Math.sin(world.time * 0.2 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 200, VIEW.height);
    ctx.lineTo(x + 40, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant bubbles rising.
  ctx.save();
  for (let i = 0; i < 26; i += 1) {
    const bx = ((i * 173) % VIEW.width) + Math.sin(world.time * 0.6 + i * 2.4) * 8;
    const by = VIEW.height - ((world.time * (18 + (i % 5) * 7) + i * 97) % (VIEW.height + 40)) + 20;
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = '#bfe8ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, 3 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // The reef floor: dark rock with glowing coral tufts.
  ctx.fillStyle = '#0d2b3d';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 14);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, FLOOR_Y + 14 + Math.sin(x * 0.02 + 1.7) * 7);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 9; i += 1) {
    const cx = 60 + i * 140 + ((i * 53) % 40);
    const h = 26 + ((i * 29) % 34);
    const colors = ['#ff7ad9', '#7ad9ff', '#ffe066', '#b06cff'];
    ctx.strokeStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, FLOOR_Y + 12);
    ctx.quadraticCurveTo(cx + 8, FLOOR_Y - h * 0.6, cx + 2, FLOOR_Y - h);
    ctx.moveTo(cx + 10, FLOOR_Y + 12);
    ctx.quadraticCurveTo(cx + 18, FLOOR_Y - h * 0.5, cx + 22, FLOOR_Y - h * 0.7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawFish(ctx, world) {
  const p = world.player;
  if (p.invuln > 0 && Math.floor(world.time * 14) % 2 === 0) return; // blink while invulnerable
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tilt);
  // Glow.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 64);
  glow.addColorStop(0, 'rgba(255, 224, 102, 0.5)');
  glow.addColorStop(1, 'rgba(255, 224, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-34, -13);
  ctx.lineTo(-34, 13);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly stripe.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(2, 5, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(10, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(11.5, -5.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // The lure: a stalk with a glowing bulb, the fish's light.
  ctx.strokeStyle = '#ff9d5c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, -12);
  ctx.quadraticCurveTo(14, -30, 26, -34);
  ctx.stroke();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(28, -35, 7 + Math.sin(world.time * 6) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, world, e) {
  const def = ENEMIES[e.kind];
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.flash > 0) ctx.globalAlpha = 0.6;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, e.radius * 2.2);
  glow.addColorStop(0, def.color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = e.flash > 0 ? 0.6 : 0.28;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, e.radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (e.kind === 'blob') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(-7, -5, 6, 0, Math.PI * 2);
    ctx.arc(8, 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-7, -8, 3, 0, Math.PI * 2);
    ctx.arc(8, 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(-6, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(7, 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'jelly') {
    // Bell.
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(0, -2, e.radius, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Tentacles.
    ctx.strokeStyle = def.dark;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      const sway = Math.sin(world.time * 3 + e.phase + i) * 6;
      ctx.beginPath();
      ctx.moveTo(i * 8, e.radius * 0.5);
      ctx.quadraticCurveTo(i * 8 + sway, e.radius * 0.9, i * 8 + sway * 1.4, e.radius * 1.25);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -8, 3, 0, Math.PI * 2);
    ctx.arc(8, -8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'urchin') {
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + world.time * 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * e.radius * 0.7, Math.sin(a) * e.radius * 0.7);
      ctx.lineTo(Math.cos(a) * (e.radius + 9), Math.sin(a) * (e.radius + 9));
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(-5, -3, 3, 0, Math.PI * 2);
    ctx.arc(6, 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ink Mother: a big wobbling blob with a crown of eyes.
    const wob = Math.sin(world.time * 2 + e.phase) * 3;
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(0, wob, e.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(-18, -10 + wob, 12, 0, Math.PI * 2);
    ctx.arc(20, 8 + wob, 10, 0, Math.PI * 2);
    ctx.fill();
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(i * 20, -14 + wob, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a2e';
      ctx.beginPath();
      ctx.arc(i * 20, -14 + wob, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Health bar above the mother.
    const frac = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(-34, -e.radius - 16, 68, 8);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillRect(-33, -e.radius - 15, 66 * frac, 6);
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  // Score, big, at the top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 44);
  ctx.fillStyle = '#9fd8f2';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW.width / 2, 64);

  // Lives, top left: three little lanterns.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fd8f2';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 24, 30);
  for (let i = 0; i < 3; i += 1) {
    const x = 30 + i * 34;
    const lit = i < world.lives;
    ctx.fillStyle = lit ? '#ffe066' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(x, 48, 10, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(x, 48, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Wave number, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.width - 24, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillText(String(world.wave), VIEW.width - 24, 58);

  // Pearls caught, under the lives.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8fff1';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`◐ ${world.pearls} ${world.pearls === 1 ? 'pearl' : 'pearls'}`, 24, 92);

  // Combo meter, under the score, only while it burns.
  if (world.combo >= 2) {
    const mult = (1 + Math.min(world.combo, 4) * 0.5).toFixed(1);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe066';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(`COMBO x${mult} — ${world.combo} in a row`, VIEW.width / 2, 92);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(2, 10, 26, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe066';
  ctx.font = '700 64px system-ui, sans-serif';
  ctx.fillText('LANTERN REEF', VIEW.width / 2, 220);
  ctx.fillStyle = '#bfe8ff';
  ctx.font = '400 24px system-ui, sans-serif';
  ctx.fillText('A little fish. A lot of ink. One bright light.', VIEW.width / 2, 266);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('← → or mouse to swim  ·  SPACE or click to shoot light', VIEW.width / 2, 340);
  ctx.fillText('Catch pearls · Mind the ink · Don’t let them reach the coral', VIEW.width / 2, 374);
  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffe066';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText('Press ENTER or click to dive in', VIEW.width / 2, 452);
  }
  ctx.fillStyle = '#9fd8f2';
  ctx.font = '400 16px system-ui, sans-serif';
  ctx.fillText('3 lives · waves get faster · R restarts · M mutes', VIEW.width / 2, 520);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(2, 8, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a8a';
  ctx.font = '700 56px system-ui, sans-serif';
  ctx.fillText('THE REEF GOES DARK', VIEW.width / 2, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 282);
  ctx.fillStyle = '#ffe066';
  ctx.font = '700 72px system-ui, sans-serif';
  ctx.fillText(String(world.score), VIEW.width / 2, 360);
  ctx.fillStyle = '#bfe8ff';
  ctx.font = '400 22px system-ui, sans-serif';
  ctx.fillText(
    `Wave ${world.wave}  ·  ${world.kills} creatures lit up  ·  ${world.pearls} pearls  ·  best combo x${(1 + Math.min(world.bestCombo, 4) * 0.5).toFixed(1)}`,
    VIEW.width / 2, 414,
  );
  const blink = Math.floor(world.time * 1.6) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffe066';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText('Press R to dive again', VIEW.width / 2, 480);
  }
}

/** Draw one frame of the world onto ctx. */
export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);

  // Pearls.
  for (const d of world.drops) {
    ctx.fillStyle = '#b8fff1';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(d.x - 3, d.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Light bubbles.
  for (const b of world.bullets) {
    const g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, 12);
    g.addColorStop(0, 'rgba(255, 243, 176, 0.95)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ink drops.
  for (const ink of world.inks) {
    ctx.fillStyle = '#2b1a4d';
    ctx.beginPath();
    ctx.arc(ink.x, ink.y, ink.radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b06cff';
    ctx.beginPath();
    ctx.arc(ink.x, ink.y, ink.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const e of world.enemies) drawEnemy(ctx, world, e);

  // Particles.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (world.state !== 'title') drawFish(ctx, world);

  // Floating score texts.
  ctx.textAlign = 'center';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  if (world.state === 'playing' || world.state === 'over') drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
  ctx.restore();
}
