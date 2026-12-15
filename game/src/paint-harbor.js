// Scene 1: Moonlit Harbor. A lighthouse keeper compares two living
// paintings of the same night harbour; seven details quietly disagree.
import {
  fillCircle, fillEllipse, fillPolygon, fillRoundedRect, isAltered,
  paintBird, paintCloud, paintGlow, paintLantern, paintSkyGradient,
  paintStarField, paintWaterReflection, paintWaveRows, seededRandom,
  strokeLine,
} from './paint-helpers.js';

export function paintMoonlitHarbor(ctx, altered, t) {
  paintSkyGradient(ctx, [[0, '#101d4e'], [0.42, '#1b3a6e'], [0.62, '#27607e'], [1, '#123a5c']]);
  paintStarField(ctx, 1101, 110, 340, t);
  paintHarborMoon(ctx);
  paintCloud(ctx, 148, 72, 0.9, '#2c4478', 0.85);
  paintCloud(ctx, 382, 148, 0.62, '#33507f', 0.7);
  paintCloud(ctx, 548, 196, 0.72, '#2c4478', 0.75);
  paintHarborBirds(ctx, altered, t);
  paintDistantHeadlands(ctx);
  paintHarborSea(ctx, t);
  paintHarborHouses(ctx, altered, t);
  paintLighthouse(ctx, altered, t);
  paintLanternString(ctx, altered);
  paintBigSailboat(ctx, altered, t);
  paintSmallSailboat(ctx, t);
  paintRowboat(ctx, t);
  paintBuoy(ctx, altered, t);
  paintDockWithCat(ctx, altered);
  paintForegroundRocks(ctx);
}

function paintHarborMoon(ctx) {
  paintGlow(ctx, 492, 92, 96, '#ffeeb8', 0.55);
  fillCircle(ctx, 492, 92, 41, '#f7ead0');
  fillCircle(ctx, 478, 80, 8, '#e3d3ae');
  fillCircle(ctx, 506, 104, 6, '#e3d3ae');
  fillCircle(ctx, 496, 72, 4.5, '#eadbb6');
  ctx.beginPath();
  ctx.arc(492, 92, 41, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,244,200,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintHarborBirds(ctx, altered, t) {
  const birds = [
    [252, 118, 0.8], [288, 88, 1], [322, 64, 0.85],
    [356, 72, 1.05], [398, 98, 0.8], [432, 70, 0.7],
  ];
  birds.forEach(([x, y, scale], index) => {
    if (index === 3 && isAltered(altered, 'harbor-bird')) return;
    paintBird(ctx, x, y, scale, '#dfe9ff', t * 3 + index * 1.3);
  });
}

function paintDistantHeadlands(ctx) {
  fillPolygon(ctx, [[0, 372], [0, 318], [90, 292], [190, 330], [260, 372]], '#1a2c55');
  fillPolygon(ctx, [[600, 372], [600, 300], [520, 272], [430, 322], [372, 372]], '#16264c');
}

function paintHarborSea(ctx, t) {
  const gradient = ctx.createLinearGradient(0, 368, 0, 600);
  gradient.addColorStop(0, '#1d5a7d');
  gradient.addColorStop(0.5, '#14486e');
  gradient.addColorStop(1, '#0b2f52');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 368, 600, 232);
  paintWaterReflection(ctx, 492, 412, 158, 44, '#ffe9ad', t, 21);
  paintWaterReflection(ctx, 112, 414, 118, 30, '#ffd98a', t, 22);
  paintWaterReflection(ctx, 340, 470, 96, 26, '#ffb46b', t, 23);
  paintWaveRows(ctx, 404, 596, t, ['#7fd4e8', '#4fa8c9', '#a8e6f2'], 31);
  const random = seededRandom(41);
  for (let i = 0; i < 46; i++) {
    const x = random() * 600;
    const y = 414 + random() * 172;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 2.6 + i * 2.1));
    fillRoundedRect(ctx, x, y, 7 + random() * 12, 2.6, 1.3, '#cfeeff');
  }
  ctx.globalAlpha = 1;
}

