// Heads-up display for Twin Tides: top bar with the big remaining counter,
// tide timer bar, twin panel frames with found markers, hint pulses,
// magnifier lens, bottom buttons and win / lose banners.
import { fillCircle, fillRoundedRect, paintSparkle, roundedRectPath, seededRandom, strokeLine } from './paint-helpers.js';
import { PANEL_LAYOUT, currentScene, formatClock, foundCount, remainingCount } from './state.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, system-ui, sans-serif';
const GOLD = '#ffd166';
const INK = '#0b1129';

export function getButtons(state) {
  const buttons = [
    { id: 'hint', x: 24, y: 714, w: 158, h: 48, label: `HINT (${state.hintsLeft})  [H]`, disabled: state.hintsLeft <= 0 || state.phase !== 'playing' },
    { id: 'magnifier', x: 194, y: 714, w: 186, h: 48, label: state.magnifierOn ? 'LENS ON  [M]' : 'MAGNIFIER  [M]', active: state.magnifierOn },
    { id: 'sound', x: 392, y: 714, w: 150, h: 48, label: state.muted ? 'SOUND OFF' : 'SOUND ON', active: !state.muted },
    { id: 'restart', x: 554, y: 714, w: 150, h: 48, label: 'RESTART  [R]' },
    { id: 'scene-0', x: 724, y: 714, w: 164, h: 48, label: '1 HARBOR', active: state.sceneIndex === 0 },
    { id: 'scene-1', x: 900, y: 714, w: 164, h: 48, label: '2 GARDEN', active: state.sceneIndex === 1 },
    { id: 'scene-2', x: 1076, y: 714, w: 180, h: 48, label: '3 OBSERVATORY', active: state.sceneIndex === 2 },
  ];
  if (state.phase === 'won') {
    buttons.push({ id: 'next', x: 520, y: 428, w: 240, h: 54, label: state.sceneIndex === 2 ? 'SAIL ROUND 2  [N]' : 'NEXT PAINTING  [N]', primary: true });
  }
  if (state.phase === 'lost') {
    buttons.push({ id: 'retry', x: 520, y: 428, w: 240, h: 54, label: 'TRY AGAIN  [R]', primary: true });
  }
  return buttons;
}

export function drawGame(ctx, state, panelCanvases) {
  drawBackdrop(ctx);
  drawTopBar(ctx, state);
  drawTimerBar(ctx, state);
  drawTwinPanels(ctx, state, panelCanvases);
  drawFoundMarkers(ctx, state);
  drawHintPulse(ctx, state);
  drawMissMarks(ctx, state);
  drawScorePopups(ctx, state);
  drawKeyboardCursor(ctx, state);
  drawMagnifierLens(ctx, state, panelCanvases);
  if (state.phase !== 'playing') {
    drawEndBannerBox(ctx, state);
    drawFoundMarkers(ctx, state); // rings stay readable over the banner
    drawEndBannerText(ctx, state); // words sit above the rings
  }
  drawBottomBar(ctx, state);
}

function drawBackdrop(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 800);
  gradient.addColorStop(0, '#131c42');
  gradient.addColorStop(0.55, '#0d1433');
  gradient.addColorStop(1, '#080d24');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);
  const random = seededRandom(2026);
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.14 + random() * 0.4;
    fillCircle(ctx, random() * 1280, random() * 800, 0.8 + random() * 1.6, '#cfe0ff');
  }
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, state) {
  const scene = currentScene(state);
  ctx.textBaseline = 'middle';
  // Title and scene name, left.
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = `bold 31px ${SERIF}`;
  ctx.fillText('TWIN TIDES', 26, 27);
  ctx.fillStyle = '#eef2ff';
  ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText(`${state.sceneIndex + 1} · ${scene.name}`, 26, 60);
  ctx.fillStyle = '#9fb2dd';
  ctx.font = `13px ${SANS}`;
  ctx.fillText(`Spot the ${scene.differences.length} differences`, 252, 61);
  // The big remaining counter, centre: readable shrunk to a thumbnail.
  const remaining = remainingCount(state);
  fillRoundedRect(ctx, 478, 6, 324, 72, 18, 'rgba(255,209,102,0.13)');
  roundedRectPath(ctx, 478, 6, 324, 72, 18);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = remaining === 0 ? '#7fe8a8' : '#ffffff';
  ctx.font = `bold 47px ${SANS}`;
  ctx.fillText(`${remaining} LEFT`, 640, 34);
  // Found dots under the counter.
  const total = scene.differences.length;
  const found = foundCount(state);
  const dotGap = 24;
  const dotsWidth = (total - 1) * dotGap;
  for (let i = 0; i < total; i++) {
    const x = 640 - dotsWidth / 2 + i * dotGap;
    fillCircle(ctx, x, 66, 6.5, i < found ? '#7fe8a8' : 'rgba(200,214,245,0.35)');
    if (i < found) {
      ctx.strokeStyle = '#0b3d24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 3.4, 66);
      ctx.lineTo(x - 1, 68.6);
      ctx.lineTo(x + 3.8, 62.8);
      ctx.stroke();
    }
  }
  // Score, streak and clock, right.
  drawStatBlock(ctx, 856, 'SCORE', String(state.score));
  drawStatBlock(ctx, 1006, 'STREAK', state.streak > 1 ? `x${state.streak}` : '—');
  const urgent = state.phase === 'playing' && state.timeLeft <= 30;
  drawStatBlock(ctx, 1156, 'TIDE CLOCK', formatClock(state.timeLeft), urgent ? '#ff8a7a' : '#ffffff');
}

