// Keyboard and pointer event listener with input buffering and action queues.

export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;

const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let jumpHeld = false;
  let duckHeld = false;
  let actionFlags = 0;
  let clickPos = null;

  function onKeyDown(e) {
    if (JUMP_KEYS.has(e.code)) {
      jumpHeld = true;
      if (!e.repeat) actionFlags |= ACTION_JUMP;
    }
    if (DUCK_KEYS.has(e.code)) {
      duckHeld = true;
      if (!e.repeat) actionFlags |= ACTION_DUCK;
    }
    if (CONFIRM_KEYS.has(e.code)) {
      if (!e.repeat) actionFlags |= ACTION_CONFIRM;
    }
    if (PAUSE_KEYS.has(e.code)) {
      if (!e.repeat) actionFlags |= ACTION_PAUSE;
    }

    if (e.code.startsWith('Arrow') || e.code === 'Space') {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    if (JUMP_KEYS.has(e.code)) jumpHeld = false;
    if (DUCK_KEYS.has(e.code)) duckHeld = false;
  }

  function onBlur() {
    jumpHeld = false;
    duckHeld = false;
  }

  function onPointerDown(e) {
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    clickPos = { x: relX, y: relY };
    actionFlags |= ACTION_CONFIRM;

    if (relY < 0.6) {
      jumpHeld = true;
      actionFlags |= ACTION_JUMP;
    } else {
      duckHeld = true;
      actionFlags |= ACTION_DUCK;
    }
  }

  function onPointerUp() {
    jumpHeld = false;
    duckHeld = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    isJumpHeld() {
      return jumpHeld;
    },
    isDuckHeld() {
      return duckHeld;
    },
    takeActions() {
      const taken = actionFlags;
      actionFlags = 0;
      return taken;
    },
    takeClick() {
      const c = clickPos;
      clickPos = null;
      return c;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}