function paintHarborHouses(ctx, altered, t) {
  // Stone quay the houses stand on.
  fillRoundedRect(ctx, 284, 388, 316, 22, 4, '#3d4a68');
  fillRoundedRect(ctx, 284, 388, 316, 6, 3, '#5a6b8f');
  const houses = [
    { x: 296, w: 62, top: 302, wall: '#7a4a56', roof: '#40283e' },
    { x: 364, w: 58, top: 288, wall: '#8a5f3d', roof: '#4c2f22' },
    { x: 428, w: 70, top: 310, wall: '#4f6a7a', roof: '#2c3e52' },
    { x: 504, w: 82, top: 294, wall: '#6d5570', roof: '#382a48' },
  ];
  houses.forEach((house, houseIndex) => {
    const { x, w, top } = house;
    fillRoundedRect(ctx, x, top, w, 392 - top, 3, house.wall);
    fillPolygon(ctx, [[x - 6, top + 4], [x + w / 2, top - 30], [x + w + 6, top + 4]], house.roof);
    fillRoundedRect(ctx, x + w - 16, top - 34, 10, 22, 2, '#54455a');
    // Chimney smoke puffs drift identically in both panels.
    for (let puff = 0; puff < 3; puff++) {
      const rise = (t * 9 + puff * 15 + houseIndex * 7) % 42;
      ctx.globalAlpha = 0.34 * (1 - rise / 42);
      fillCircle(ctx, x + w - 11 + rise * 0.35, top - 40 - rise, 5 + rise * 0.16, '#cfd9ee');
    }
    ctx.globalAlpha = 1;
    // Lit windows; one window in the last house disagrees.
    const columns = w > 66 ? 3 : 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < columns; col++) {
        const wx = x + 10 + col * ((w - 20) / Math.max(1, columns - 1)) - 7;
        const wy = top + 18 + row * 34;
        const isTheWindow = houseIndex === 3 && row === 0 && col === 0;
        const dark = isTheWindow && isAltered(altered, 'harbor-window');
        fillRoundedRect(ctx, wx, wy, 15, 20, 3, dark ? '#1c2438' : '#ffd166');
        strokeLine(ctx, wx + 7.5, wy, wx + 7.5, wy + 20, 'rgba(80,45,10,0.65)', 2);
        strokeLine(ctx, wx, wy + 10, wx + 15, wy + 10, 'rgba(80,45,10,0.65)', 2);
      }
    }
    fillRoundedRect(ctx, x + w / 2 - 9, 356, 18, 36, 7, '#33243a');
    fillCircle(ctx, x + w / 2 + 5, 376, 2.4, '#ffd166');
  });
  // Two quay lamps.
  for (const lampX of [318, 574]) {
    strokeLine(ctx, lampX, 392, lampX, 344, '#22304e', 5);
    paintGlow(ctx, lampX, 338, 30, '#ffd98a', 0.6);
    fillCircle(ctx, lampX, 338, 8, '#ffe6a8');
    fillPolygon(ctx, [[lampX - 12, 334], [lampX + 12, 334], [lampX, 320]], '#22304e');
  }
}

