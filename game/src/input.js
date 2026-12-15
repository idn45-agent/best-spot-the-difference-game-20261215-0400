// Mouse and keyboard input for Twin Tides. Clicks land on either twin
// picture or on the HUD buttons; arrow keys drive an aiming reticle so
// the whole hunt is playable without a mouse.
import { getButtons } from './hud.js';
import { PANEL_LAYOUT, registerPanelClick } from './state.js';

function toLogicalCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function panelAtPoint(x, y) {
  const { size, leftX, rightX, y: panelY } = PANEL_LAYOUT;
  if (y < panelY || y > panelY + size) return null;
  if (x >= leftX && x <= leftX + size) return { panel: 'left', panelX: x - leftX, panelY: y - panelY };
  if (x >= rightX && x <= rightX + size) return { panel: 'right', panelX: x - rightX, panelY: y - panelY };
  return null;
}

export function attachInput(canvas, state, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogicalCoords(canvas, event);
    const hit = panelAtPoint(point.x, point.y);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    state.mouse.inside = Boolean(hit);
    state.mouse.panel = hit ? hit.panel : null;
    if (hit) {
      state.mouse.panelX = hit.panelX;
      state.mouse.panelY = hit.panelY;
    }
  });
  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
    state.mouse.panel = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    actions.onGesture();
    const point = toLogicalCoords(canvas, event);
    const button = getButtons(state).find((candidate) =>
      point.x >= candidate.x && point.x <= candidate.x + candidate.w
      && point.y >= candidate.y && point.y <= candidate.y + candidate.h);
    if (button && !button.disabled) {
      actions.onButton(button.id);
      return;
    }
    const hit = panelAtPoint(point.x, point.y);
    if (hit) {
      state.keyboardCursor.visible = false;
      actions.onPanelResult(registerPanelClick(state, hit.panel, hit.panelX, hit.panelY), hit.panel);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const cursor = state.keyboardCursor;
    const step = event.shiftKey ? 42 : 18;
    if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      event.preventDefault();
      actions.onGesture();
      cursor.visible = true;
      if (key === 'arrowleft') cursor.x -= step;
      if (key === 'arrowright') cursor.x += step;
      if (key === 'arrowup') cursor.y -= step;
      if (key === 'arrowdown') cursor.y += step;
      if (cursor.x < 0 && cursor.panel === 'right') { cursor.panel = 'left'; cursor.x += PANEL_LAYOUT.size; }
      if (cursor.x > PANEL_LAYOUT.size && cursor.panel === 'left') { cursor.panel = 'right'; cursor.x -= PANEL_LAYOUT.size; }
      cursor.x = Math.max(6, Math.min(PANEL_LAYOUT.size - 6, cursor.x));
      cursor.y = Math.max(6, Math.min(PANEL_LAYOUT.size - 6, cursor.y));
      return;
    }
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      actions.onGesture();
      if (state.phase === 'won') { actions.onButton('next'); return; }
      if (state.phase === 'lost') { actions.onButton('retry'); return; }
      cursor.visible = true;
      actions.onPanelResult(registerPanelClick(state, cursor.panel, cursor.x, cursor.y), cursor.panel);
      return;
    }
    if (key === 'h') actions.onButton('hint');
    else if (key === 'm') actions.onButton('magnifier');
    else if (key === 'r') actions.onButton(state.phase === 'lost' ? 'retry' : 'restart');
    else if (key === 'n' && state.phase === 'won') actions.onButton('next');
    else if (key === '1') actions.onButton('scene-0');
    else if (key === '2') actions.onButton('scene-1');
    else if (key === '3') actions.onButton('scene-2');
  });
}
