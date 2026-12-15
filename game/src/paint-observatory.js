// Scene 3: Star Observatory. A hilltop dome, telescope and rocket under
// a crowded sky; nine details disagree between the twin paintings.
import {
  fillCircle, fillEllipse, fillPolygon, fillRoundedRect, isAltered,
  paintGlow, paintPineTree, paintSkyGradient, paintSparkle,
  paintStarField, seededRandom, strokeLine,
} from './paint-helpers.js';

export function paintStarObservatory(ctx, altered, t) {
  paintSkyGradient(ctx, [[0, '#171038'], [0.45, '#2b1b5e'], [0.75, '#3d2a72'], [1, '#241a4a']]);
  paintNebulaClouds(ctx);
  paintStarField(ctx, 2202, 190, 470, t, ['#ffffff', '#ffe9b8', '#bcd8ff', '#ffc7e3']);
  paintRingedPlanet(ctx, altered);
  paintSmallPlanetWithMoon(ctx, altered);
  paintComet(ctx, altered);
  paintConstellation(ctx, altered, t);
  paintCrescentMoon(ctx);
  paintObservatoryHills(ctx);
  paintObservatoryDome(ctx, altered, t);
  paintAntennaDish(ctx, altered, t);
  paintParkedRocket(ctx, altered, t);
  paintPineForest(ctx, altered);
  paintPathLightsAndProps(ctx, t);
}

function paintNebulaClouds(ctx) {
  const blobs = [
    [150, 130, 132, 38, 'rgba(199,125,255,0.12)'],
    [430, 210, 150, 42, 'rgba(80,200,220,0.10)'],
    [300, 70, 168, 34, 'rgba(255,143,171,0.09)'],
    [90, 300, 114, 32, 'rgba(80,200,220,0.08)'],
    [540, 330, 106, 30, 'rgba(199,125,255,0.10)'],
  ];
  for (const [x, y, rx, ry, color] of blobs) {
    fillEllipse(ctx, x, y, rx, ry, color, -0.25);
    fillEllipse(ctx, x + 40, y + 14, rx * 0.6, ry * 0.7, color, -0.25);
  }
}

function paintRingedPlanet(ctx, altered) {
  const cx = 478;
  const cy = 104;
  paintGlow(ctx, cx, cy, 84, '#ffb46b', 0.4);
  if (!isAltered(altered, 'observatory-planet-ring')) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.ellipse(0, 0, 66, 17, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd9a0';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 78, 21, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,217,160,0.45)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
  fillCircle(ctx, cx, cy, 35, '#f2a541');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 35, 0, Math.PI * 2);
  ctx.clip();
  fillEllipse(ctx, cx, cy - 16, 38, 9, '#f7c873');
  fillEllipse(ctx, cx, cy + 2, 38, 10, '#e08a3c');
  fillEllipse(ctx, cx, cy + 19, 38, 9, '#f7c873');
  fillEllipse(ctx, cx + 13, cy + 8, 11, 6, '#d64550');
  ctx.restore();
  if (!isAltered(altered, 'observatory-planet-ring')) {
    // Front arc of the ring crossing the planet's face.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.ellipse(0, 0, 66, 17, 0, Math.PI * 0.08, Math.PI * 0.92);
    ctx.strokeStyle = '#ffe3b3';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.restore();
  }
}

