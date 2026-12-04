// Input: keyboard thrust/steer/scan/pause and mouse nav markers.
// One object, read fresh every frame by the game loop.

export function createInput() {
  return {
    up: false,
    left: false,
    right: false,
    down: false,
    scanPressed: false,
    pausePressed: false,
    enterPressed: false,
    navMarker: null, // { x, y } in sector coordinates, or null
  };
}

export function bindInput(input, canvas, toSector) {
  const keys = {};
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys[event.code] = true;
    if (event.code === 'KeyE') input.scanPressed = true;
    if (event.code === 'KeyP') input.pausePressed = true;
    if (event.code === 'Enter') input.enterPressed = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys[event.code] = false;
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.navMarker = toSector(px, py);
  });
  return keys;
}

export function readKeys(input, keys) {
  input.up = Boolean(keys.KeyW || keys.ArrowUp);
  input.down = Boolean(keys.KeyS || keys.ArrowDown);
  input.left = Boolean(keys.KeyA || keys.ArrowLeft);
  input.right = Boolean(keys.KeyD || keys.ArrowRight);
}

export function consumePresses(input) {
  const pressed = {
    scan: input.scanPressed,
    pause: input.pausePressed,
    enter: input.enterPressed,
  };
  input.scanPressed = false;
  input.pausePressed = false;
  input.enterPressed = false;
  return pressed;
}
