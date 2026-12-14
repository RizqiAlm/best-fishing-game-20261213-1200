// art-fish.js — spine-based canvas fish; animation = f(t).
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rgb(hex) {
  let h = String(hex || '#7fb7c9').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex, a) => { const c = rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function mix(a, b, k, alpha = 1) {
  const A = rgb(a), B = rgb(b);
  return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')},${alpha})`;
}
const dark = (hex, k, a = 1) => mix(hex, '#06222e', k, a);
const lite = (hex, k, a = 1) => mix(hex, '#ffffff', k, a);
function ell(c, x, y, rx, ry, rot, style) {
  c.fillStyle = style; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill();
}
function poly(c, pts, style, lw) {
  c.strokeStyle = style; c.lineWidth = lw; c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.stroke();
}

// profiles
const BASE = {
  torpedo: { bodyH: 0.33, snout: 0.62, tailFork: 0.82, dorsal: 'low', pectoral: 0.16 },
  deep: { bodyH: 0.57, snout: 0.34, tailFork: 0.46, dorsal: 'tall', pectoral: 0.19 },
  flat: { bodyH: 0.74, snout: 0.24, tailFork: 0.28, dorsal: 'low', pectoral: 0.24 },
  eel: { bodyH: 0.17, snout: 0.52, tailFork: 0.06, dorsal: 'none', pectoral: 0.09 },
  sail: { bodyH: 0.34, snout: 0.92, tailFork: 0.95, dorsal: 'sail', pectoral: 0.17 },
};
const RULES = [
  [/sailfish/, { dorsal: 'sail', bill: 0.24, bodyH: 0.32 }],
  [/marlin|swordfish/, { dorsal: 'tall', bill: 0.3, bodyH: 0.3, snout: 0.95 }],
  [/mahi|dorado/, { forehead: 1, bodyH: 0.42, snout: 0.3, dorsal: 'tall', tailFork: 0.9 }],
  // trevally
  [/trevally|ulua/, { bodyH: 0.47, snout: 0.22, forehead: 0.75, tailFork: 0.88, dorsal: 'low', pectoral: 0.2, scutes: 1, mouth: 0.72, eye: 0.92 }],
  [/barracuda/, { bodyH: 0.21, snout: 1, jaw: 1, tailFork: 0.7, mouth: 0.9 }],
  [/parrot/, { beak: 1, bodyH: 0.5, snout: 0.18, mouth: 0.35 }],
  [/grouper|cod|bass/, { bodyH: 0.5, snout: 0.3, mouth: 1, dorsal: 'tall' }],
  [/shark/, { shark: 1, bodyH: 0.36, snout: 0.7, dorsal: 'tall', pectoral: 0.3, tailFork: 0.85, mouth: 0.85 }],
  [/tuna|bonito|skipjack/, { bodyH: 0.38, tailFork: 0.97, scutes: 0.6, pectoral: 0.13 }],
  [/mackerel|wahoo|kingfish/, { bodyH: 0.26, snout: 0.8, tailFork: 0.92 }],
  [/snapper|emperor|bream|perch/, { bodyH: 0.5, forehead: 0.4, dorsal: 'tall' }],
  [/ray|manta|skate/, { whip: 1, bodyH: 0.62, dorsal: 'none', tailFork: 0 }],
  [/moray|eel|ribbon/, { bodyH: 0.16, mouth: 0.9, jaw: 0.6 }],
];
export function fishProfile(species) {
  const p = { ...(BASE[species.profile] || BASE.torpedo), forehead: 0, jaw: 0, bill: 0,
    beak: 0, mouth: 0.5, shark: 0, scutes: 0, whip: 0, eye: 1 };
  const name = String(species.name || '').toLowerCase();
  for (const [re, props] of RULES) if (re.test(name)) Object.assign(p, props);
  return p;
}
const ST = [0, 0.08, 0.2, 0.35, 0.5, 0.65, 0.78, 0.88, 0.96, 1];
const SHAPES = {
  torpedo: [0.14, 0.2, 0.44, 0.8, 0.97, 1, 0.93, 0.74, 0.44, 0.1],
  deep: [0.16, 0.27, 0.58, 0.92, 1, 1, 0.96, 0.84, 0.58, 0.2],
  flat: [0.06, 0.32, 0.68, 0.92, 1, 1, 0.94, 0.78, 0.48, 0.14],
  eel: [0.1, 0.3, 0.58, 0.82, 0.92, 0.97, 1, 0.96, 0.72, 0.3],
  sail: [0.12, 0.18, 0.4, 0.74, 0.94, 1, 0.91, 0.7, 0.42, 0.08],
};
function stationAt(shape, s) {
  s = clamp(s, 0, 1);
  for (let i = 1; i < ST.length; i++) if (s <= ST[i]) {
    const k = (s - ST[i - 1]) / (ST[i] - ST[i - 1]);
    return lerp(shape[i - 1], shape[i], k * k * (3 - 2 * k));
  }
  return shape[shape.length - 1];
}

export function drawFishSpecies(ctx, species, x, y, len, dir, t, opts = {}) {
  const p = fishProfile(species), leap = clamp(opts.leap || 0, 0, 1), shadow = !!opts.shadow;
  const prof = species.profile, L = len * (p.bill ? 0.82 : 1), H = L * p.bodyH;
  const shape = SHAPES[prof] || SHAPES.torpedo;
  const body = species.body || '#5f9db8', belly = species.belly || '#eef7f4';
  const fin = species.fin || body, pat = species.patternColor || dark(body, 0.45);
  const SH = 'rgba(5,38,54,0.42)';
  // spine
  const sy = (s) => leap * L * 0.2 * (4 * (s - 0.5) ** 2 - 0.34)
    + Math.sin(t * 6.2 - s * 4.4) * L * 0.02 * (1.05 - s) * (1 - leap * 0.5);
  const sx = (s) => (s - 0.5) * L - (p.bill ? L * 0.05 : 0);
  const half = (s, top) => {
    let h = stationAt(shape, s) * H * 0.5;
    const head = clamp((s - 0.68) / 0.32, 0, 1);
    if (top) h *= (1 + p.forehead * 0.34 * Math.exp(-((s - 0.87) ** 2) / 0.008)) * (1 - (p.snout - 0.5) * 0.28 * head);
    else h *= (1 + 0.1 * Math.exp(-((s - 0.55) ** 2) / 0.05)) * (1 - Math.max(0, p.snout - 0.55) * 0.3 * head);
    if (prof === 'eel') h *= 1 + 0.16 * Math.sin(s * 9 - t * 6.2);
    return Math.max(h, H * 0.012);
  };
  const tp = (s) => [sx(s), sy(s) - half(s, true)];
  const bp = (s) => [sx(s), sy(s) + half(s, false)];
  ctx.save(); ctx.translate(x, y); ctx.scale(dir >= 0 ? 1 : -1, 1);
  ctx.rotate(-0.3 * leap + Math.sin(t * 6.2 + 0.6) * 0.02 * (1 - leap));
  ctx.globalAlpha = clamp(opts.alpha == null ? 1 : opts.alpha, 0, 1);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // rayed fin
  function drawFin(base, edge, fillA = 0.8, rayA = 0.4) {
    ctx.beginPath(); ctx.moveTo(base[0], base[1]);
    for (const e of edge) ctx.lineTo(e[0], e[1]);
    ctx.closePath();
    if (shadow) ctx.fillStyle = SH;
    else {
      const g = ctx.createLinearGradient(base[0], base[1], edge[1][0], edge[1][1]);
      g.addColorStop(0, dark(fin, 0.18, fillA)); g.addColorStop(0.65, rgba(fin, fillA));
      g.addColorStop(1, lite(fin, 0.35, fillA * 0.55)); ctx.fillStyle = g;
    }
    ctx.fill();
    if (shadow) return;
    ctx.strokeStyle = dark(fin, 0.3, 0.55); ctx.lineWidth = Math.max(1, L * 0.004); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,90,0.5)'; ctx.lineWidth = Math.max(0.8, L * 0.0022); ctx.stroke();
    ctx.strokeStyle = dark(fin, 0.35, rayA); ctx.lineWidth = Math.max(0.7, L * 0.0022);
    for (const e of edge) {
      ctx.beginPath(); ctx.moveTo(base[0], base[1]);
      ctx.quadraticCurveTo(lerp(base[0], e[0], 0.55), lerp(base[1], e[1], 0.55) - L * 0.006, e[0], e[1]);
      ctx.stroke();
    }
  }

  // Tail.
  const pedX = sx(0.01), pedY = sy(0.01), tailLen = L * (0.17 + p.tailFork * 0.13);
  ctx.save(); ctx.translate(pedX, pedY);
  ctx.rotate(Math.sin(t * 6.2 - 0.9) * (0.09 + leap * 0.06));
  if (p.whip) {
    ctx.strokeStyle = shadow ? SH : dark(body, 0.3, 0.9); ctx.lineWidth = Math.max(1.4, L * 0.008);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-L * 0.3, Math.sin(t * 3) * L * 0.06, -L * 0.52, Math.sin(t * 3 - 1) * L * 0.1);
    ctx.stroke();
  } else if (prof === 'eel') {
    const edge = [];
    for (let i = 0; i <= 6; i++) { const k = i / 6;
      edge.push([-tailLen * 1.5 * k, Math.sin(k * 5 - t * 6.2) * H * 0.34 * (1 - k * 0.55)]); }
    drawFin([L * 0.02, 0], edge, 0.7);
  } else {
    const up = p.shark ? 1.45 : 1, down = p.shark ? 0.62 : 1;
    const spread = H * (0.34 + p.tailFork * 0.42), notch = -tailLen * (1 - p.tailFork * 0.62);
    const edge = [[-tailLen * 0.35, -spread * 0.42 * up], [-tailLen * (p.shark ? 1.25 : 1), -spread * up],
      [notch, -spread * 0.1], [notch * 0.96, spread * 0.08],
      [-tailLen, spread * down], [-tailLen * 0.35, spread * 0.42 * down]];
    if (p.tailFork < 0.25) edge.splice(2, 2, [-tailLen * 1.02, 0]);
    drawFin([L * 0.03, 0], edge, 0.88, 0.34);
  }
  ctx.restore();

  // Dorsal fin.
  if (p.dorsal === 'sail') {
    const edge = [];
    for (let i = 0; i <= 9; i++) {
      const [bx, by] = tp(lerp(0.3, 0.86, i / 9));
      const lift = (Math.sin((i / 9) * Math.PI * 0.92) * H * 1.05 + H * 0.12) * (1 + 0.05 * Math.sin(t * 2.4 + i));
      edge.push([bx - L * 0.02, by - lift]);
    }
    drawFin(tp(0.34), edge, 0.82, 0.5);
  } else if (p.dorsal !== 'none') {
    const s0 = p.shark ? 0.42 : 0.34, s1 = p.shark ? 0.62 : 0.78, edge = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8, [bx, by] = tp(lerp(s0, s1, k));
      let lift = H * (p.dorsal === 'tall' ? 0.52 : 0.3) * Math.sin(Math.PI * (0.12 + k * 0.8));
      if (p.shark) lift = H * 0.62 * (1 - k * 0.75);
      edge.push([bx - L * 0.015 * k, by - lift]);
    }
    drawFin(tp(s0 + 0.04), edge, 0.85);
  }
  if (prof !== 'eel' && !p.whip) {
    const [ax, ay] = bp(0.3), [vx, vy] = bp(0.66);
    drawFin([ax + L * 0.05, ay - H * 0.04],
      [[ax - L * 0.02, ay + H * 0.34], [ax - L * 0.11, ay + H * 0.3], [ax - L * 0.13, ay + H * 0.05]], 0.82);
    drawFin([vx, vy - H * 0.05], [[vx - L * 0.03, vy + H * 0.3], [vx - L * 0.1, vy + H * 0.24]], 0.78);
  }

  const path = new Path2D(), N = 34;
  for (let i = 0; i <= N; i++) { const [px, py] = tp(i / N); i ? path.lineTo(px, py) : path.moveTo(px, py); }
  for (let i = N; i >= 0; i--) { const [px, py] = bp(i / N); path.lineTo(px, py); }
  path.closePath();
  if (shadow) { ctx.fillStyle = SH; ctx.fill(path); ctx.restore(); return; }
  const grad = ctx.createLinearGradient(0, -H * 0.62, 0, H * 0.62);
  grad.addColorStop(0, dark(body, 0.3)); grad.addColorStop(0.3, lite(body, 0.12));
  grad.addColorStop(0.52, lite(body, 0.28)); grad.addColorStop(0.74, mix(body, belly, 0.62));
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad; ctx.fill(path);

  // pattern + scales
  ctx.save(); ctx.clip(path);
  const kind = species.pattern || 'plain';
  if (kind === 'stripes' || kind === 'bands') {
    const wide = kind === 'bands', count = wide ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const s = 0.1 + (i / count) * 0.8, w = L * (wide ? 0.055 : 0.026) * (0.8 + hash(i * 5) * 0.45);
      const cx = sx(s), cy = sy(s);
      ctx.fillStyle = rgba(pat, wide ? 0.62 : 0.5);
      ctx.beginPath(); ctx.moveTo(cx - w, cy - H * 0.62);
      ctx.quadraticCurveTo(cx + w * 0.4, cy, cx - w * 0.5, cy + H * 0.62);
      ctx.lineTo(cx + w * 0.6, cy + H * 0.62);
      ctx.quadraticCurveTo(cx + w * 1.5, cy, cx + w, cy - H * 0.62);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'spots' || kind === 'mottled') {
    const mottled = kind === 'mottled';
    for (let i = 0; i < (mottled ? 34 : 90); i++) {
      const s = 0.05 + hash(i * 3 + 2) * 0.89, yy = (hash(i * 11 + 4) * 2 - 1) * 0.84;
      const cx = sx(s), cy = sy(s) + yy * half(s, yy < 0);
      ctx.fillStyle = rgba(pat, mottled ? 0.2 + hash(i * 29) * 0.26 : 0.34 + hash(i * 23) * 0.34);
      ctx.beginPath();
      if (!mottled) {
        const r = L * (0.008 + hash(i * 17) * 0.016) * (yy < -0.2 ? 1.15 : 0.8);
        ctx.ellipse(cx, cy, r * 1.25, r, 0.3, 0, TAU);
      } else for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU, rr = L * (0.03 + hash(i * 19) * 0.05) * (0.65 + hash(i * 31 + k) * 0.6);
        const px = cx + Math.cos(a) * rr * 1.5, py = cy + Math.sin(a) * rr;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
  } else for (let i = 0; i < 4; i++)
    ell(ctx, sx(0.2 + i * 0.2), sy(0.5) - H * 0.1, L * 0.055, H * 0.55, 0.35,
      `rgba(190,240,255,${0.1 + 0.05 * Math.sin(t * 2 + i * 1.7)})`);
  if (L > 80) {
    const sc = L * 0.045;
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = Math.max(0.8, L * 0.0024);
    for (let row = -6; row <= 6; row++) for (let col = 0; col < 16; col++) {
      const s = 0.08 + col * 0.052, cy = sy(s) + row * sc * 0.72;
      if (Math.abs(cy - sy(s)) > half(s, row < 0) * 0.96) continue;
      ctx.beginPath();
      ctx.arc(sx(s) + (row % 2 ? sc * 0.5 : 0), cy, sc * 0.62, -0.4, Math.PI * 0.75);
      ctx.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const s = .1+hash(i*41+3)*.78, tw = Math.pow(Math.abs(Math.sin(t*2.6+i*2.13)), 6);
      if (tw < .3) continue;
      ell(ctx, sx(s), sy(s)-half(s,true)*(.25+hash(i*43)*.6),
        L*.012*tw+1.5, L*.005*tw+.8, -.3, `rgba(255,226,140,${tw*.9})`);
    }
  }
  const shade = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.15);
  shade.addColorStop(0, dark(body, 0.55, 0.5)); shade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shade; ctx.fillRect(-L * 0.55, -H, L * 1.1, H * 1.2);
  ctx.restore();

  // scutes
  poly(ctx, Array.from({ length: 25 }, (_, i) => {
    const s = lerp(0.04, 0.82, i / 24);
    return [sx(s), sy(s) - half(s, true) * 0.08];
  }), lite(body, 0.55, 0.65), Math.max(1, L * 0.004));
  if (p.scutes) {
    ctx.fillStyle = dark(body, 0.4, 0.85);
    for (let i = 0; i < 7; i++) {
      const s = 0.03 + i * 0.032, px = sx(s), py = sy(s), w = L * 0.016, hh = H * 0.09;
      ctx.beginPath();
      ctx.moveTo(px - w, py - hh); ctx.lineTo(px + w * 0.4, py); ctx.lineTo(px - w, py + hh);
      ctx.closePath(); ctx.fill();
    }
  }
  // Gill plate.
  ctx.strokeStyle = dark(body, 0.45, 0.55); ctx.lineWidth = Math.max(1.2, L * 0.006);
  ctx.beginPath();
  ctx.moveTo(sx(0.79), sy(0.76) - half(0.76, true) * 0.88);
  ctx.quadraticCurveTo(sx(0.715), sy(0.76), sx(0.78), sy(0.76) + half(0.76, false) * 0.9);
  ctx.stroke();
  // pectoral
  const flap = Math.sin(t * 6.2 + 1.4) * 0.22;
  const pecBase = [sx(0.72), sy(0.72) + H * 0.1], pecEdge = [];
  for (let i = 0; i <= 5; i++) {
    const k = i / 5, a = 2.55 + flap + (k - 0.5) * 0.85;
    const rr = L * p.pectoral * (0.55 + 0.45 * Math.sin(k * Math.PI));
    pecEdge.push([pecBase[0] + Math.cos(a) * rr, pecBase[1] - Math.sin(a) * rr]);
  }
  drawFin(pecBase, pecEdge, 0.8, 0.45);

  // mouth
  const noseX = sx(1), noseY = sy(1) - H * 0.02;
  if (p.bill) {
    ctx.fillStyle = dark(body, 0.35, 0.95);
    ctx.beginPath();
    ctx.moveTo(noseX - L * 0.02, noseY - H * 0.045);
    ctx.lineTo(noseX + L * p.bill, noseY - H * 0.01);
    ctx.lineTo(noseX - L * 0.02, noseY + H * 0.05);
    ctx.closePath(); ctx.fill();
  }
  const mouthY = sy(0.97) + H * (p.jaw > 0.7 ? 0.1 : 0.05), mouthX = noseX - L * 0.012;
  const teethRow = (x0, y0, w, h, n) => {
    ctx.fillStyle = 'rgba(255,255,250,0.95)';
    for (let i = 0; i < n; i++) {
      const tx = x0 + (i / n) * w, tw = w / n * 0.8;
      ctx.beginPath();
      ctx.moveTo(tx, y0); ctx.lineTo(tx + tw, y0); ctx.lineTo(tx + tw * 0.5, y0 + h);
      ctx.closePath(); ctx.fill();
    }
  };
  if (p.beak) {
    ell(ctx, mouthX - L * 0.01, mouthY - H * 0.05, L * 0.032, H * 0.11, 0.25, lite(pat, 0.25, 0.95));
    poly(ctx, [[mouthX - L * 0.04, mouthY], [mouthX + L * 0.02, mouthY - H * 0.02]], dark(pat, 0.4, 0.8), Math.max(1, L * 0.004));
  } else if (opts.mouthOpen) {
    const mw = L * (0.045 + p.mouth * 0.05), mh = H * (0.12 + p.mouth * 0.16);
    ell(ctx, mouthX - mw * 0.35, mouthY, mw, mh, 0.15, '#571d24');
    ell(ctx, mouthX - mw * 0.3, mouthY + mh * 0.45, mw * 0.7, mh * 0.42, 0.1, 'rgba(214,96,110,0.85)');
    ctx.strokeStyle = dark(body, 0.5, 0.9); ctx.lineWidth = Math.max(1.4, L * 0.007);
    ctx.beginPath(); ctx.ellipse(mouthX - mw * 0.35, mouthY, mw, mh, 0.15, 0, TAU); ctx.stroke();
    if (p.jaw > 0.4 || p.shark) teethRow(mouthX - mw * 1.15, mouthY - mh * 0.72, mw * 1.7, mh * (p.shark ? 0.5 : 0.38), p.shark ? 7 : 6);
  } else {
    ctx.strokeStyle = dark(body, 0.55, 0.85); ctx.lineWidth = Math.max(1.3, L * 0.006);
    const back = L * (0.05 + p.mouth * 0.075);
    ctx.beginPath(); ctx.moveTo(mouthX, mouthY - H * 0.02);
    ctx.quadraticCurveTo(mouthX - back * 0.55, mouthY + H * (0.05 + p.jaw * 0.05), mouthX - back, mouthY - H * 0.015);
    ctx.stroke();
    if (p.jaw > 0.7) teethRow(mouthX - L * 0.14, mouthY + H * 0.045, L * 0.13, -H * 0.1, 5);
  }

  // eye
  const eyeS = p.snout > 0.8 ? 0.8 : 0.845;
  const eyeX = sx(eyeS), eyeY = sy(eyeS) - half(eyeS, true) * 0.42;
  const eyeR = Math.max(2.2, L * 0.027 * p.eye);
  ell(ctx, eyeX, eyeY, eyeR * 1.45, eyeR * 1.45, 0, dark(body, 0.5, 0.55));
  const iris = ctx.createRadialGradient(eyeX - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.1, eyeX, eyeY, eyeR * 1.25);
  iris.addColorStop(0, lite(pat, 0.55)); iris.addColorStop(0.55, pat); iris.addColorStop(1, dark(pat, 0.45));
  ell(ctx, eyeX, eyeY, eyeR * 1.22, eyeR * 1.22, 0, iris);
  ell(ctx, eyeX + eyeR * 0.12, eyeY, eyeR * 0.72, eyeR * 0.72, 0, '#0a1620');
  ctx.strokeStyle = 'rgba(255,205,90,0.85)'; ctx.lineWidth = Math.max(1, eyeR * 0.16);
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR * 1.22, 0, TAU); ctx.stroke();
  ell(ctx, eyeX - eyeR * 0.28, eyeY - eyeR * 0.34, eyeR * 0.34, eyeR * 0.34, 0, 'rgba(255,255,255,0.98)');
  ell(ctx, eyeX + eyeR * 0.38, eyeY + eyeR * 0.42, eyeR * 0.17, eyeR * 0.17, 0, 'rgba(255,240,200,0.9)');
  ell(ctx, sx(0.93), sy(0.93) - half(0.93, true) * 0.45, Math.max(1, L * 0.005), Math.max(1, L * 0.005), 0, dark(body, 0.5, 0.8));

  // rim light
  const rimPts = Array.from({ length: 25 }, (_, i) => {
    const [px, py] = tp(lerp(0.06, 0.97, i / 24));
    return [px, py + L * 0.004];
  });
  poly(ctx, rimPts, 'rgba(255,196,70,0.75)', Math.max(2.4, L * 0.02));
  poly(ctx, rimPts, 'rgba(255,252,235,0.95)', Math.max(1.4, L * 0.009));
  ctx.strokeStyle = dark(body, 0.5, 0.35); ctx.lineWidth = Math.max(1, L * 0.0035);
  ctx.stroke(path);

  // lure
  if (opts.hookAt) {
    const lx = mouthX + L * 0.015, ly = mouthY + H * 0.04;
    ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = Math.max(1, L * 0.0035);
    ctx.beginPath(); ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + L * 0.14, ly - L * 0.16, lx + L * 0.3, ly - L * 0.34);
    ctx.stroke();
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(0.7 + Math.sin(t * 9) * 0.12);
    const lg = ctx.createLinearGradient(0, -L * 0.02, 0, L * 0.02);
    lg.addColorStop(0, '#e33f4e'); lg.addColorStop(0.45, '#ffd34d'); lg.addColorStop(1, '#f4fbff');
    ell(ctx, 0, 0, L * 0.045, L * 0.016, 0, lg);
    ctx.strokeStyle = 'rgba(220,235,245,0.95)'; ctx.lineWidth = Math.max(1, L * 0.003);
    for (const hx of [-L * 0.025, L * 0.02]) for (const a of [-0.7, 0, 0.7]) {
      ctx.beginPath(); ctx.moveTo(hx, L * 0.012);
      ctx.quadraticCurveTo(hx + Math.sin(a) * L * 0.02, L * 0.04, hx + Math.sin(a) * L * 0.032, L * 0.028);
      ctx.stroke();
    }
    ctx.restore();
  }

  // streaming water
  if (leap > 0.5) {
    const strength = (leap - 0.5) * 2;
    for (let i = 0; i < 42; i++) {
      const s = 0.04 + hash(i * 3 + 8) * 0.92;
      const fall = (hash(i * 13 + 2) + t * (0.55 + hash(i * 7) * 0.5)) % 1;
      const px = sx(s) - fall * L * 0.1 + Math.sin(i * 2.4) * L * 0.01;
      const py = sy(s) + half(s, false) * (0.55 + hash(i * 17) * 0.5) + fall * fall * L * 0.3;
      const r = L * (0.006 + hash(i * 23) * 0.011) * (1 - fall * 0.45);
      ell(ctx, px, py, r * 0.72, r * (1.3 + fall), 0.25, `rgba(225,248,255,${0.85 * strength * (1 - fall * 0.7)})`);
    }
  }
  ctx.restore();
}