function paintSmallPlanetWithMoon(ctx, altered) {
  paintGlow(ctx, 84, 202, 58, '#7fd4e8', 0.4);
  fillCircle(ctx, 84, 202, 25, '#3fa7c4');
  ctx.save();
  ctx.beginPath();
  ctx.arc(84, 202, 25, 0, Math.PI * 2);
  ctx.clip();
  fillEllipse(ctx, 72, 192, 17, 10, '#57c785');
  fillEllipse(ctx, 96, 214, 15, 9, '#57c785');
  fillEllipse(ctx, 84, 202, 27, 6, 'rgba(255,255,255,0.55)');
  ctx.restore();
  if (!isAltered(altered, 'observatory-planet-moon')) {
    ctx.beginPath();
    ctx.ellipse(84, 202, 46, 30, -0.4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(190,225,255,0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    fillCircle(ctx, 122, 176, 10, '#e8e3d5');
    fillCircle(ctx, 119, 173, 3, '#c9c2ae');
  }
}

function paintComet(ctx, altered) {
  const headX = 208;
  const headY = 112;
  const shortened = isAltered(altered, 'observatory-comet');
  const tailX = shortened ? 162 : 104;
  const tailY = shortened ? 82 : 44;
  const gradient = ctx.createLinearGradient(headX, headY, tailX, tailY);
  gradient.addColorStop(0, shortened ? 'rgba(255,158,87,0.95)' : 'rgba(168,230,255,0.95)');
  gradient.addColorStop(1, 'rgba(120,180,255,0)');
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(headX, headY - 11);
  ctx.lineTo(tailX, tailY);
  ctx.lineTo(headX - 6, headY + 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  paintGlow(ctx, headX, headY, 40, shortened ? '#ffb46b' : '#a8e6ff', 0.7);
  fillCircle(ctx, headX, headY, 13, shortened ? '#ffd9a0' : '#eaf7ff');
  fillCircle(ctx, headX - 4, headY - 4, 5, '#ffffff');
  paintSparkle(ctx, headX + 16, headY - 14, 11, '#ffffff', 0.9);
}

function paintConstellation(ctx, altered, t) {
  const stars = [[316, 128], [362, 172], [408, 138], [448, 196], [398, 232]];
  ctx.beginPath();
  stars.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = 'rgba(190,225,255,0.55)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  stars.forEach(([x, y], index) => {
    if (index === 1 && isAltered(altered, 'observatory-constellation-star')) return;
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4 + index * 1.6);
    paintSparkle(ctx, x, y, 13 * pulse, '#ffe9b8', 0.95);
    fillCircle(ctx, x, y, 4, '#ffffff');
  });
  // A second, smaller constellation in the upper-left sky.
  const small = [[250, 60], [286, 84], [322, 58]];
  ctx.beginPath();
  small.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = 'rgba(190,225,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [x, y] of small) paintSparkle(ctx, x, y, 9, '#bcd8ff', 0.9);
}

function paintCrescentMoon(ctx) {
  paintGlow(ctx, 552, 238, 52, '#ffeeb8', 0.45);
  fillCircle(ctx, 552, 238, 27, '#f7ead0');
  fillCircle(ctx, 566, 228, 24, '#2e2060');
  paintSparkle(ctx, 516, 204, 10, '#ffe9b8', 0.9);
}

function paintObservatoryHills(ctx) {
  fillPolygon(ctx, [[0, 600], [0, 478], [140, 438], [330, 472], [470, 448], [600, 486], [600, 600]], '#241a4a');
  fillPolygon(ctx, [[0, 600], [0, 528], [180, 498], [400, 524], [600, 508], [600, 600]], '#1b123c');
  const random = seededRandom(88);
  for (let i = 0; i < 60; i++) {
    const x = random() * 600;
    const y = 500 + random() * 92;
    strokeLine(ctx, x, y, x - 3, y - 11, '#3d2a72', 3);
    strokeLine(ctx, x, y, x + 4, y - 9, '#4a3688', 3);
  }
}

