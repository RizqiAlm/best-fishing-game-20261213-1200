// ARUS DAWN — HUD drawn in the sky band and the bottom dock, never over
// the water where the fish are. Panels are warm cream with indigo ink so
// they read at contact-sheet size against the turquoise lagoon.

export const INK = '#173a4d';
export const CREAM = '#fff6e3';
export const CORAL = '#ff6b4a';
export const GOLD = '#ffb703';
export const TEAL = '#0e7c86';

export function panel(ctx, x, y, w, h, r = 14, fill = 'rgba(255,246,227,0.94)') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(23,58,77,0.55)';
  ctx.stroke();
}

export function chip(ctx, x, y, text, fill = CORAL, fg = '#ffffff', size = 17) {
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.beginPath();
  ctx.roundRect(x, y, w, size + 15, (size + 15) / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + (size + 15) / 2 + 1);
  return w;
}

export function label(ctx, text, x, y, size = 16, color = INK, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function bigTitle(ctx, text, x, y, size, fill = CREAM, stroke = INK) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size / 9);
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// Sun-path dial: four stops Dawn/Noon/Dusk/Night, current one lit.
export function drawTimeDial(ctx, x, y, r, timeIdx, names, labels = true) {
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI, 0);
  ctx.strokeStyle = 'rgba(23,58,77,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI + (i / 3) * Math.PI;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    ctx.beginPath();
    ctx.arc(px, py, i === timeIdx ? 10 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i === timeIdx ? GOLD : 'rgba(255,246,227,0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    if (labels) {
      label(ctx, names[i], x + Math.cos(a) * (r + 20), y + Math.sin(a) * (r + 20) + 6,
        12, INK, 'center', 800);
    }
  }
}

// Top sky band: day, spot, time dial, coins, catch counter, contracts.
export function drawTopBand(ctx, W, s) {
  panel(ctx, 14, 12, W - 28, 74, 16, 'rgba(255,246,227,0.88)');
  label(ctx, `DAY ${s.day}`, 36, 38, 24, INK, 'left', 900);
  label(ctx, s.spotName, 36, 66, 16, TEAL, 'left', 800);
  drawTimeDial(ctx, 330, 68, 30, s.timeIdx, s.timeNames, false);
  label(ctx, s.timeName.toUpperCase(), 330, 30, 15, CORAL, 'center', 900);
  // coin purse
  ctx.beginPath();
  ctx.arc(W - 392, 49, 17, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#b97e04';
  ctx.stroke();
  label(ctx, '◉', W - 392, 50, 17, '#8a5d02', 'center', 900);
  label(ctx, `${s.coins}`, W - 366, 49, 25, INK, 'left', 900);
  // catch counter with a little fish glyph
  label(ctx, '🐟', W - 262, 49, 24, INK, 'center');
  label(ctx, `${s.caught} caught`, W - 238, 49, 20, INK, 'left', 900);
  label(ctx, `📜 ${s.contractsDone}/${s.contractsTotal}`, W - 36, 49, 19, INK, 'right', 900);
}

// Bottom dock strip: content stats left, controls hint right.
export function drawFooter(ctx, W, H, stats, hint) {
  ctx.fillStyle = 'rgba(11,59,77,0.88)';
  ctx.fillRect(0, H - 44, W, 44);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, H - 44, W, 3);
  label(ctx, stats, 22, H - 21, 19, CREAM, 'left', 900);
  label(ctx, hint, W - 22, H - 21, 15, 'rgba(255,246,227,0.85)', 'right', 700);
}

// Vertical TENSION meter: green safe zone, gold strain, red snap zone.
export function drawTensionMeter(ctx, x, y, h, value) {
  const w = 34;
  panel(ctx, x - 18, y - 40, w + 36, h + 66, 14, 'rgba(255,246,227,0.92)');
  label(ctx, 'TENSION', x + w / 2, y - 22, 14, INK, 'center', 900);
  const zones = [
    [0.0, 0.55, '#2ec4b6'],
    [0.55, 0.8, '#ffd166'],
    [0.8, 1.0, '#ef476f'],
  ];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y + h * (1 - b), w, h * (b - a));
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  const v = Math.max(0, Math.min(1.15, value));
  const my = y + h * (1 - Math.min(1, v));
  ctx.beginPath();
  ctx.moveTo(x - 8, my);
  ctx.lineTo(x + w + 8, my);
  ctx.lineWidth = 5;
  ctx.strokeStyle = v > 0.8 ? '#c9184a' : INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, my, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = v > 0.8 ? '#c9184a' : INK;
  ctx.stroke();
  label(ctx, v > 0.8 ? 'SNAP!' : v > 0.55 ? 'STRAIN' : 'SAFE', x + w / 2, y + h + 16, 13,
    v > 0.8 ? '#c9184a' : TEAL, 'center', 900);
}

// Cast power arc meter near the boat.
export function drawPowerMeter(ctx, x, y, power) {
  panel(ctx, x - 10, y - 34, 220, 62, 12, 'rgba(255,246,227,0.92)');
  label(ctx, 'CAST POWER', x + 100, y - 16, 14, INK, 'center', 900);
  ctx.fillStyle = 'rgba(23,58,77,0.18)';
  ctx.fillRect(x, y, 200, 16);
  const g = ctx.createLinearGradient(x, 0, x + 200, 0);
  g.addColorStop(0, '#2ec4b6');
  g.addColorStop(0.6, '#ffd166');
  g.addColorStop(1, '#ef476f');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, 200 * Math.max(0, Math.min(1, power)), 16);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 200, 16);
}

// Big moment banner across the sky: PERFECT HOOK! / species + kg.
export function drawCatchBanner(ctx, W, text, sub, scale = 1) {
  const y = 138;
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.02);
  bigTitle(ctx, text, 0, 0, 54, GOLD, INK);
  if (sub) bigTitle(ctx, sub, 0, 48, 34, '#ffffff', INK);
  ctx.restore();
}

// Small floating message pill centered in the sky.
export function drawMessage(ctx, W, text, fill = INK) {
  ctx.font = '800 21px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, W / 2 - w / 2, 100, w, 42, 21, 'rgba(255,246,227,0.95)');
  label(ctx, text, W / 2, 122, 21, fill, 'center', 800);
}