// splash
export function drawSplash(ctx, x, y, s, t, n = 26) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.8 + i / 4) % 1, rx = s * (0.4 + phase * 2.1);
    ctx.strokeStyle = `rgba(240,253,255,${0.8 * (1 - phase)})`;
    ctx.lineWidth = Math.max(1, s * 0.09 * (1 - phase * 0.6));
    ctx.beginPath(); ctx.ellipse(0, 0, rx, rx * 0.26, 0, 0, TAU); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const k = i/8-.5, rise = s*(.85-Math.abs(k)*.9)*(.8+.25*Math.sin(t*9+i*1.7));
    ell(ctx, k*s*1.5, -rise*.55, s*.13, rise*.62, k*.7, 'rgba(248,254,255,.88)');
    ell(ctx, k*s*1.72, -rise*1.12, s*.07, s*.1, k*.7, 'rgba(255,255,255,.95)');
  }
  for (let i = 0; i < 20; i++) {
    const a = hash(i * 7 + 3) * TAU, dist = hash(i * 11 + 5) * s * 1.0;
    const r = s * (0.11 + hash(i * 13) * 0.17);
    ell(ctx, Math.cos(a) * dist, Math.sin(a) * dist * 0.26 + Math.sin(t * 7 + i * 1.9) * s * 0.045,
      r, r * 0.55, 0, `rgba(248,254,255,${0.55 + hash(i * 17) * 0.4})`);
  }
  for (let i = 0, count = Math.max(0, Math.floor(n)); i < count; i++) {
    const phase = (t * (0.8 + hash(i * 3) * 0.55) + hash(i * 19 + 1)) % 1;
    const ang = -Math.PI / 2 + (hash(i * 23 + 2) - 0.5) * 2.1;
    const speed = s * (2.0 + hash(i * 29) * 2.2);
    const px = Math.cos(ang) * speed * phase;
    const py = Math.sin(ang) * speed * phase + s * 3.4 * phase * phase;
    if (py > s * 0.12 && phase > 0.55) continue;
    const r = s * (0.035 + hash(i * 31) * 0.05) * (1 - phase * 0.4);
    ell(ctx, px, py, r * 0.75, r * 1.35, ang + Math.PI / 2, `rgba(232,250,255,${0.92 * (1 - phase * 0.45)})`);
    ell(ctx, px - r * 0.25, py - r * 0.4, r * 0.32, r * 0.32, 0, 'rgba(255,255,255,0.9)');
  }
  ctx.restore();
}