function paintObservatoryDome(ctx, altered, t) {
  // Stone base building with a row of windows; one window disagrees.
  fillRoundedRect(ctx, 104, 392, 232, 148, 10, '#4a3a6e');
  fillRoundedRect(ctx, 104, 392, 232, 16, 8, '#5d4a88');
  const random = seededRandom(66);
  ctx.save();
  ctx.strokeStyle = 'rgba(20,12,44,0.4)';
  ctx.lineWidth = 2;
  for (let y = 428; y < 536; y += 22) strokeLine(ctx, 110, y, 330, y, 'rgba(20,12,44,0.4)', 2);
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const wx = 128 + i * 52;
    const dark = i === 0 && isAltered(altered, 'observatory-window');
    fillRoundedRect(ctx, wx, 434, 26, 36, 12, dark ? '#1c1438' : '#ffd166');
    strokeLine(ctx, wx + 13, 436, wx + 13, 468, 'rgba(90,45,10,0.6)', 2.6);
  }
  fillRoundedRect(ctx, 196, 484, 42, 56, 19, '#2c1e52');
  fillCircle(ctx, 228, 514, 4, '#ffd166');
  paintGlow(ctx, 217, 476, 26, '#ffd98a', 0.55);
  fillCircle(ctx, 217, 476, 6, '#ffe6a8');
  // The great dome with panel seams and an open slit.
  ctx.beginPath();
  ctx.arc(220, 396, 112, Math.PI, 0);
  ctx.closePath();
  const domeGradient = ctx.createLinearGradient(108, 284, 332, 396);
  domeGradient.addColorStop(0, '#8f9bb3');
  domeGradient.addColorStop(0.55, '#c7d2e4');
  domeGradient.addColorStop(1, '#7c8798');
  ctx.fillStyle = domeGradient;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(220, 396, 112, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(70,84,110,0.55)';
  ctx.lineWidth = 2.4;
  for (const seamX of [150, 186, 254, 290]) {
    ctx.beginPath();
    ctx.ellipse(220, 396, Math.abs(seamX - 220) + 18, 112, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (const seamY of [330, 362]) {
    ctx.beginPath();
    ctx.ellipse(220, seamY, 112, 20, 0, 0, Math.PI);
    ctx.stroke();
  }
  // Open slit the telescope looks through.
  fillPolygon(ctx, [[238, 396], [262, 396], [300, 300], [272, 288]], '#171038');
  ctx.restore();
  ctx.beginPath();
  ctx.arc(220, 396, 112, Math.PI, 0);
  ctx.strokeStyle = 'rgba(24,16,54,0.7)';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  fillRoundedRect(ctx, 100, 390, 240, 14, 6, '#5d4a88');
  // Telescope tube angled through the slit; its stripe changes colour.
  ctx.save();
  ctx.translate(268, 352);
  ctx.rotate(-0.72);
  fillRoundedRect(ctx, -16, -118, 32, 132, 12, '#e8eef7');
  fillRoundedRect(ctx, -16, -118, 32, 22, 10, '#b8543f');
  fillRoundedRect(ctx, -16, -62, 32, 18, 6,
    isAltered(altered, 'observatory-telescope-stripe') ? '#f2a541' : '#1f9e8f');
  fillRoundedRect(ctx, -20, 2, 40, 26, 8, '#4a5a78');
  fillCircle(ctx, 0, -118, 15, '#a8e6ff');
  fillCircle(ctx, -5, -123, 5, '#ffffff');
  ctx.restore();
  // Finder scope and counterweight.
  strokeLine(ctx, 300, 300, 338, 252, '#c7d2e4', 9);
  fillCircle(ctx, 252, 378, 13, '#4a5a78');
  // Weathervane star on the dome crown, turning slowly.
  strokeLine(ctx, 168, 300, 168, 268, '#ffd166', 4);
  ctx.save();
  ctx.translate(168, 258);
  ctx.rotate(Math.sin(t * 0.7) * 0.5);
  paintSparkle(ctx, 0, 0, 15, '#ffd166', 1);
  ctx.restore();
  void random;
}

function paintAntennaDish(ctx, altered, t) {
  strokeLine(ctx, 420, 540, 420, 404, '#5d6a82', 10);
  strokeLine(ctx, 420, 500, 388, 540, '#5d6a82', 7);
  strokeLine(ctx, 420, 500, 452, 540, '#5d6a82', 7);
  ctx.save();
  ctx.translate(420, 378);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 30, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.closePath();
  ctx.fillStyle = '#c7d2e4';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 21, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.closePath();
  ctx.fillStyle = '#9fb2cc';
  ctx.fill();
  ctx.restore();
  strokeLine(ctx, 420, 378, 462, 330, '#8f9bb3', 6);
  if (!isAltered(altered, 'observatory-beacon')) {
    const blink = 0.55 + 0.45 * Math.sin(t * 3.2);
    paintGlow(ctx, 466, 326, 30, '#ff8a7a', blink);
    fillCircle(ctx, 466, 326, 8, '#ff6b57');
    fillCircle(ctx, 463, 323, 3, '#ffd9d2');
  } else {
    fillCircle(ctx, 466, 326, 7, '#5d6a82');
  }
  // Signal rings drifting from the dish, identical in both panels.
  for (let ring = 0; ring < 3; ring++) {
    const phase = (t * 0.45 + ring / 3) % 1;
    ctx.beginPath();
    ctx.arc(466, 326, 14 + phase * 44, -1.9, -0.5);
    ctx.strokeStyle = `rgba(168,230,255,${0.5 * (1 - phase)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function paintParkedRocket(ctx, altered, t) {
  // Launch pad and gantry.
  fillRoundedRect(ctx, 496, 526, 96, 16, 5, '#4a5a78');
  strokeLine(ctx, 506, 526, 506, 400, '#5d6a82', 7);
  for (let rung = 0; rung < 5; rung++) {
    strokeLine(ctx, 506, 420 + rung * 24, 528, 420 + rung * 24, '#5d6a82', 4);
  }
  strokeLine(ctx, 506, 412, 532, 412, '#5d6a82', 6);
  // Rocket body, nose cone and fins.
  fillPolygon(ctx, [[528, 526], [528, 430], [544, 372], [560, 430], [560, 526]], '#e8eef7');
  fillPolygon(ctx, [[528, 430], [544, 372], [560, 430]], '#d64550');
  fillPolygon(ctx, [[528, 478], [504, 526], [528, 526]], '#d64550');
  fillPolygon(ctx, [[560, 478], [584, 526], [560, 526]], '#d64550');
  fillRoundedRect(ctx, 528, 492, 32, 12, 5, '#1f9e8f');
  // Porthole; its glass changes colour in the twin.
  fillCircle(ctx, 544, 448, 14, '#8a5228');
  fillCircle(ctx, 544, 448, 11, isAltered(altered, 'observatory-rocket-window') ? '#b388ff' : '#7fd4e8');
  fillCircle(ctx, 540, 444, 4, 'rgba(255,255,255,0.85)');
  paintSparkle(ctx, 544, 476, 8, '#ffd166', 0.95);
  // Idle vapour puffs at the base.
  for (let puff = 0; puff < 4; puff++) {
    const drift = (t * 12 + puff * 17) % 56;
    ctx.globalAlpha = 0.3 * (1 - drift / 56);
    fillCircle(ctx, 544 + (puff % 2 === 0 ? -1 : 1) * drift * 0.7, 532 - drift * 0.24, 9 + drift * 0.24, '#cfd9ee');
  }
  ctx.globalAlpha = 1;
}

function paintPineForest(ctx, altered) {
  const pines = [
    [30, 560, 118, '#1e3a34'], [64, 574, 142, '#26503f'], [368, 566, 104, '#1e3a34'],
    [478, 580, 92, '#26503f'], [588, 566, 126, '#1e3a34'],
  ];
  pines.forEach(([x, baseY, height, color], index) => {
    if (index === 1 && isAltered(altered, 'observatory-pine')) return;
    paintPineTree(ctx, x, baseY, height, color, '#2c1e3a');
  });
  // Snowy sparkle dots on the nearest branches.
  const random = seededRandom(4242);
  for (let i = 0; i < 30; i++) {
    fillCircle(ctx, random() * 600, 470 + random() * 104, 2.2, 'rgba(230,240,255,0.75)');
  }
}

function paintPathLightsAndProps(ctx, t) {
  // Winding path from the dome door with glowing guide lights.
  fillPolygon(ctx, [[200, 540], [238, 540], [286, 600], [150, 600]], '#34255e');
  const lights = [[188, 556], [252, 556], [172, 584], [272, 584]];
  lights.forEach(([x, y], index) => {
    strokeLine(ctx, x, y + 12, x, y, '#5d6a82', 4);
    paintGlow(ctx, x, y - 4, 22, '#ffd98a', 0.5 + 0.2 * Math.sin(t * 2 + index));
    fillCircle(ctx, x, y - 4, 6, '#ffe6a8');
  });
  // Crates, a barrel and a small tripod telescope in the foreground.
  fillRoundedRect(ctx, 338, 548, 40, 34, 5, '#6b4a7a');
  strokeLine(ctx, 338, 565, 378, 565, '#4a3260', 4);
  fillRoundedRect(ctx, 348, 520, 34, 30, 5, '#7d5a8f');
  fillRoundedRect(ctx, 104, 552, 28, 36, 9, '#4f6a8a');
  strokeLine(ctx, 104, 564, 132, 564, '#33465e', 4);
  strokeLine(ctx, 104, 578, 132, 578, '#33465e', 4);
  strokeLine(ctx, 448, 560, 486, 522, '#c7d2e4', 11);
  strokeLine(ctx, 458, 552, 444, 588, '#5d6a82', 5);
  strokeLine(ctx, 466, 546, 478, 588, '#5d6a82', 5);
  fillCircle(ctx, 488, 520, 8, '#a8e6ff');
}
