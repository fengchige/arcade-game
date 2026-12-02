// Lantern Reef — keyboard and mouse input, read once per frame.
// Arrows or A/D move, Space (or click, or hold) fires, R restarts, M mutes.

export function freshInput() {
  return {
    left: false,
    right: false,
    fire: false,
    mouseX: null,
    mouseDown: false,
    pressed: new Set(),
  };
}

/** Wire the listeners onto the canvas; returns the shared input state. */
export function bindInput(canvas, onRestart, onToggleMute, onStart) {
  const input = freshInput();
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'fire', KeyZ: 'fire',
  };

  function down(e) {
    const name = keyMap[e.code];
    if (name) {
      input[name] = true;
      if (name === 'fire') input.pressed.add('fire');
      e.preventDefault();
    }
    if (e.code === 'KeyR') onRestart();
    if (e.code === 'KeyM') onToggleMute();
    if (e.code === 'Enter') onStart();
  }
  function up(e) {
    const name = keyMap[e.code];
    if (name) input[name] = false;
  }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseDown = true;
    input.pressed.add('fire');
    onStart();
    e.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    input.mouseDown = false;
  });
  return input;
}

/** Clear one-frame presses after the frame is consumed. */
export function endFrame(input) {
  input.pressed.clear();
}
