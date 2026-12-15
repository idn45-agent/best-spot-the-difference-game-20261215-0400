// Twin Tides — Spot the Seven. Entry point: renders the twin paintings
// to offscreen canvases each frame (identical animation time, one with
// the differences switched on), draws the HUD over them, and wires input.
// Screenshot poses: ?shot=1..4 freeze real mid-game moments of this code.
import { drawGame } from './hud.js';
import { attachInput } from './input.js';
import { SCENES } from './scenes.js';
import {
  advanceClock, createGameState, currentScene, setMessage, startScene, useHint,
} from './state.js';
import {
  ensureAudio, playClickSound, playFindSound, playHintSound, playLoseSound,
  playMissSound, playWinSound,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = createGameState();

const panelCanvases = {
  left: document.createElement('canvas'),
  right: document.createElement('canvas'),
};
for (const panelCanvas of Object.values(panelCanvases)) {
  panelCanvas.width = 600;
  panelCanvas.height = 600;
}

function renderTwinPaintings() {
  const scene = currentScene(state);
  const alteredIds = new Set(scene.differences.map((diff) => diff.id));
  scene.paint(panelCanvases.left.getContext('2d'), new Set(), state.clock);
  scene.paint(panelCanvases.right.getContext('2d'), alteredIds, state.clock);
}

function announceStatus() {
  const scene = currentScene(state);
  const remaining = scene.differences.length - state.foundIds.size;
  statusLine.textContent = `${scene.name}: ${remaining} differences left. ${state.message}`;
}

function handlePanelResult(result) {
  if (result.kind === 'found') {
    if (state.phase === 'won') playWinSound(state);
    else playFindSound(state);
  } else if (result.kind === 'miss') {
    if (state.phase === 'lost') playLoseSound(state);
    else playMissSound(state);
  } else if (result.kind === 'already') {
    playClickSound(state);
  }
  announceStatus();
}

function handleButton(buttonId) {
  ensureAudio();
  if (buttonId === 'hint') {
    if (useHint(state)) playHintSound(state);
  } else if (buttonId === 'magnifier') {
    state.magnifierOn = !state.magnifierOn;
    setMessage(state, state.magnifierOn
      ? 'Magnifier raised — hover a painting to study it up close.'
      : 'Magnifier lowered.');
    playClickSound(state);
  } else if (buttonId === 'sound') {
    state.muted = !state.muted;
    setMessage(state, state.muted ? 'Sound off.' : 'Sound on.');
    if (!state.muted) playClickSound(state);
  } else if (buttonId === 'restart' || buttonId === 'retry') {
    state.score = state.scoreAtSceneStart;
    startScene(state, state.sceneIndex);
    playClickSound(state);
  } else if (buttonId === 'next') {
    if (state.sceneIndex < SCENES.length - 1) {
      startScene(state, state.sceneIndex + 1);
    } else {
      state.round += 1;
      startScene(state, 0);
      setMessage(state, `Round ${state.round}: the tide clock runs faster now.`);
    }
    playClickSound(state);
  } else if (buttonId.startsWith('scene-')) {
    state.score = 0;
    state.round = 1;
    startScene(state, Number(buttonId.slice('scene-'.length)));
    playClickSound(state);
  }
  announceStatus();
}

attachInput(canvas, state, {
  onGesture: ensureAudio,
  onButton: handleButton,
  onPanelResult: handlePanelResult,
});

/** Deterministic mid-game poses for screenshots, rendered by the game. */
function applyShotPose(shotNumber) {
  state.frozen = true;
  state.clock = 12.4;
  const pose = (sceneIndex, foundIds, fields) => {
    state.score = 0;
    state.round = 1;
    startScene(state, sceneIndex);
    for (const id of foundIds) {
      state.foundIds.add(id);
      state.foundAt.set(id, state.clock - 2);
    }
    Object.assign(state, fields);
    state.messageAt = state.clock;
  };
  if (shotNumber === 1) {
    pose(0, ['harbor-stripe', 'harbor-emblem', 'harbor-window'], {
      score: 860, streak: 3, hintsLeft: 3, timeLeft: 107,
      message: 'Found: A harbour window went dark.',
    });
  } else if (shotNumber === 2) {
    pose(1, ['garden-sun-ray', 'garden-gear', 'garden-clock-jewel', 'garden-butterfly-spot', 'garden-flower-center'], {
      score: 1680, streak: 5, hintsLeft: 2, hintsUsed: 1, timeLeft: 74,
      message: 'The lantern glows near something changed. (-150)',
    });
    state.hint = { id: 'garden-window', born: state.clock - 0.9, until: state.clock + 1.9 };
  } else if (shotNumber === 3) {
    pose(2, ['observatory-planet-ring', 'observatory-comet', 'observatory-constellation-star', 'observatory-beacon', 'observatory-rocket-window'], {
      score: 2140, streak: 2, hintsLeft: 1, hintsUsed: 2, timeLeft: 23,
      magnifierOn: true,
      message: 'Found: The rocket porthole turned violet.',
    });
    state.mouse = { x: 876, y: 532, panel: 'right', panelX: 220, panelY: 430, inside: true };
  } else if (shotNumber === 4) {
    pose(0, SCENES[0].differences.map((diff) => diff.id), {
      score: 2480, streak: 7, hintsLeft: 2, hintsUsed: 1, misses: 1,
      timeLeft: 38, timeBonus: 190, stars: 3, phase: 'won',
      message: 'Every difference marked. The paintings agree again.',
    });
  }
  announceStatus();
}

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) applyShotPose(Number(shotParam));
announceStatus();

let lastTimestamp = performance.now();
function frame(timestamp) {
  const delta = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  advanceClock(state, delta);
  renderTwinPaintings();
  drawGame(ctx, state, panelCanvases);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
