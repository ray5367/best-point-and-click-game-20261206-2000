// Keyboard and pointer input. Held keys are read every frame; one-shot
// presses (start, pause, advance dialogue, mute, restart) are queued as bit
// flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Pointer positions arrive in logical 1280x720
// coordinates: the caller converts client pixels with the view scale.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_ADVANCE = 4;
export const ACTION_MUTE = 8;
export const ACTION_RESTART = 16;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const RESTART = new Set(['KeyR']);
const HELP = new Set(['KeyH']);

export function createInput(canvas, toLogical) {
  let actions = 0;
  let helpHeld = false;
  const mouse = { x: 640, y: 360, down: false, clicked: null, rightClicked: false };
  const keys = new Set();

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM | ACTION_ADVANCE;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (HELP.has(event.code)) {
      helpHeld = true;
    } else {
      return;
    }
    keys.add(event.code);
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    if (HELP.has(event.code)) helpHeld = false;
  });
  window.addEventListener('blur', () => {
    keys.clear();
    helpHeld = false;
  });

  function updateMouse(event) {
    const rect = canvas.getBoundingClientRect();
    const p = toLogical(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
    mouse.x = p.x;
    mouse.y = p.y;
  }

  canvas.addEventListener('pointermove', updateMouse);
  canvas.addEventListener('pointerdown', (event) => {
    updateMouse(event);
    mouse.down = true;
    if (event.button === 2) mouse.rightClicked = true;
    else mouse.clicked = { x: mouse.x, y: mouse.y, button: event.button };
  });
  window.addEventListener('pointerup', () => {
    mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    mouse,
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last pointer click since the last call, or null. */
    takeClick() {
      const c = mouse.clicked;
      mouse.clicked = null;
      return c;
    },
    /** The last right-click since the last call. */
    takeRightClick() {
      const r = mouse.rightClicked;
      mouse.rightClicked = false;
      return r;
    },
    helpHeld() {
      return helpHeld;
    },
  };
}
