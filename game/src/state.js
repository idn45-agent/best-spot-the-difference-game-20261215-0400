// Game state for Twin Tides: scene flow, scoring, timer, hints and the
// fair-click rule (either picture may be clicked; a miss costs tide time).
import { sceneByIndex } from './scenes.js';

export const PANEL_LAYOUT = { size: 600, leftX: 24, rightX: 656, y: 102 };
export const MISS_TIME_PENALTY_SECONDS = 5;
export const HINT_SCORE_COST = 150;

export function createGameState() {
  const state = {
    sceneIndex: 0,
    round: 1,
    phase: 'playing', // 'playing' | 'won' | 'lost'
    clock: 0,
    frozen: false, // screenshot poses hold the clock still
    score: 0,
    scoreAtSceneStart: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: 0,
    timeLimit: 0,
    foundIds: new Set(),
    foundAt: new Map(),
    missMarks: [],
    popups: [],
    hint: null,
    shakeUntil: -1,
    message: '',
    messageAt: -10,
    magnifierOn: false,
    muted: false,
    mouse: { x: 0, y: 0, panel: null, panelX: 0, panelY: 0, inside: false },
    keyboardCursor: { panel: 'left', x: 300, y: 300, visible: false },
    stars: 0,
    timeBonus: 0,
  };
  startScene(state, 0);
  return state;
}

export function currentScene(state) {
  return sceneByIndex(state.sceneIndex);
}

export function startScene(state, sceneIndex) {
  const scene = sceneByIndex(sceneIndex);
  state.sceneIndex = sceneIndex;
  state.phase = 'playing';
  state.scoreAtSceneStart = state.score;
  state.streak = 0;
  state.misses = 0;
  state.hintsLeft = scene.hints;
  state.hintsUsed = 0;
  state.timeLimit = Math.max(60, Math.round(scene.timeLimitSeconds * Math.pow(0.88, state.round - 1)));
  state.timeLeft = state.timeLimit;
  state.foundIds = new Set();
  state.foundAt = new Map();
  state.missMarks = [];
  state.popups = [];
  state.hint = null;
  state.stars = 0;
  state.timeBonus = 0;
  setMessage(state, scene.keeperNote);
}

export function setMessage(state, message) {
  state.message = message;
  state.messageAt = state.clock;
}

export function foundCount(state) {
  return state.foundIds.size;
}

export function remainingCount(state) {
  return currentScene(state).differences.length - state.foundIds.size;
}

export function unfoundDifferences(state) {
  return currentScene(state).differences.filter((diff) => !state.foundIds.has(diff.id));
}

/**
 * Resolve a click inside a panel (panel-space coordinates). Returns what
 * happened so the caller can play the right sound.
 */
export function registerPanelClick(state, panel, x, y) {
  if (state.phase !== 'playing') return { kind: 'ignored' };
  const scene = currentScene(state);
  let nearest = null;
  let nearestDistance = Infinity;
  for (const diff of scene.differences) {
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance <= diff.r + 14 && distance < nearestDistance) {
      nearest = diff;
      nearestDistance = distance;
    }
  }
  if (nearest && state.foundIds.has(nearest.id)) {
    setMessage(state, 'Already marked — keep hunting.');
    return { kind: 'already', difference: nearest };
  }
  if (nearest) {
    const points = 100 + state.streak * 25;
    state.score += points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.foundIds.add(nearest.id);
    state.foundAt.set(nearest.id, state.clock);
    if (state.hint && state.hint.id === nearest.id) state.hint = null;
    state.popups.push({ panel, x: nearest.x, y: nearest.y, text: `+${points}`, born: state.clock });
    setMessage(state, `Found: ${nearest.label}.`);
    if (remainingCount(state) === 0) winScene(state);
    return { kind: 'found', difference: nearest, points };
  }
  state.misses += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - MISS_TIME_PENALTY_SECONDS);
  state.shakeUntil = state.clock + 0.38;
  state.missMarks.push({ panel, x, y, born: state.clock });
  setMessage(state, `Not there — the tide takes ${MISS_TIME_PENALTY_SECONDS} seconds.`);
  if (state.timeLeft <= 0) loseScene(state);
  return { kind: 'miss' };
}

/** Spend a hint: a pulsing ring circles one unfound difference. */
export function useHint(state) {
  if (state.phase !== 'playing') return null;
  const unfound = unfoundDifferences(state);
  if (unfound.length === 0) return null;
  if (state.hintsLeft <= 0) {
    setMessage(state, 'No hints left — trust your eyes, keeper.');
    return null;
  }
  const choice = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_SCORE_COST);
  state.hint = { id: choice.id, born: state.clock, until: state.clock + 2.8 };
  setMessage(state, `The lantern glows near something changed. (-${HINT_SCORE_COST})`);
  return choice;
}

export function advanceClock(state, deltaSeconds) {
  if (state.frozen) return;
  state.clock += deltaSeconds;
  if (state.phase === 'playing') {
    state.timeLeft = Math.max(0, state.timeLeft - deltaSeconds);
    if (state.timeLeft <= 0) loseScene(state);
  }
  state.missMarks = state.missMarks.filter((mark) => state.clock - mark.born < 1);
  state.popups = state.popups.filter((popup) => state.clock - popup.born < 1.4);
  if (state.hint && state.clock > state.hint.until) state.hint = null;
}

function winScene(state) {
  state.phase = 'won';
  state.timeBonus = Math.ceil(state.timeLeft) * 5;
  state.score += state.timeBonus;
  state.stars = state.hintsUsed === 0 && state.misses <= 2 ? 3
    : state.hintsUsed <= 1 && state.misses <= 5 ? 2 : 1;
  setMessage(state, 'Every difference marked. The paintings agree again.');
}

function loseScene(state) {
  if (state.phase !== 'playing') return;
  state.phase = 'lost';
  state.streak = 0;
  setMessage(state, 'The tide clock ran out. The paintings keep their secrets.');
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
