// Scene 2: Clockwork Garden. A dawn garden of gears, mechanical flowers
// and a clock tower; eight details disagree between the twin paintings.
import {
  fillCircle, fillEllipse, fillPolygon, fillRoundedRect, isAltered,
  paintBird, paintCloud, paintGear, paintGlow, paintSkyGradient,
  seededRandom, strokeLine,
} from './paint-helpers.js';

export function paintClockworkGarden(ctx, altered, t) {
  paintSkyGradient(ctx, [[0, '#7ec3e8'], [0.4, '#bfe3c8'], [0.68, '#8fce7e'], [1, '#5d9c59']]);
  paintGearSun(ctx, altered, t);
  paintCloud(ctx, 300, 66, 0.8, '#ffffff', 0.9);
  paintCloud(ctx, 512, 96, 0.66, '#ffffff', 0.85);
  paintCloud(ctx, 196, 128, 0.55, '#fdf6e3', 0.8);
  paintBird(ctx, 408, 72, 0.8, '#3d5a73', t * 3);
  paintBird(ctx, 446, 96, 0.65, '#3d5a73', t * 3 + 2);
  paintGardenHedges(ctx);
  paintGardenTrees(ctx, altered);
  paintFloatingGears(ctx, altered, t);
  paintClockTower(ctx, altered, t);
  paintGardenPath(ctx);
  paintPicketFence(ctx, altered);
  paintMechanicalFlowers(ctx, altered, t);
  paintPerchedButterfly(ctx, altered, t);
  paintGardenProps(ctx);
}

function paintGearSun(ctx, altered, t) {
  const cx = 118;
  const cy = 110;
  paintGlow(ctx, cx, cy, 104, '#ffe9a8', 0.65);
  // Static sun rays; the twin sun is missing its upper-right ray.
  for (let ray = 0; ray < 12; ray++) {
    if (ray === 1 && isAltered(altered, 'garden-sun-ray')) continue;
    const angle = (ray / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = 46;
    const outer = ray % 2 === 0 ? 72 : 62;
    const spread = 0.13;
    fillPolygon(ctx, [
      [cx + Math.cos(angle - spread) * inner, cy + Math.sin(angle - spread) * inner],
      [cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer],
      [cx + Math.cos(angle + spread) * inner, cy + Math.sin(angle + spread) * inner],
    ], '#f7b733');
  }
  paintGear(ctx, cx, cy, 40, 12, '#f9c74f', '#f2a541', t * 0.25);
  fillCircle(ctx, cx - 13, cy - 5, 4.5, '#7a4a1e');
  fillCircle(ctx, cx + 13, cy - 5, 4.5, '#7a4a1e');
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 15, Math.PI * 0.18, Math.PI * 0.82);
  ctx.strokeStyle = '#7a4a1e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  fillCircle(ctx, cx - 24, cy + 9, 6, 'rgba(244,114,182,0.55)');
  fillCircle(ctx, cx + 24, cy + 9, 6, 'rgba(244,114,182,0.55)');
}

function paintGardenHedges(ctx) {
  fillEllipse(ctx, 90, 452, 190, 74, '#4e8f57');
  fillEllipse(ctx, 520, 446, 200, 82, '#47854f');
  fillEllipse(ctx, 310, 470, 230, 66, '#579c60');
  const random = seededRandom(77);
  for (let i = 0; i < 90; i++) {
    const x = random() * 600;
    const y = 404 + random() * 86;
    fillCircle(ctx, x, y, 2.4 + random() * 3.4, ['#6fbf73', '#3f7d49', '#a7d97c'][i % 3]);
  }
  for (let i = 0; i < 26; i++) {
    const x = random() * 600;
    const y = 418 + random() * 66;
    fillCircle(ctx, x, y, 3.6, ['#ff8fab', '#ffd166', '#ffffff'][i % 3]);
  }
}

