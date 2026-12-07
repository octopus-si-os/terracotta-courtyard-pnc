// Unified mouse and keyboard input controller (walk, act, double-click fast-walk, right-click cancel, hotkeys 1-8).

import { getActiveHotspots } from './sceneAtlas.js';

export function hitTestHotspot(x, y, hotspots) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const r = hotspots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspots[i];
  }
  return null;
}

export function attachInputManager(canvas, state, pointer, handlers) {
  let lastClickTime = 0;
  let lastClickX = 0;
  let lastClickY = 0;
  let lastClickScene = null;

  function toStageCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 1280,
      y: ((ev.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    const pt = toStageCoords(ev);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.visible = true;
    pointer.hoveredHotspot = hitTestHotspot(pt.x, pt.y, getActiveHotspots(state.sceneId, state));
    handlers.onPointerUpdate();
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.visible = false;
    pointer.hoveredHotspot = null;
    handlers.onPointerUpdate();
  });

  canvas.addEventListener('pointerdown', (ev) => {
    handlers.unlockAudio();
    if (ev.button === 2) {
      ev.preventDefault();
      handlers.onCancelSelection();
      return;
    }
    if (ev.button !== 0) return;

    const pt = toStageCoords(ev);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.visible = true;

    const now = performance.now();
    const isDouble =
      lastClickScene === state.sceneId &&
      now - lastClickTime < 340 &&
      Math.hypot(pt.x - lastClickX, pt.y - lastClickY) < 28;
    lastClickTime = isDouble ? 0 : now;
    lastClickScene = state.sceneId;
    lastClickX = pt.x;
    lastClickY = pt.y;

    const hit = hitTestHotspot(pt.x, pt.y, getActiveHotspots(state.sceneId, state));
    pointer.hoveredHotspot = hit;
    if (hit) handlers.onClickHotspot(hit, isDouble);
    else handlers.onClickFloor(pt.x, pt.y, isDouble);
  });

  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    handlers.onCancelSelection();
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Tab') {
      ev.preventDefault();
      handlers.onTogglePins();
    } else if (ev.key === 'j' || ev.key === 'J') {
      handlers.onToggleNotebook();
    } else if (ev.key === 'm' || ev.key === 'M') {
      handlers.onToggleMute();
    } else if (ev.key === 'Escape') {
      handlers.onEscape();
    } else if (ev.key === ' ' || ev.key === 'Enter') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      ev.preventDefault();
      handlers.onAdvanceDialogue();
    } else if (ev.key >= '1' && ev.key <= '8') {
      const idx = Number(ev.key) - 1;
      if (state.inventory[idx]) handlers.onSelectItem(state.inventory[idx]);
    }
  });
}