function drawStatBlock(ctx, centerX, label, value, valueColor = '#ffffff') {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb2dd';
  ctx.font = `bold 13px ${SANS}`;
  ctx.fillText(label, centerX, 20);
  ctx.fillStyle = valueColor;
  ctx.font = `bold 32px ${SANS}`;
  ctx.fillText(value, centerX, 52);
}

function drawTimerBar(ctx, state) {
  const fraction = state.timeLimit > 0 ? state.timeLeft / state.timeLimit : 0;
  fillRoundedRect(ctx, 24, 84, 1232, 11, 5.5, 'rgba(160,180,230,0.22)');
  const color = fraction > 0.45 ? '#57c785' : fraction > 0.2 ? '#f2a541' : '#e4572e';
  if (fraction > 0) {
    fillRoundedRect(ctx, 24, 84, Math.max(11, 1232 * fraction), 11, 5.5, color);
  }
  if (state.phase === 'playing' && state.timeLeft <= 30) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(state.clock * 6);
    fillRoundedRect(ctx, 24, 84, Math.max(11, 1232 * fraction), 11, 5.5, '#ffffff');
    ctx.globalAlpha = 1;
  }
}

function panelOrigin(panel) {
  return panel === 'left'
    ? { x: PANEL_LAYOUT.leftX, y: PANEL_LAYOUT.y }
    : { x: PANEL_LAYOUT.rightX, y: PANEL_LAYOUT.y };
}