function paintGardenTrees(ctx, altered) {
  // Left tree with brass gear-fruit; one fruit is gone in the twin.
  fillRoundedRect(ctx, 88, 356, 17, 128, 7, '#6b4630');
  strokeLine(ctx, 96, 392, 58, 338, '#6b4630', 11);
  strokeLine(ctx, 96, 384, 138, 330, '#6b4630', 11);
  for (const [x, y, r] of [[96, 292, 66], [48, 326, 44], [146, 324, 46], [96, 244, 44]]) {
    fillCircle(ctx, x, y, r, '#3f7d49');
  }
  for (const [x, y, r] of [[78, 272, 40], [124, 300, 36], [58, 318, 28]]) {
    fillCircle(ctx, x, y, r, '#579c60');
  }
  const fruits = [[72, 272], [122, 258], [140, 318], [56, 330], [102, 316]];
  fruits.forEach(([x, y], index) => {
    if (index === 0 && isAltered(altered, 'garden-fruit')) return;
    paintGear(ctx, x, y, 13, 8, '#e0a458', '#b97e35', index * 0.7);
  });
  // Right tree, rounder and hung with red clockwork apples.
  fillRoundedRect(ctx, 508, 372, 17, 116, 7, '#6b4630');
  strokeLine(ctx, 516, 404, 472, 352, '#6b4630', 11);
  strokeLine(ctx, 516, 398, 556, 348, '#6b4630', 11);
  for (const [x, y, r] of [[516, 314, 62], [468, 346, 42], [562, 344, 44], [516, 268, 42]]) {
    fillCircle(ctx, x, y, r, '#47854f');
  }
  for (const [x, y, r] of [[492, 296, 36], [542, 322, 34]]) fillCircle(ctx, x, y, r, '#63ab68');
  for (const [x, y] of [[486, 300], [536, 282], [556, 340], [500, 350]]) {
    fillCircle(ctx, x, y, 10, '#e4572e');
    fillCircle(ctx, x - 3, y - 3, 3.4, '#ffb59e');
    strokeLine(ctx, x, y - 10, x + 3, y - 17, '#4a3220', 3);
  }
}

function paintFloatingGears(ctx, altered, t) {
  const bigGearColor = isAltered(altered, 'garden-gear') ? '#1f9e8f' : '#c97b3f';
  paintGear(ctx, 196, 196, 42, 10, bigGearColor, '#8a5228', t * 0.5);
  paintGear(ctx, 452, 186, 36, 9, '#d9a441', '#a87a28', -t * 0.6);
  paintGear(ctx, 214, 330, 25, 8, '#8f9bb3', '#5d6a82', -t * 0.8);
  paintGear(ctx, 408, 316, 23, 8, '#c97b3f', '#8a5228', t * 0.9);
  paintGear(ctx, 506, 120, 19, 8, '#8f9bb3', '#5d6a82', t * 1.1);
  paintGear(ctx, 206, 78, 15, 8, '#d9a441', '#a87a28', -t * 1.2);
}

function paintClockTower(ctx, altered, t) {
  // Stone body with brick courses.
  fillRoundedRect(ctx, 266, 206, 88, 248, 8, '#b8a88f');
  ctx.save();
  ctx.strokeStyle = 'rgba(90,72,50,0.35)';
  ctx.lineWidth = 2;
  for (let y = 232; y < 448; y += 24) strokeLine(ctx, 270, y, 350, y, 'rgba(90,72,50,0.35)', 2);
  ctx.restore();
  fillRoundedRect(ctx, 258, 196, 104, 18, 6, '#8a7a5f');
  // Belfry and spire.
  fillRoundedRect(ctx, 276, 128, 68, 76, 8, '#cbbc9e');
  fillPolygon(ctx, [[266, 134], [354, 134], [310, 66]], '#b8543f');
  strokeLine(ctx, 310, 66, 310, 44, '#8a5228', 5);
  fillPolygon(ctx, [[310, 44], [338, 51], [310, 60]], '#1f9e8f');
  // Clock face; the centre jewel changes colour in the twin.
  paintGlow(ctx, 310, 166, 66, '#fff3cf', 0.5);
  fillCircle(ctx, 310, 166, 47, '#8a5228');
  fillCircle(ctx, 310, 166, 41, '#fdf6e3');
  for (let mark = 0; mark < 12; mark++) {
    const angle = (mark / 12) * Math.PI * 2;
    const inner = mark % 3 === 0 ? 30 : 34;
    strokeLine(ctx,
      310 + Math.cos(angle) * inner, 166 + Math.sin(angle) * inner,
      310 + Math.cos(angle) * 38, 166 + Math.sin(angle) * 38, '#5d4a2f', mark % 3 === 0 ? 4.4 : 2.6);
  }
  const minuteAngle = -Math.PI / 2 + t * 0.5;
  const hourAngle = -Math.PI / 2 + 2.1 + t * 0.04;
  strokeLine(ctx, 310, 166, 310 + Math.cos(hourAngle) * 22, 166 + Math.sin(hourAngle) * 22, '#3d2c1c', 7);
  strokeLine(ctx, 310, 166, 310 + Math.cos(minuteAngle) * 33, 166 + Math.sin(minuteAngle) * 33, '#3d2c1c', 5);
  fillCircle(ctx, 310, 166, 9, isAltered(altered, 'garden-clock-jewel') ? '#1f9e8f' : '#d64550');
  fillCircle(ctx, 307, 163, 3, 'rgba(255,255,255,0.8)');
  // Arched window; lit in one painting, dark in the other.
  const windowDark = isAltered(altered, 'garden-window');
  fillRoundedRect(ctx, 292, 282, 36, 54, 17, windowDark ? '#2c3e52' : '#ffd166');
  ctx.strokeStyle = '#8a7a5f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(292, 282, 36, 54, 17);
  ctx.stroke();
  strokeLine(ctx, 310, 284, 310, 334, 'rgba(90,72,50,0.7)', 3);
  // Ivy climbing the tower and the arched door.
  const random = seededRandom(99);
  for (let i = 0; i < 34; i++) {
    const x = 270 + random() * 26 + (i % 3) * 6;
    const y = 448 - random() * 210;
    fillCircle(ctx, x, y, 5 + random() * 6, ['#4e8f57', '#63ab68', '#3f7d49'][i % 3]);
  }
  fillRoundedRect(ctx, 288, 386, 44, 68, 20, '#5d3d26');
  strokeLine(ctx, 310, 392, 310, 452, '#3d2817', 4);
  fillCircle(ctx, 322, 424, 4, '#ffd166');
  fillRoundedRect(ctx, 280, 450, 60, 10, 4, '#8a7a5f');
}

