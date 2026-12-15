// Shared canvas painters for the three Twin Tides scenes.
// Every scene is drawn twice from the same code: once plain (picture A) and
// once with its difference ids switched on (picture B). Animation time `t`
// is identical for both panels, so living details never hide a difference.

/** Deterministic pseudo-random generator so both panels scatter identically. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** True when this difference is switched on in the panel being painted. */
export function isAltered(altered, differenceId) {
  return altered.has(differenceId);
}

export function fillCircle(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function fillEllipse(ctx, x, y, radiusX, radiusY, color, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

export function fillPolygon(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width, dash = null) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash ?? []);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** Vertical sky gradient filling the whole 600x600 panel. */
export function paintSkyGradient(ctx, stops) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 600);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, 600);
}

/** Twinkling star field; twinkle phase depends only on index and time. */
export function paintStarField(ctx, seed, count, maxY, t, colors = ['#ffffff', '#ffe9b8', '#bcd8ff']) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = random() * 600;
    const y = random() * maxY;
    const radius = 0.8 + random() * 1.9;
    const color = colors[Math.floor(random() * colors.length)];
    const twinkle = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
    ctx.globalAlpha = twinkle;
    fillCircle(ctx, x, y, radius, color);
    if (radius > 2.2) paintSparkle(ctx, x, y, radius * 3.4, color, twinkle * 0.8);
  }
  ctx.globalAlpha = 1;
}

/** Four-point sparkle star. */
export function paintSparkle(ctx, x, y, size, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Soft radial glow disc, used for lamps, moons and lanterns. */
export function paintGlow(ctx, x, y, radius, color, alpha = 0.5) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Puffy storybook cloud from overlapping ellipses. */
export function paintCloud(ctx, x, y, scale, color, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  fillEllipse(ctx, x, y, 46 * scale, 17 * scale, color);
  fillEllipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, color);
  fillEllipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, color);
  fillEllipse(ctx, x + 4 * scale, y - 11 * scale, 28 * scale, 15 * scale, color);
  ctx.restore();
}

/** Distant bird: two curved wings, flap offset shared by both panels. */
export function paintBird(ctx, x, y, scale, color, flap = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  const lift = Math.sin(flap) * 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, y - lift);
  ctx.quadraticCurveTo(x - 5 * scale, y + 4 * scale, x, y);
  ctx.quadraticCurveTo(x + 5 * scale, y + 4 * scale, x + 13 * scale, y - lift);
  ctx.stroke();
  ctx.restore();
}

/** Pine tree with layered branches and a trunk. */
export function paintPineTree(ctx, x, baseY, height, color, trunkColor = '#4a3220') {
  fillRoundedRect(ctx, x - 4, baseY - height * 0.16, 8, height * 0.16, 3, trunkColor);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const tierY = baseY - height * 0.12 - i * height * 0.2;
    const halfWidth = height * 0.34 * (1 - i * 0.18);
    fillPolygon(ctx, [
      [x - halfWidth, tierY],
      [x + halfWidth, tierY],
      [x, tierY - height * 0.34],
    ], color);
  }
}

/** Round paper lantern with ribs and a tassel. */
export function paintLantern(ctx, x, y, radius, color, glowColor = '#ffd98a') {
  paintGlow(ctx, x, y, radius * 2.6, glowColor, 0.45);
  fillEllipse(ctx, x, y, radius, radius * 0.86, color);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,40,10,0.45)';
  ctx.lineWidth = 1.4;
  for (const offset of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, radius * Math.abs(offset || 0.12), radius * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundedRect(ctx, x - radius * 0.4, y - radius * 0.98, radius * 0.8, 5, 2, '#7a4a1e');
  strokeLine(ctx, x, y + radius * 0.86, x, y + radius * 1.35, '#c94f3d', 2.4);
}

/** Toothed gear; rotation is a pure function of time, identical per panel. */
export function paintGear(ctx, x, y, radius, teeth, color, hubColor, rotation = 0, missingTooth = -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    if (i === missingTooth) continue;
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-radius * 0.13, -radius * 1.16, radius * 0.26, radius * 0.34);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = hubColor;
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    fillCircle(ctx, Math.cos(angle) * radius * 0.4, Math.sin(angle) * radius * 0.4, radius * 0.13, color);
  }
  fillCircle(ctx, 0, 0, radius * 0.2, color);
  ctx.restore();
}

/** Wavy water rows: short arcs whose phase slides with time. */
export function paintWaveRows(ctx, topY, bottomY, t, colors, seed = 7) {
  const random = seededRandom(seed);
  const rows = Math.floor((bottomY - topY) / 26);
  for (let row = 0; row < rows; row++) {
    const y = topY + 14 + row * 26;
    const drift = Math.sin(t * 0.9 + row * 1.3) * 7;
    ctx.strokeStyle = colors[row % colors.length];
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let x = -10; x < 600; x += 54) {
      const jitter = random() * 18;
      ctx.globalAlpha = 0.35 + random() * 0.4;
      ctx.beginPath();
      ctx.arc(x + jitter + drift, y, 15, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** Broken vertical light reflection shimmering on water. */
export function paintWaterReflection(ctx, x, topY, length, width, color, t, seed = 3) {
  const random = seededRandom(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let y = topY; y < topY + length; y += 11) {
    const wobble = Math.sin(t * 2.4 + y * 0.22) * 5;
    const segmentWidth = width * (0.45 + random() * 0.75) * (1 - (y - topY) / (length * 1.7));
    ctx.globalAlpha = 0.5 * (1 - (y - topY) / length) + 0.08;
    fillRoundedRect(ctx, x + wobble - segmentWidth / 2, y, segmentWidth, 4.4, 2.2, color);
  }
  ctx.restore();
}