function paintLighthouse(ctx, altered, t) {
  // Rocky island.
  fillPolygon(ctx, [[28, 430], [58, 392], [96, 380], [150, 392], [182, 430], [160, 448], [52, 448]], '#33415f');
  fillPolygon(ctx, [[58, 392], [96, 380], [150, 392], [128, 410], [74, 410]], '#46587c');
  // Sweeping beam over the sea, breathing gently.
  ctx.save();
  ctx.globalAlpha = 0.13 + 0.045 * Math.sin(t * 1.4);
  fillPolygon(ctx, [[110, 158], [0, 96], [0, 238]], '#ffeeb8');
  ctx.restore();
  // Tapered striped tower, clipped to its silhouette.
  const tower = [[86, 398], [134, 398], [124, 182], [96, 182]];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (let i = 1; i < tower.length; i++) ctx.lineTo(tower[i][0], tower[i][1]);
  ctx.closePath();
  ctx.clip();
  const bands = ['#f3ead8', '#c94f3d', '#f3ead8', '#c94f3d', '#f3ead8', '#c94f3d'];
  bands.forEach((color, index) => {
    const bandColor = index === 3 && isAltered(altered, 'harbor-stripe') ? '#1f9e8f' : color;
    ctx.fillStyle = bandColor;
    ctx.fillRect(80, 182 + index * 36, 60, 36);
  });
  ctx.fillStyle = 'rgba(20,30,60,0.18)';
  ctx.fillRect(118, 182, 22, 216);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (let i = 1; i < tower.length; i++) ctx.lineTo(tower[i][0], tower[i][1]);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(16,24,48,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Tower windows and door.
  fillRoundedRect(ctx, 103, 226, 14, 20, 6, '#ffd166');
  fillRoundedRect(ctx, 103, 330, 14, 20, 6, '#22304e');
  fillRoundedRect(ctx, 100, 362, 20, 36, 9, '#33243a');
  // Gallery, lamp room and cap.
  fillRoundedRect(ctx, 84, 168, 52, 12, 4, '#22304e');
  for (let rail = 0; rail < 6; rail++) strokeLine(ctx, 90 + rail * 8, 168, 90 + rail * 8, 154, '#22304e', 3);
  paintGlow(ctx, 110, 146, 58, '#ffeeb8', 0.75);
  fillRoundedRect(ctx, 94, 128, 32, 34, 5, '#ffd166');
  strokeLine(ctx, 110, 128, 110, 162, '#8a5a1e', 3);
  fillPolygon(ctx, [[88, 130], [132, 130], [110, 102]], '#a63a2e');
  fillCircle(ctx, 110, 98, 5, '#ffd166');
}

function paintLanternString(ctx, altered) {
  const start = [136, 164];
  const control = [282, 244];
  const end = [440, 234];
  ctx.beginPath();
  ctx.moveTo(start[0], start[1]);
  ctx.quadraticCurveTo(control[0], control[1], end[0], end[1]);
  ctx.strokeStyle = 'rgba(220,230,255,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const lanternColors = ['#ff9e57', '#ffd166', '#ff7d6b', '#ffd166', '#ff9e57', '#ffd166', '#ff7d6b'];
  for (let i = 0; i < 7; i++) {
    const s = 0.08 + i * 0.14;
    const x = (1 - s) * (1 - s) * start[0] + 2 * (1 - s) * s * control[0] + s * s * end[0];
    const y = (1 - s) * (1 - s) * start[1] + 2 * (1 - s) * s * control[1] + s * s * end[1];
    const color = i === 3 && isAltered(altered, 'harbor-lantern') ? '#b388ff' : lanternColors[i];
    strokeLine(ctx, x, y, x, y + 9, 'rgba(220,230,255,0.6)', 2);
    paintLantern(ctx, x, y + 22, 12.5, color);
  }
}

function paintBigSailboat(ctx, altered, t) {
  const bob = Math.sin(t * 1.5) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // Mast, sails and rigging.
  strokeLine(ctx, 310, 318, 310, 462, '#5a3d22', 6);
  fillPolygon(ctx, [[318, 330], [318, 452], [396, 452]], '#f6ecd4');
  fillPolygon(ctx, [[302, 342], [302, 452], [240, 452]], '#e8d9b8');
  strokeLine(ctx, 310, 318, 398, 454, 'rgba(240,240,255,0.6)', 2);
  strokeLine(ctx, 310, 318, 238, 454, 'rgba(240,240,255,0.6)', 2);
  // Painted sun emblem on the mainsail; the twin sail is bare.
  if (!isAltered(altered, 'harbor-emblem')) {
    fillCircle(ctx, 340, 402, 17, '#f2a541');
    for (let ray = 0; ray < 8; ray++) {
      const angle = (ray / 8) * Math.PI * 2;
      strokeLine(ctx,
        340 + Math.cos(angle) * 21, 402 + Math.sin(angle) * 21,
        340 + Math.cos(angle) * 29, 402 + Math.sin(angle) * 29, '#f2a541', 4);
    }
    fillCircle(ctx, 340, 402, 8, '#ffd166');
  }
  // Pennant and stern lantern.
  fillPolygon(ctx, [[310, 318], [342, 326], [310, 336]], '#c94f3d');
  paintLantern(ctx, 402, 438, 10, '#ffd166');
  // Hull with painted stripe and portholes.
  fillPolygon(ctx, [[232, 454], [408, 454], [384, 492], [262, 492]], '#7a3b2e');
  fillPolygon(ctx, [[232, 454], [408, 454], [400, 468], [242, 468]], '#a6533a');
  for (let port = 0; port < 4; port++) fillCircle(ctx, 282 + port * 30, 480, 5.5, '#ffd166');
  ctx.restore();
}

function paintSmallSailboat(ctx, t) {
  const bob = Math.sin(t * 1.5 + 2.2) * 3.4;
  ctx.save();
  ctx.translate(0, bob);
  strokeLine(ctx, 506, 424, 506, 514, '#5a3d22', 5);
  fillPolygon(ctx, [[513, 434], [513, 508], [566, 508]], '#dfe9f5');
  fillPolygon(ctx, [[499, 446], [499, 508], [456, 508]], '#bcd3e8');
  fillPolygon(ctx, [[506, 424], [532, 431], [506, 439]], '#1f9e8f');
  fillPolygon(ctx, [[448, 510], [572, 510], [550, 540], [472, 540]], '#2e5a6e');
  fillPolygon(ctx, [[448, 510], [572, 510], [566, 522], [456, 522]], '#3d7a8f');
  paintLantern(ctx, 462, 498, 9, '#ff9e57');
  ctx.restore();
}

function paintRowboat(ctx, t) {
  const bob = Math.sin(t * 1.7 + 4) * 2.6;
  ctx.save();
  ctx.translate(0, bob);
  fillPolygon(ctx, [[322, 536], [446, 536], [424, 566], [346, 566]], '#5d4a2f');
  fillPolygon(ctx, [[322, 536], [446, 536], [440, 548], [330, 548]], '#7a6238');
  strokeLine(ctx, 356, 540, 322, 574, '#8a6b42', 5);
  strokeLine(ctx, 412, 540, 448, 572, '#8a6b42', 5);
  // Fisher silhouette with a hat and a crate of the night's catch.
  fillCircle(ctx, 384, 508, 11, '#22304e');
  fillEllipse(ctx, 384, 500, 17, 5, '#c94f3d');
  fillPolygon(ctx, [[370, 538], [398, 538], [392, 516], [376, 516]], '#2e4a6e');
  fillRoundedRect(ctx, 404, 520, 26, 18, 3, '#8a6b42');
  strokeLine(ctx, 404, 529, 430, 529, '#5d4a2f', 3);
  paintLantern(ctx, 336, 522, 9, '#ffd166');
  ctx.restore();
}

function paintBuoy(ctx, altered, t) {
  if (isAltered(altered, 'harbor-buoy')) return;
  const bob = Math.sin(t * 2 + 1) * 3;
  ctx.save();
  ctx.translate(205, 478 + bob);
  fillPolygon(ctx, [[-15, 13], [15, 13], [9, -12], [-9, -12]], '#a84a3c');
  fillPolygon(ctx, [[-14, 2], [14, 2], [12, -8], [-12, -8]], '#f6ecd4');
  strokeLine(ctx, 0, -14, 0, -30, '#5a3d22', 4);
  paintGlow(ctx, 0, -36, 20, '#ff8a7a', 0.4);
  fillCircle(ctx, 0, -36, 7, '#ff6b57');
  ctx.restore();
}

function paintDockWithCat(ctx, altered) {
  // Plank dock reaching in from the lower-left corner.
  fillPolygon(ctx, [[0, 600], [0, 548], [214, 528], [238, 560], [120, 600]], '#4a3826');
  for (let plank = 0; plank < 7; plank++) {
    strokeLine(ctx, plank * 32, 552 - plank * 3, plank * 32 + 44, 600, 'rgba(20,12,6,0.5)', 3);
  }
  for (const postX of [36, 118, 202]) {
    fillRoundedRect(ctx, postX, 528, 12, 52, 4, '#3a2b1c');
    fillCircle(ctx, postX + 6, 528, 8, '#54402a');
  }
  // Barrels and a coiled rope.
  for (const [barrelX, barrelY] of [[52, 506], [88, 514]]) {
    fillRoundedRect(ctx, barrelX, barrelY, 30, 38, 9, '#7a5230');
    strokeLine(ctx, barrelX, barrelY + 10, barrelX + 30, barrelY + 10, '#4a3220', 4);
    strokeLine(ctx, barrelX, barrelY + 28, barrelX + 30, barrelY + 28, '#4a3220', 4);
  }
  ctx.beginPath();
  ctx.arc(196, 560, 15, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(196, 560, 8, 0, Math.PI * 2);
  ctx.stroke();
  // The harbour cat, sitting where the twin painting has empty planks.
  if (!isAltered(altered, 'harbor-cat')) {
    ctx.save();
    ctx.translate(150, 548);
    fillEllipse(ctx, 0, 8, 17, 20, '#1d2742');
    fillCircle(ctx, 0, -16, 13, '#1d2742');
    fillPolygon(ctx, [[-12, -24], [-4, -24], [-10, -38]], '#1d2742');
    fillPolygon(ctx, [[12, -24], [4, -24], [10, -38]], '#1d2742');
    ctx.beginPath();
    ctx.moveTo(14, 22);
    ctx.quadraticCurveTo(38, 18, 34, -6);
    ctx.strokeStyle = '#1d2742';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    fillCircle(ctx, -5, -17, 2.6, '#ffd166');
    fillCircle(ctx, 5, -17, 2.6, '#ffd166');
    ctx.restore();
  }
}

function paintForegroundRocks(ctx) {
  fillPolygon(ctx, [[600, 600], [600, 548], [552, 566], [520, 600]], '#2c3a5c');
  fillPolygon(ctx, [[600, 548], [552, 566], [570, 584], [600, 578]], '#3d5078');
  for (const [x, y] of [[566, 556], [584, 570], [548, 578]]) {
    strokeLine(ctx, x, y, x - 4, y - 16, '#3f8f6e', 3.4);
    strokeLine(ctx, x, y, x + 5, y - 13, '#57b083', 3.4);
  }
}