function paintGardenPath(ctx) {
  fillPolygon(ctx, [[284, 460], [336, 460], [386, 600], [234, 600]], '#e3d3ae');
  const random = seededRandom(55);
  for (let i = 0; i < 26; i++) {
    const y = 470 + random() * 124;
    const spread = 24 + (y - 460) * 0.36;
    const x = 310 + (random() - 0.5) * spread * 2;
    fillEllipse(ctx, x, y, 9 + random() * 10, 4.5 + random() * 4, '#cbb98f');
  }
  // Stepping stones across the lawn.
  for (const [x, y] of [[150, 486], [196, 508], [448, 492], [402, 516]]) {
    fillEllipse(ctx, x, y, 24, 9, '#b8a88f');
    fillEllipse(ctx, x, y - 3, 20, 7, '#cbbc9e');
  }
}

function paintPicketFence(ctx, altered) {
  strokeLine(ctx, 0, 538, 600, 538, '#a87a4f', 7);
  strokeLine(ctx, 0, 566, 600, 566, '#a87a4f', 7);
  for (let x = 14; x < 600; x += 34) {
    if (x >= 252 && x < 360) continue; // the garden gate gap over the path
    if (x === 524 && isAltered(altered, 'garden-picket')) continue;
    fillPolygon(ctx, [[x, 582], [x, 524], [x + 9, 512], [x + 18, 524], [x + 18, 582]], '#f3ead8');
    strokeLine(ctx, x + 9, 522, x + 9, 578, 'rgba(140,110,70,0.4)', 2.4);
  }
  // Gate posts with brass ball tops.
  for (const postX of [252, 356]) {
    fillRoundedRect(ctx, postX, 508, 16, 78, 5, '#c9a86a');
    fillCircle(ctx, postX + 8, 502, 10, '#d9a441');
  }
}

function paintMechanicalFlowers(ctx, altered, t) {
  const flowers = [
    { x: 52, y: 548, size: 21, petal: '#ff8fab', center: '#ffd166' },
    { x: 92, y: 512, size: 27, petal: '#c77dff', center: '#ffd166', hero: true },
    { x: 140, y: 560, size: 19, petal: '#ff9e57', center: '#7a4a1e' },
    { x: 188, y: 528, size: 17, petal: '#ffffff', center: '#f2a541' },
    { x: 226, y: 572, size: 20, petal: '#ff6b8a', center: '#ffd166' },
    { x: 398, y: 560, size: 19, petal: '#7fd4e8', center: '#ffd166' },
    { x: 438, y: 524, size: 17, petal: '#ffd166', center: '#b8543f' },
    { x: 472, y: 416, size: 30, petal: '#ff8fab', center: '#ffd166', tall: true },
    { x: 548, y: 566, size: 21, petal: '#c77dff', center: '#ffffff' },
    { x: 578, y: 528, size: 17, petal: '#ff9e57', center: '#7a4a1e' },
  ];
  flowers.forEach((flower, index) => {
    const sway = Math.sin(t * 1.6 + index * 1.4) * 3;
    const headX = flower.x + sway;
    const groundY = flower.tall ? 540 : 596;
    ctx.beginPath();
    ctx.moveTo(flower.x, groundY);
    ctx.quadraticCurveTo(flower.x + sway * 0.4, (flower.y + groundY) / 2, headX, flower.y + flower.size * 0.5);
    ctx.strokeStyle = '#3f7d49';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    fillEllipse(ctx, flower.x - 12, (flower.y + groundY) / 2 + 16, 14, 6, '#579c60', -0.6);
    fillEllipse(ctx, flower.x + 12, (flower.y + groundY) / 2 + 34, 14, 6, '#4e8f57', 0.6);
    // Petals: alternating round petals and small brass gears.
    for (let petal = 0; petal < 8; petal++) {
      const angle = (petal / 8) * Math.PI * 2 + index;
      const px = headX + Math.cos(angle) * flower.size * 0.78;
      const py = flower.y + Math.sin(angle) * flower.size * 0.78;
      fillCircle(ctx, px, py, flower.size * 0.46, flower.petal);
    }
    const centerColor = flower.hero && isAltered(altered, 'garden-flower-center')
      ? '#1f9e8f' : flower.center;
    paintGear(ctx, headX, flower.y, flower.size * 0.52, 9, centerColor, '#b97e35', t * 0.7 + index);
  });
  // Grass tufts and tiny wildflowers filling the lawn.
  const random = seededRandom(123);
  for (let i = 0; i < 70; i++) {
    const x = random() * 600;
    const y = 486 + random() * 108;
    strokeLine(ctx, x, y, x - 4, y - 13 - random() * 8, '#4e8f57', 3);
    strokeLine(ctx, x, y, x + 4, y - 11 - random() * 8, '#63ab68', 3);
    if (i % 4 === 0) fillCircle(ctx, x, y - 16, 3.6, ['#ffffff', '#ffd166', '#ff8fab'][i % 3]);
  }
}