function drawTwinPanels(ctx, state, panelCanvases) {
  const shake = state.clock < state.shakeUntil
    ? Math.sin(state.clock * 70) * 4 * (state.shakeUntil - state.clock)
    : 0;
  for (const panel of ['left', 'right']) {
    const origin = panelOrigin(panel);
    ctx.save();
    ctx.translate(shake, 0);
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    fillRoundedRect(ctx, origin.x - 3, origin.y - 3, 606, 606, 16, '#2a3766');
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    roundedRectPath(ctx, origin.x, origin.y, 600, 600, 13);
    ctx.clip();
    ctx.drawImage(panelCanvases[panel], origin.x, origin.y);
    ctx.restore();
    ctx.save();
    ctx.translate(shake, 0);
    roundedRectPath(ctx, origin.x, origin.y, 600, 600, 13);
    ctx.strokeStyle = 'rgba(255,209,102,0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
    drawPanelTag(ctx, origin.x + 14, origin.y + 14, panel === 'left' ? 'A · ORIGINAL' : 'B · THE TWIN');
    ctx.restore();
  }
  // VS medallion in the gutter between the paintings.
  fillCircle(ctx, 640, 402, 21, '#1b2650');
  ctx.beginPath();
  ctx.arc(640, 402, 21, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `bold 16px ${SANS}`;
  ctx.fillText('VS', 640, 403);
}

function drawPanelTag(ctx, x, y, label) {
  ctx.font = `bold 15px ${SANS}`;
  const width = ctx.measureText(label).width + 24;
  fillRoundedRect(ctx, x, y, width, 30, 15, 'rgba(8,12,32,0.72)');
  roundedRectPath(ctx, x, y, width, 30, 15);
  ctx.strokeStyle = 'rgba(255,209,102,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(label, x + 12, y + 16);
}

function markerRadius(difference) {
  return Math.max(25, Math.min(44, difference.r + 6));
}

function drawFoundMarkers(ctx, state) {
  const scene = currentScene(state);
  for (const difference of scene.differences) {
    if (!state.foundIds.has(difference.id)) continue;
    const age = state.clock - (state.foundAt.get(difference.id) ?? state.clock);
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.22 : 1;
    for (const panel of ['left', 'right']) {
      const origin = panelOrigin(panel);
      const x = origin.x + difference.x;
      const y = origin.y + difference.y;
      const radius = markerRadius(difference) * pop;
      ctx.save();
      ctx.shadowColor = 'rgba(255,180,60,0.95)';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x, y, radius - 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Green check badge riding the ring.
      const badgeX = x + radius * 0.72;
      const badgeY = y - radius * 0.72;
      fillCircle(ctx, badgeX, badgeY, 12.5, '#2fae5f');
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 12.5, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(badgeX - 6, badgeY + 0.5);
      ctx.lineTo(badgeX - 1.6, badgeY + 5);
      ctx.lineTo(badgeX + 6.4, badgeY - 5.4);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawHintPulse(ctx, state) {
  if (!state.hint || state.clock > state.hint.until) return;
  const difference = currentScene(state).differences.find((diff) => diff.id === state.hint.id);
  if (!difference) return;
  const age = state.clock - state.hint.born;
  for (const panel of ['left', 'right']) {
    const origin = panelOrigin(panel);
    const x = origin.x + difference.x;
    const y = origin.y + difference.y;
    for (let ring = 0; ring < 3; ring++) {
      const phase = (age * 0.9 + ring / 3) % 1;
      ctx.beginPath();
      ctx.arc(x, y, 26 + phase * 46, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(94,234,255,${0.95 * (1 - phase)})`;
      ctx.lineWidth = 6.5;
      ctx.setLineDash([10, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(94,234,255,0.85)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    paintSparkle(ctx, x, y - 52, 16, '#5eeaff', 0.95);
  }
}

function drawMissMarks(ctx, state) {
  for (const mark of state.missMarks) {
    const age = state.clock - mark.born;
    if (age > 1) continue;
    const origin = panelOrigin(mark.panel);
    const x = origin.x + mark.x;
    const y = origin.y + mark.y;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5d5d';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const arm = 17 + age * 8;
    ctx.beginPath();
    ctx.moveTo(x - arm, y - arm);
    ctx.lineTo(x + arm, y + arm);
    ctx.moveTo(x + arm, y - arm);
    ctx.lineTo(x - arm, y + arm);
    ctx.stroke();
    ctx.restore();
  }
}

function drawScorePopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const popup of state.popups) {
    const age = state.clock - popup.born;
    if (age > 1.4) continue;
    const origin = panelOrigin(popup.panel);
    const x = origin.x + popup.x;
    const y = origin.y + popup.y - 52 - age * 42;
    ctx.save();
    ctx.globalAlpha = 1 - age / 1.4;
    ctx.font = `bold 30px ${SANS}`;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(8,12,32,0.85)';
    ctx.strokeText(popup.text, x, y);
    ctx.fillStyle = '#7fe8a8';
    ctx.fillText(popup.text, x, y);
    ctx.restore();
  }
}

function drawKeyboardCursor(ctx, state) {
  const cursor = state.keyboardCursor;
  if (!cursor.visible || state.phase !== 'playing') return;
  const origin = panelOrigin(cursor.panel);
  const x = origin.x + cursor.x;
  const y = origin.y + cursor.y;
  ctx.save();
  ctx.strokeStyle = '#5eeaff';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x - 34, y, x - 14, y, '#5eeaff', 3.4);
  strokeLine(ctx, x + 14, y, x + 34, y, '#5eeaff', 3.4);
  strokeLine(ctx, x, y - 34, x, y - 14, '#5eeaff', 3.4);
  strokeLine(ctx, x, y + 14, x, y + 34, '#5eeaff', 3.4);
  fillCircle(ctx, x, y, 3.6, '#5eeaff');
  ctx.restore();
}

function drawMagnifierLens(ctx, state, panelCanvases) {
  if (!state.magnifierOn || !state.mouse.inside || !state.mouse.panel) return;
  const lensRadius = 96;
  const zoom = 2.15;
  const sourceSize = (lensRadius * 2) / zoom;
  const sourceX = Math.max(0, Math.min(600 - sourceSize, state.mouse.panelX - sourceSize / 2));
  const sourceY = Math.max(0, Math.min(600 - sourceSize, state.mouse.panelY - sourceSize / 2));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, lensRadius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(panelCanvases[state.mouse.panel],
    sourceX, sourceY, sourceSize, sourceSize,
    state.mouse.x - lensRadius, state.mouse.y - lensRadius, lensRadius * 2, lensRadius * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, lensRadius, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, lensRadius - 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  strokeLine(ctx,
    state.mouse.x + lensRadius * 0.72, state.mouse.y + lensRadius * 0.72,
    state.mouse.x + lensRadius * 1.24, state.mouse.y + lensRadius * 1.24, '#8a5a1e', 17);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillText('2x LENS', state.mouse.x, state.mouse.y - lensRadius - 16);
}

function drawEndBannerBox(ctx, state) {
  const won = state.phase === 'won';
  ctx.fillStyle = 'rgba(5,8,24,0.42)';
  ctx.fillRect(24, PANEL_LAYOUT.y, 1232, 600);
  fillRoundedRect(ctx, 400, 252, 480, 246, 24, 'rgba(13,20,51,0.94)');
  roundedRectPath(ctx, 400, 252, 480, 246, 24);
  ctx.strokeStyle = won ? GOLD : '#ff8a7a';
  ctx.lineWidth = 3.4;
  ctx.stroke();
}

function drawEndBannerText(ctx, state) {
  const won = state.phase === 'won';
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? GOLD : '#ffab9e';
  ctx.font = `bold 44px ${SERIF}`;
  ctx.fillText(won ? 'PAINTING CLEAR!' : 'THE TIDE WINS', 640, 302);
  if (won) {
    for (let i = 0; i < 3; i++) {
      drawStarShape(ctx, 576 + i * 64, 352, 27, i < state.stars ? GOLD : 'rgba(190,205,240,0.3)');
    }
    // Stats on their own pill so a marker ring behind cannot eat the words.
    fillRoundedRect(ctx, 452, 380, 376, 36, 18, 'rgba(8,12,32,0.92)');
    ctx.fillStyle = '#eef2ff';
    ctx.font = `bold 20px ${SANS}`;
    ctx.fillText(`Time bonus +${state.timeBonus} · Score ${state.score}`, 640, 399);
  } else {
    fillRoundedRect(ctx, 452, 336, 376, 72, 18, 'rgba(8,12,32,0.92)');
    ctx.fillStyle = '#eef2ff';
    ctx.font = `bold 21px ${SANS}`;
    ctx.fillText(`${remainingCount(state)} differences stayed hidden.`, 640, 360);
    ctx.font = `17px ${SANS}`;
    ctx.fillStyle = '#b9c8ee';
    ctx.fillText('Study the rings you earned, then dive again.', 640, 390);
  }
}

function drawStarShape(ctx, cx, cy, radius, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius * 0.46;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawBottomBar(ctx, state) {
  for (const button of getButtons(state)) {
    if (button.y < 700) continue; // banner buttons are drawn with the banner
    drawButton(ctx, button);
  }
  if (state.phase !== 'playing') {
    for (const button of getButtons(state)) {
      if (button.y < 700) drawButton(ctx, button);
    }
  }
  // Message line doubles as the help line once the message fades.
  const messageFresh = state.clock - state.messageAt < 6 || state.frozen;
  ctx.textAlign = 'center';
  if (messageFresh && state.message) {
    ctx.fillStyle = '#ffe9b8';
    ctx.font = `bold 19px ${SANS}`;
    ctx.fillText(state.message, 640, 784);
  } else {
    ctx.fillStyle = '#93a7d4';
    ctx.font = `16px ${SANS}`;
    ctx.fillText('Click a difference on either picture · miss = -5s · H hint · M lens · arrows + Enter aim · R restart', 640, 784);
  }
}

function drawButton(ctx, button) {
  const fill = button.primary ? '#c98a1e'
    : button.disabled ? 'rgba(70,84,130,0.35)'
    : button.active ? 'rgba(255,209,102,0.26)'
    : 'rgba(52,68,122,0.75)';
  fillRoundedRect(ctx, button.x, button.y, button.w, button.h, 14, fill);
  roundedRectPath(ctx, button.x, button.y, button.w, button.h, 14);
  ctx.strokeStyle = button.active || button.primary ? GOLD : 'rgba(159,178,221,0.65)';
  ctx.lineWidth = button.active || button.primary ? 3 : 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = button.disabled ? '#7d8db4' : '#ffffff';
  ctx.font = `bold ${button.primary ? 19 : 16}px ${SANS}`;
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

export { INK };