function paintPerchedButterfly(ctx, altered, t) {
  const flap = 0.72 + Math.abs(Math.sin(t * 2.6)) * 0.28;
  ctx.save();
  ctx.translate(472, 378);
  ctx.rotate(-0.18);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * flap, 1);
    fillEllipse(ctx, 22, -13, 24, 15, '#7b61c9', -0.5);
    fillEllipse(ctx, 18, 13, 19, 12, '#9d7fe0', 0.55);
    fillCircle(ctx, 30, -18, 6, '#ffd166');
    if (!(side === 1 && isAltered(altered, 'garden-butterfly-spot'))) {
      fillCircle(ctx, 17, -8, 4.6, '#ffffff');
    }
    fillCircle(ctx, 22, 14, 4, '#ff8fab');
    ctx.restore();
  }
  fillEllipse(ctx, 0, 0, 6, 21, '#3d2c4e');
  fillCircle(ctx, 0, -23, 7, '#3d2c4e');
  ctx.beginPath();
  ctx.moveTo(-3, -28);
  ctx.quadraticCurveTo(-16, -44, -24, -42);
  ctx.moveTo(3, -28);
  ctx.quadraticCurveTo(16, -44, 24, -42);
  ctx.strokeStyle = '#3d2c4e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  fillCircle(ctx, -24, -42, 4, '#ffd166');
  fillCircle(ctx, 24, -42, 4, '#ffd166');
  ctx.restore();
}

function paintGardenProps(ctx) {
  // Watering can resting by the left flower bed.
  ctx.save();
  ctx.translate(176, 566);
  fillRoundedRect(ctx, -24, -16, 48, 34, 8, '#4f8f9e');
  fillPolygon(ctx, [[-24, -6], [-52, -26], [-44, -34], [-20, -16]], '#3d7282');
  fillEllipse(ctx, -48, -30, 10, 6, '#5da5b5', -0.7);
  ctx.beginPath();
  ctx.arc(26, 0, 16, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#3d7282';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
  // Birdhouse on a pole at the right edge.
  strokeLine(ctx, 562, 470, 562, 404, '#6b4630', 7);
  fillRoundedRect(ctx, 538, 356, 48, 50, 6, '#b8543f');
  fillPolygon(ctx, [[532, 360], [592, 360], [562, 330]], '#7a3b2e');
  fillCircle(ctx, 562, 380, 11, '#3d2817');
  strokeLine(ctx, 550, 398, 574, 398, '#6b4630', 5);
  fillCircle(ctx, 562, 388, 6, '#7fd4e8');
  // Mushrooms and a stone lantern near the path.
  for (const [x, y, s] of [[116, 584, 1], [488, 588, 0.8], [238, 548, 0.7]]) {
    fillRoundedRect(ctx, x - 5 * s, y - 14 * s, 10 * s, 15 * s, 4, '#f3ead8');
    ctx.beginPath();
    ctx.arc(x, y - 13 * s, 15 * s, Math.PI, 0);
    ctx.fillStyle = '#d64550';
    ctx.fill();
    fillCircle(ctx, x - 6 * s, y - 20 * s, 3 * s, '#ffffff');
    fillCircle(ctx, x + 5 * s, y - 16 * s, 2.4 * s, '#ffffff');
  }
  fillRoundedRect(ctx, 372, 512, 26, 34, 5, '#9aa5b5');
  fillRoundedRect(ctx, 378, 522, 14, 16, 4, '#ffd166');
  fillPolygon(ctx, [[366, 514], [404, 514], [385, 496]], '#7c8798');
}
