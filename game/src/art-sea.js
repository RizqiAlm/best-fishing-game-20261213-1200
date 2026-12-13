// art-sea.js — lingkungan ARUS DAWN: langit, gunung, air, pita arus, ciri spot.
// Canvas 2D murni, deterministik (hash indeks), animasi dari t (detik).
// Palet terang: turquoise/cyan, pasir krem, koral, indigo, emas.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hs = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rg = (r, g, b, a) => `rgba(${r|0},${g|0},${b|0},${a})`;
function E(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function P(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function L(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function Q(c, x1, y1, cx, cy, x2, y2) { c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); }
function pal(spot) { const p = (spot && spot.palette) || {};
  return { seaTop: p.seaTop || '#2fd4c4', seaBot: p.seaBot || '#0b6e8c',
    sand: p.sand || '#f6e3b4', accent: p.accent || '#ff6b4a', leaf: p.leaf || '#1e8a5a' }; }
function tim(time) { const m = time || {};
  return { skyTop: m.skyTop || '#7fd8f7', skyBot: m.skyBot || '#fff3cf',
    sunX: m.sunX ?? 0.72, sunY: m.sunY ?? 0.34, sunR: m.sunR ?? 46,
    sunColor: m.sunColor || '#ffd94d', starAlpha: m.starAlpha ?? 0 }; }

/* Langit: gradien, matahari+glow, awan berlapis, camar, bintang */
function cloud(c, x, y, s, alpha) {
  const puffs = [[0,0,62,26],[-46,8,44,20],[48,9,48,21],[-18,-16,40,24],[24,-14,36,22]];
  c.globalAlpha = alpha; c.fillStyle = '#b9d9ea';
  for (const [dx,dy,rx,ry] of puffs) E(c, x+dx*s, y+(dy+9)*s, rx*s, ry*s*0.82);
  c.fillStyle = '#fff';
  for (const [dx,dy,rx,ry] of puffs) E(c, x+dx*s, y+dy*s, rx*s, ry*s);
  c.fillStyle = '#fffdf4';
  for (const [dx,dy,rx,ry] of puffs.slice(3)) E(c, x+dx*s-6*s, y+dy*s-6*s, rx*s*0.62, ry*s*0.6);
  c.globalAlpha = 1;
}
export function drawSky(ctx, W, H, spot, time, t) {
  const c = ctx, m = tim(time), hz = 430;
  const g = c.createLinearGradient(0, 0, 0, hz + 40);
  g.addColorStop(0, m.skyTop); g.addColorStop(0.62, m.skyBot); g.addColorStop(1, '#fff8e2');
  c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
  if (m.starAlpha > 0) for (let i = 0; i < 130; i++) {
    const x = hs(i*3+1)*W, y = hs(i*3+2)*hz*0.82, r = 0.8 + hs(i*7)*1.7;
    const tw = 0.55 + 0.45*Math.sin(t*(1.4+hs(i)*2) + i*1.7);
    c.fillStyle = rg(255,252,235, m.starAlpha*tw*(1-y/hz*0.55));
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  const sx = m.sunX*W, sy = m.sunY*hz, sr = m.sunR;
  const glow = c.createRadialGradient(sx, sy, sr*0.4, sx, sy, sr*6.2);
  glow.addColorStop(0, rg(255,224,130,0.55)); glow.addColorStop(0.35, rg(255,196,110,0.22));
  glow.addColorStop(1, rg(255,190,110,0));
  c.fillStyle = glow; c.fillRect(sx-sr*6.2, sy-sr*6.2, sr*12.4, sr*12.4);
  const disc = c.createRadialGradient(sx-sr*0.35, sy-sr*0.35, sr*0.1, sx, sy, sr);
  disc.addColorStop(0, '#fffbe8'); disc.addColorStop(0.55, m.sunColor); disc.addColorStop(1, '#ffb84d');
  c.fillStyle = disc; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
  c.strokeStyle = rg(255,255,255,0.65); c.lineWidth = 2;
  c.beginPath(); c.arc(sx, sy, sr-1, 0, TAU); c.stroke();
  for (const [n, ly, ls, v, a, seed] of [[5,52,.55,4,.55,100],[4,118,.85,7,.8,200],[3,196,1.25,11,.95,300]]) {
    const span = W + 420;
    for (let i = 0; i < n; i++) cloud(c, ((hs(seed+i)*span + t*v) % span) - 210,
      ly + hs(seed+i*3)*44 + Math.sin(t*0.25+i*2.1)*3, ls*(0.8+hs(seed+i*5)*0.5), a);
  }
  c.strokeStyle = rg(38,64,92,0.75); c.lineCap = 'round'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { // camar mengepak
    const span = W + 160, x = ((hs(500+i)*span + t*(16+hs(i)*10)) % span) - 80;
    const y = 70 + hs(510+i)*150 + Math.sin(t*0.9+i*2.4)*7;
    const s = 7 + hs(520+i)*6, flap = Math.sin(t*7+i*1.9)*s*0.55;
    c.beginPath(); c.moveTo(x-s, y-flap);
    c.quadraticCurveTo(x-s*0.4, y+s*0.28, x, y);
    c.quadraticCurveTo(x+s*0.4, y+s*0.28, x+s, y-flap); c.stroke();
  }
  void spot; void H;
}

/* Gunung berapi indigo: kerucut, jurang, hutan, salju, asap, rim light */
export function drawVolcano(ctx, x, baseY, s, time) {
  const c = ctx, m = tim(time), w = 520*s, h = 305*s, py = baseY - h, dir = m.sunX < 0.5 ? -1 : 1;
  c.fillStyle = rg(96,110,178,0.55);
  P(c, [[x-w*.72,baseY],[x-w*.30,baseY-h*.52],[x-w*.08,baseY-h*.34],[x+w*.22,baseY-h*.58],[x+w*.66,baseY]]);
  const g = c.createLinearGradient(x-w/2, py, x+w/2, baseY);
  (dir < 0 ? ['#5a63b8','#3d4490','#2a2f6e'] : ['#2a2f6e','#3d4490','#5a63b8'])
    .forEach((col, i) => g.addColorStop(i/2, col));
  c.fillStyle = g; c.beginPath(); c.moveTo(x-w/2, baseY);
  c.quadraticCurveTo(x-w*.30, baseY-h*.55, x-w*.075, py+h*.045);
  c.quadraticCurveTo(x, py-h*.012, x+w*.075, py+h*.045);
  c.quadraticCurveTo(x+w*.30, baseY-h*.55, x+w/2, baseY); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++) {
    const k = (i/8-0.5)*1.7, sway = (hs(i*13+4)-0.5)*w*0.05;
    for (const [off,col,lw] of [[0,rg(24,28,70,.35),3.2],[4,rg(150,165,235,.28),1.6]]) {
      c.strokeStyle = col; c.lineWidth = Math.max(1, lw*s);
      Q(c, x+k*w*.06+off*s, py+h*.07, x+k*w*.26+sway+off*s, baseY-h*.45, x+k*w*.47+off*1.5*s, baseY-2);
    }
  }
  const fg = c.createLinearGradient(0, baseY-h*.30, 0, baseY);
  fg.addColorStop(0, rg(46,150,96,0)); fg.addColorStop(1, rg(28,122,80,0.9));
  c.fillStyle = fg; c.beginPath(); c.moveTo(x-w/2, baseY);
  for (let i = 0; i <= 24; i++) { const e = Math.sin(i/24*Math.PI);
    c.lineTo(x-w/2+i/24*w, baseY-h*.30*e-hs(i*7+2)*h*.045*e); }
  c.lineTo(x+w/2, baseY); c.closePath(); c.fill();
  c.fillStyle = rg(18,96,62,0.55);
  for (let i = 0; i < 46; i++) { const k = hs(i*17+1), top = baseY-h*.30*Math.sin(k*Math.PI);
    E(c, x-w/2+k*w, top+6*s+hs(i*17+2)*(baseY-10*s-top), (5+hs(i)*8)*s, (3.5+hs(i*3)*5)*s); }
  c.fillStyle = '#eef2ff'; c.beginPath();
  c.moveTo(x-w*.085, py+h*.075);
  c.quadraticCurveTo(x-w*.04, py+h*.028, x, py+h*.005);
  c.quadraticCurveTo(x+w*.04, py+h*.028, x+w*.085, py+h*.075);
  for (let i = 6; i >= 0; i--) c.lineTo(x-w*.085+i/6*w*.17, py+h*(.075+hs(i*9)*.05));
  c.closePath(); c.fill();
  c.strokeStyle = rg(255,205,110,0.9); c.lineWidth = Math.max(2,4*s); c.lineCap = 'round';
  Q(c, x+dir*w*.07, py+h*.05, x+dir*w*.30, baseY-h*.55, x+dir*w*.485, baseY-h*.03);
  for (let i = 0; i < 6; i++) { const ph = i/5;
    c.fillStyle = rg(255,255,255,0.32*(1-ph)+0.06);
    E(c, x-dir*ph*w*.15+Math.sin(ph*9+i)*6*s, py-8*s-ph*h*.30, (13+ph*44)*s, (8+ph*25)*s); }
}

/* Air: gradien kedalaman, glitter matahari, buih berlapis, riak, kilau */
export function drawWater(ctx, W, H, spot, time, t, horizonY) {
  const c = ctx, m = tim(time), p = pal(spot), depth = H - horizonY, hz = horizonY;
  const g = c.createLinearGradient(0, hz, 0, H);
  g.addColorStop(0, p.seaTop); g.addColorStop(0.45, p.seaBot); g.addColorStop(1, '#073f63');
  c.fillStyle = g; c.fillRect(0, hz, W, depth);
  const sh = c.createLinearGradient(0, hz, 0, hz+depth*0.3);
  sh.addColorStop(0, rg(190,255,240,0.35)); sh.addColorStop(1, rg(190,255,240,0));
  c.fillStyle = sh; c.fillRect(0, hz, W, depth*0.3);
  for (let i = 0; i < 18; i++) { // bercak cahaya bawah air
    c.fillStyle = rg(160,255,235,0.08);
    E(c, hs(i*23+1)*W + Math.sin(t*0.3+i*1.8)*26, hz+40+hs(i*23+2)*(depth-80),
      50+hs(i*23+3)*80, 18+hs(i*23+3)*28);
  }
  c.fillStyle = rg(255,255,255,0.75); c.fillRect(0, hz-1, W, 2);
  c.fillStyle = rg(255,240,190,0.35); c.fillRect(0, hz+1, W, 3);
  const sx = m.sunX*W;
  for (let i = 0; i < 150; i++) {
    const k = hs(i*31+1), tw = 0.45 + 0.55*Math.abs(Math.sin(t*2.6+i*1.71));
    c.fillStyle = rg(255,226,140, 0.16+0.5*tw*(1-k*0.35));
    E(c, sx+(hs(i*31+2)-0.5)*2*(26+k*190)+Math.sin(t*2.2+i*2.39)*(4+k*14),
      hz+6+Math.pow(k,1.35)*(depth-18), (7+hs(i*31+3)*26)*(0.45+k), 1.6+k*2.6);
  }
  for (let row = 0; row < 9; row++) {
    const k = row/8, yB = hz+16+Math.pow(k,1.5)*(depth-34);
    const amp = 2+k*6, wl = 130-k*40, sp = 26+k*46;
    const wy = x => yB + Math.sin((x+t*sp)/wl*TAU+row*1.7)*amp
                        + Math.sin((x-t*sp*0.6)/(wl*0.43)*TAU)*amp*0.4;
    c.strokeStyle = rg(255,255,255,0.10+k*0.30); c.lineWidth = 1.4+k*2.6; c.lineCap = 'round';
    c.beginPath();
    for (let x = -20; x <= W+20; x += 16) x === -20 ? c.moveTo(x, wy(x)) : c.lineTo(x, wy(x));
    c.stroke();
    c.strokeStyle = rg(255,255,255,0.25+k*0.45); c.lineWidth = 1.2+k*2.2;
    for (let i = 0; i < 7; i++) {
      const x0 = ((hs(row*40+i)*(W+240) + t*sp*0.85) % (W+240)) - 120;
      const len = 26 + hs(row*40+i*3)*(44+k*70);
      c.beginPath();
      for (let x = x0; x <= x0+len; x += 12) x === x0 ? c.moveTo(x, wy(x)-2) : c.lineTo(x, wy(x)-2);
      c.stroke();
    }
  }
  c.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const ph = (t*0.22 + hs(i*41)) % 1;
    c.strokeStyle = rg(230,255,250,0.34*(1-ph)); c.beginPath();
    c.ellipse(hs(i*41+1)*W, hz+26+hs(i*41+2)*(depth-56), 8+ph*44, (8+ph*44)*0.30, 0, 0, TAU);
    c.stroke();
  }
  for (let i = 0; i < 36; i++) { // kilau permukaan
    const tw = Math.pow(Math.abs(Math.sin(t*1.9+i*2.63)), 6);
    if (tw < 0.3) continue;
    c.fillStyle = rg(255,255,245,tw*0.85);
    E(c, hs(i*53+1)*W, hz+12+hs(i*53+2)*(depth-30), 3+tw*7, 1.4+tw*2);
  }
}

/* Pita arus ARUS: jalur buih terang, tepi bergelombang, chevron aliran */
export function drawCurrentSeam(ctx, seam, W, horizonY, t) {
  if (!seam) return;
  const c = ctx, str = clamp(seam.strength ?? 0.5, 0, 1), cx = seam.x, hz = horizonY;
  const baseW = (seam.width || 90)*(0.75+str*0.6), bottom = 800, rows = 26;
  const edge = (side, k) => [
    cx + side*baseW*(0.30+0.70*k)*0.5
      + Math.sin(k*15-t*2.6+side*2.2)*(5+k*15) + Math.sin(k*6.3-t*1.4)*(4+k*9),
    hz + k*(bottom-hz)];
  const band = scale => { c.beginPath();
    for (let i = 0; i <= rows; i++) { const [x,y] = edge(-scale, i/rows); i ? c.lineTo(x,y) : c.moveTo(x,y); }
    for (let i = rows; i >= 0; i--) { const [x,y] = edge(scale, i/rows); c.lineTo(x,y); }
    c.closePath(); c.fill(); };
  c.save(); c.shadowColor = rg(120,255,235,0.85); c.shadowBlur = 26+str*34;
  const g = c.createLinearGradient(0, hz, 0, bottom);
  g.addColorStop(0, rg(190,255,245,0.30+str*0.35));
  g.addColorStop(0.55, rg(90,240,225,0.38+str*0.40));
  g.addColorStop(1, rg(60,220,235,0.30+str*0.38));
  c.fillStyle = g; band(1); c.restore();
  const core = c.createLinearGradient(cx-baseW*0.3, 0, cx+baseW*0.3, 0);
  core.addColorStop(0, rg(255,255,255,0));
  core.addColorStop(0.5, rg(255,255,255,0.30+str*0.45));
  core.addColorStop(1, rg(255,255,255,0));
  c.fillStyle = core; band(0.45);
  for (const side of [-1, 1]) {
    c.lineCap = 'round';
    for (const [lw,col] of [[7+str*7,rg(255,205,80,0.30+str*0.35)],[2.4+str*2.4,rg(255,255,255,0.6+str*0.4)]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      for (let i = 0; i <= rows; i++) { const [x,y] = edge(side, i/rows); i ? c.lineTo(x,y) : c.moveTo(x,y); }
      c.stroke(); // glow emas di garis seam, inti putih di atasnya
    }
    for (let i = 0; i < 22; i++) {
      const k = (hs(i*7+side*3) + t*(0.10+str*0.10)) % 1, [x,y] = edge(side, k);
      c.fillStyle = rg(255,255,255,(0.35+str*0.5)*(0.4+k*0.6));
      E(c, x+(hs(i*9)-0.5)*14, y, 4+k*11, 2.5+k*6);
    }
  }
  for (let i = 0; i < 9; i++) { // chevron arah arus: bayangan emas + inti putih
    const k = (i/9 + t*(0.13+str*0.12)) % 1;
    const y = hz+18+k*(bottom-hz-40), wH = baseW*(0.30+0.70*k)*0.36;
    const cxk = cx + Math.sin(k*6.3-t*1.4)*(4+k*9), fade = Math.sin(k*Math.PI);
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [dy,lw,col] of [[5,4.5+k*6+str*2.5,rg(255,190,60,(0.35+str*0.4)*fade)],
      [0,3+k*5+str*2,rg(255,255,255,(0.4+str*0.55)*fade)]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      c.moveTo(cxk-wH, y-wH*0.55+dy); c.lineTo(cxk, y+wH*0.30+dy);
      c.lineTo(cxk+wH, y-wH*0.55+dy); c.stroke();
    }
  }
  for (let i = 0; i < 48; i++) { // buih hanyut mengikuti arus, sebagian berkilau emas
    const k = (hs(i*61+1) + t*(0.16+str*0.14)*(0.7+hs(i)*0.6)) % 1;
    const x = cx + (hs(i*61+2)-0.5)*2*baseW*(0.30+0.70*k)*0.42 + Math.sin(k*6.3-t*1.4)*(4+k*9);
    c.fillStyle = i%4 ? rg(255,255,255,(0.25+str*0.55)*Math.sin(k*Math.PI))
      : rg(255,222,130,(0.3+str*0.5)*Math.sin(k*Math.PI));
    E(c, x, hz+k*(bottom-hz), 2.4+k*6, 1.6+k*3.8);
  }
  void W;
}

/* Ciri spot — kanan-tengah air dibiarkan terbuka untuk ikan melompat */
function palm(c, x, y, s, lean, leaf) {
  c.strokeStyle = '#7a5230'; c.lineCap = 'round'; c.lineWidth = 7*s;
  Q(c, x, y, x+lean*22*s, y-52*s, x+lean*46*s, y-96*s);
  const tx = x+lean*46*s, ty = y-96*s;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI*(0.08+i*0.12), len = (52+hs(i*3+x)*22)*s;
    c.strokeStyle = i%2 ? leaf : '#27a866'; c.lineWidth = 4.4*s;
    Q(c, tx, ty, tx+Math.cos(a)*len*0.6, ty+Math.sin(a)*len*0.6-12*s,
      tx+Math.cos(a)*len, ty+Math.sin(a)*len+20*s);
  }
  c.fillStyle = '#8a6a35'; E(c, tx-6*s, ty+7*s, 6*s, 6*s); E(c, tx+6*s, ty+8*s, 6*s, 6*s);
}
function sandBar(c, x, y, w, h, color) {
  const g = c.createLinearGradient(0, y-h, 0, y+h);
  g.addColorStop(0, color); g.addColorStop(1, rg(210,180,130,0.9));
  c.fillStyle = g; E(c, x, y, w/2, h);
  c.strokeStyle = rg(255,255,255,0.8); c.lineWidth = 3; c.beginPath();
  c.ellipse(x, y+2, w/2+7, h+5, 0, 0.12*Math.PI, 0.88*Math.PI); c.stroke();
}
function karst(c, x, baseY, w, h, seed, tone) {
  c.fillStyle = tone; c.beginPath(); c.moveTo(x-w/2, baseY);
  for (let i = 0; i <= 9; i++) { const k = i/9;
    c.lineTo(x-w/2+k*w, baseY-h*Math.pow(Math.sin(k*Math.PI),0.72)*(0.82+hs(seed+i*3)*0.30)); }
  c.lineTo(x+w/2, baseY); c.closePath(); c.fill();
  c.strokeStyle = rg(255,255,255,0.16); c.lineWidth = 2;
  for (let i = 1; i <= 3; i++)
    Q(c, x-w*0.34, baseY-h*i*0.22, x, baseY-h*i*0.22-8, x+w*0.34, baseY-h*i*0.22);
  c.fillStyle = rg(34,140,84,0.9);
  for (let i = 0; i < 14; i++) { const k = 0.18+hs(seed+i*7)*0.64;
    E(c, x-w/2+k*w, baseY-h*Math.pow(Math.sin(k*Math.PI),0.72)*0.92,
      13+hs(i+seed)*16, 8+hs(i*3+seed)*8); }
  c.fillStyle = rg(255,255,255,0.55); E(c, x, baseY+4, w*0.56, 9);
}
function moonD(c,x,y,r){const h=c.createRadialGradient(x,y,r*.5,x,y,r*3.5);
  h.addColorStop(0,rg(255,246,205,.55));h.addColorStop(1,rg(255,246,205,0));
  c.fillStyle=h;c.fillRect(x-r*3.5,y-r*3.5,r*7,r*7);
  c.fillStyle='#fff8e0';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.fillStyle=rg(230,218,182,.8);E(c,x-.28*r,y-.16*r,.17*r,.17*r);E(c,x+.24*r,y+.26*r,.2*r,.2*r);}
function glit(c,cx,hz,dep,t,sd){for(let i=0;i<85;i++){const k=hs(sd+i*3+1);
  c.fillStyle=rg(255,247,212,(.28+.62*Math.abs(Math.sin(t*2.9+i*1.8)))*(1-k*.32));
  E(c,cx+(hs(sd+i*3+2)-.5)*2*(15+k*125)+Math.sin(t*2.1+i*2.35)*(3+k*10),
    hz+8+Math.pow(k,1.3)*dep,(6+hs(sd+i*3+3)*20)*(.4+k),1.6+k*2.4);}}
export function drawSpotFeature(ctx, spot, W, horizonY, t, time) {
  const c = ctx, p = pal(spot), f = (spot && spot.feature) || 'open', hy = horizonY;
  if (f === 'mangrove') { // bakau siluet hijau tepi kiri + akar napas
    sandBar(c, 120, hy+66, 430, 26, '#e8d9ae');
    for (let i = 0; i < 9; i++) {
      const x = 16+i*40+hs(i*5)*18, y = hy+58-Math.abs(i-3)*4, s = 0.75+hs(i*7)*0.55;
      c.strokeStyle = '#4a3a26'; c.lineWidth = 4*s; c.lineCap = 'round';
      for (let r = -2; r <= 2; r++) Q(c, x, y-34*s, x+r*13*s, y-12*s, x+r*17*s, y+8);
      c.fillStyle = i%2 ? '#177a4c' : '#1f9d63';
      E(c, x, y-66*s, 44*s, 32*s); E(c, x-26*s, y-48*s, 30*s, 22*s); E(c, x+27*s, y-50*s, 31*s, 23*s);
      c.fillStyle = rg(120,230,160,0.55); E(c, x-12*s, y-82*s, 24*s, 14*s);
    }
    for (let i = 0; i < 26; i++) {
      const x = 30+hs(i*13)*380, y = hy+92+hs(i*13+1)*90;
      c.strokeStyle = rg(90,70,45,0.85); c.lineWidth = 3; c.lineCap = 'round';
      L(c, x, y, x+(hs(i)-0.5)*6, y-14-hs(i*3)*12);
      c.strokeStyle = rg(255,255,255,0.35); c.lineWidth = 1.6; c.beginPath();
      c.ellipse(x, y+2, 9+Math.sin(t*2+i)*2, 3, 0, 0, TAU); c.stroke();
    }
  } else if (f === 'coral') { // karang dangkal bawah + ikan kecil warna-warni
    const reefY = 754;
    const glow = c.createLinearGradient(0, reefY-130, 0, 800);
    glow.addColorStop(0, rg(255,240,200,0)); glow.addColorStop(1, rg(255,240,200,0.28));
    c.fillStyle = glow; c.fillRect(0, reefY-130, W, 176);
    sandBar(c, W*0.42, 792, W*0.96, 44, p.sand);
    const cols = ['#ff6b4a','#ff8fab','#ffa62b','#c77dff','#ff4d6d'];
    for (let i = 0; i < 17; i++) {
      const x = 40+hs(i*19+1)*(W-80), s = 0.7+hs(i*19+2)*1.15, y = reefY+14+hs(i*19+3)*26;
      c.strokeStyle = cols[i%5]; c.lineCap = 'round'; c.lineWidth = 6.5*s;
      for (let b = 0; b < 6; b++) {
        const a = -Math.PI/2+(b-2.5)*0.42, len = (26+hs(i*7+b)*30)*s;
        Q(c, x, y, x+Math.cos(a)*len*0.55, y+Math.sin(a)*len*0.6,
          x+Math.cos(a)*len, y+Math.sin(a)*len);
        c.fillStyle = '#fff3e0';
        E(c, x+Math.cos(a)*len, y+Math.sin(a)*len, 4.4*s, 4.4*s);
      }
    }
    const fishCols = ['#ffd166','#4cc9f0','#ff8fab','#80ed99','#f4845f'];
    for (let i = 0; i < 14; i++) {
      const dir = i%2 ? 1 : -1, span = W+120, fs = 0.75+hs(i*37+2)*0.6;
      const prog = (hs(i*37)*span + t*(26+hs(i)*22)) % span;
      c.save(); c.translate(dir > 0 ? prog-60 : W+60-prog,
        reefY-66-hs(i*37+1)*74 + Math.sin(t*2.4+i*2)*7);
      c.scale(dir*fs, fs);
      c.fillStyle = fishCols[i%5]; E(c, 0, 0, 15, 7.5);
      const wag = Math.sin(t*9+i*2.2)*4;
      P(c, [[-13,0],[-23,-8+wag],[-23,8+wag]]);
      c.fillStyle = rg(255,255,255,0.75); E(c, 3, 0, 3.4, 7);
      c.fillStyle = '#123'; c.beginPath(); c.arc(9, -2, 2.1, 0, TAU); c.fill();
      c.restore();
    }
  } else if (f === 'volcano') { // gunung besar + pantai pasir hitam
    drawVolcano(c, 300, hy+6, 1.12, time);
    const g = c.createLinearGradient(0, hy+30, 0, hy+170);
    g.addColorStop(0, '#4a4550'); g.addColorStop(1, rg(58,54,66,0.25));
    c.fillStyle = g; E(c, 210, hy+92, 330, 74);
    c.strokeStyle = rg(255,255,255,0.85); c.lineWidth = 3.4; c.beginPath();
    c.ellipse(210, hy+96, 338, 78, 0, 0.1*Math.PI, 0.9*Math.PI); c.stroke();
    palm(c, 108, hy+74, 0.9, 1, p.leaf); palm(c, 392, hy+86, 0.72, -1, p.leaf);
    for (let i = 0; i < 7; i++) {
      const x = 60+hs(i*43)*420, y = hy+70+hs(i*43+1)*80, r = 9+hs(i)*17;
      c.fillStyle = '#37333f'; E(c, x, y, r, r*0.62);
      c.fillStyle = rg(255,255,255,0.20); E(c, x-r*0.3, y-r*0.3, r*0.42, r*0.24);
    }
  } else if (f === 'open') { // pulau kecil jauh + kapal layar kecil
    sandBar(c, 196, hy+4, 330, 17, p.sand);
    c.fillStyle = '#2e9e63';
    c.beginPath(); c.ellipse(196, hy-8, 128, 30, 0, Math.PI, TAU); c.fill();
    c.fillStyle = rg(140,235,170,0.6);
    c.beginPath(); c.ellipse(168, hy-22, 76, 18, -0.15, Math.PI, TAU); c.fill();
    palm(c, 150, hy-6, 0.78, 1, p.leaf); palm(c, 232, hy-4, 0.6, -1, p.leaf);
    palm(c, 196, hy-12, 0.5, 0.6, p.leaf);
    const bx = 430+Math.sin(t*0.11)*46, by = hy+44+Math.sin(t*1.3)*2.5;
    c.fillStyle = rg(255,255,255,0.4); E(c, bx, by+13, 52, 6);
    c.fillStyle = '#8a5a33'; P(c, [[bx-40,by],[bx+42,by],[bx+28,by+13],[bx-26,by+13]]);
    c.strokeStyle = '#6b4423'; c.lineWidth = 3.4; c.lineCap = 'round'; L(c, bx, by, bx, by-74);
    c.fillStyle = '#fff8ea'; P(c, [[bx+3,by-72],[bx+3,by-6],[bx+40,by-8]]);
    c.fillStyle = '#ffe9c9'; P(c, [[bx-3,by-66],[bx-3,by-6],[bx-30,by-8]]);
    c.fillStyle = p.accent; P(c, [[bx,by-74],[bx+17+Math.sin(t*6)*2,by-69],[bx,by-64]]);
  } else if (f === 'bagan') { // platform kayu + lampu hangat menyala
    const bx = 58, by = hy+128, bw = 300;
    c.lineCap = 'round';
    for (const dx of [14,92,196,282]) {
      c.strokeStyle = '#6e4f2e'; c.lineWidth = 9; L(c, bx+dx, by, bx+dx-6, by+108);
      c.strokeStyle = rg(110,79,46,0.35); c.lineWidth = 6; L(c, bx+dx-6, by+108, bx+dx-2, by+158);
    }
    c.lineWidth = 5; c.strokeStyle = '#7d5a34';
    L(c, bx+14, by+56, bx+196, by+8); L(c, bx+282, by+56, bx+92, by+8);
    const wg = c.createLinearGradient(0, by-14, 0, by+8);
    wg.addColorStop(0, '#b07f4a'); wg.addColorStop(1, '#7d5527');
    c.fillStyle = wg; c.fillRect(bx-8, by-13, bw+16, 17);
    c.strokeStyle = rg(70,45,20,0.55); c.lineWidth = 2;
    for (let i = 0; i <= 10; i++) L(c, bx-8+i*(bw+16)/10, by-13, bx-8+i*(bw+16)/10, by+4);
    c.fillStyle = '#96683a'; c.fillRect(bx+34, by-74, 96, 62);
    c.strokeStyle = rg(70,45,20,0.5);
    for (let i = 1; i < 4; i++) L(c, bx+34, by-74+i*15, bx+130, by-74+i*15);
    c.fillStyle = '#2c2118'; c.fillRect(bx+66, by-52, 30, 40);
    c.fillStyle = '#3f7d4e'; P(c, [[bx+20,by-72],[bx+82,by-112],[bx+146,by-72]]);
    c.strokeStyle = rg(24,80,44,0.7); c.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) L(c, bx+82, by-110, bx+28+i*22, by-74);
    c.strokeStyle = '#5d4126'; c.lineWidth = 6;
    L(c, bx+286, by-10, bx+286, by-128); L(c, bx+286, by-128, bx+352, by-104);
    c.strokeStyle = rg(240,248,255,0.55); c.lineWidth = 1.6;
    for (let i = 0; i <= 5; i++) {
      L(c, bx+300+i*11, by-96+i*2, bx+308+i*9, by-34);
      L(c, bx+298, by-88+i*11, bx+356, by-80+i*10);
    }
    const night = clamp((time && time.starAlpha) || 0, 0, 1);
    [[bx+18,by-96],[bx+150,by-88],[bx+286,by-134],[bx+350,by-100],[bx+81,by-40]]
    .forEach(([lx,ly], i) => {
      const R = (34+night*58)*(0.86+0.14*Math.sin(t*9+i*2.7));
      const lg = c.createRadialGradient(lx, ly, 0, lx, ly, R);
      lg.addColorStop(0, rg(255,205,110,0.55+night*0.4)); lg.addColorStop(1, rg(255,190,90,0));
      c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.fill();
      c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(lx, ly, 6.5, 0, TAU); c.fill();
      c.strokeStyle = '#5d4126'; c.lineWidth = 2.4; L(c, lx, ly-14, lx, ly-6);
      for (let k = 0; k < 7; k++) {
        c.fillStyle = rg(255,205,110,(0.30+night*0.4)*(1-k/8));
        E(c, lx+Math.sin(t*3+k*1.6+i)*(3+k*1.6), by+26+k*17, 9+k*3.4, 2.6);
      }
    });
    c.fillStyle = '#c99a55'; // keranjang di lantai bagan
    P(c, [[bx+182,by-13],[bx+188,by-40],[bx+218,by-40],[bx+224,by-13]]);
  } else if (f === 'lagoon') { // karst melingkung + air sangat jernih
    karst(c, 96, hy+26, 330, 238, 700, '#5d6f9e');
    karst(c, W-62, hy+20, 252, 196, 760, '#52648f');
    karst(c, 300, hy+10, 210, 118, 820, rg(110,128,178,0.75));
    const clear = c.createLinearGradient(0, hy, 0, 800);
    clear.addColorStop(0, rg(170,255,240,0.20)); clear.addColorStop(1, rg(255,244,200,0.30));
    c.fillStyle = clear; c.fillRect(0, hy, W, 800-hy);
    sandBar(c, 210, 784, 460, 40, p.sand);
    for (let i = 0; i < 20; i++) {
      c.strokeStyle = rg(255,255,255,0.4+0.25*Math.sin(t*2+i*2.1)); c.lineWidth = 2.2;
      c.beginPath();
      c.ellipse(60+hs(i*59)*420, 744+hs(i*59+1)*44, 16+hs(i)*22, 5+hs(i*3)*5, 0, 0, TAU);
      c.stroke();
    }
  } else if (f === 'reef') { // ombak pecah di karang + buih
    const cxr = 250, cyr = hy+250;
    for (let ring = 0; ring < 4; ring++) {
      const rr = 150+ring*62+Math.sin(t*1.6-ring)*7;
      c.strokeStyle = rg(255,255,255,0.75-ring*0.16);
      c.lineWidth = 9-ring*1.6; c.lineCap = 'round'; c.beginPath();
      c.ellipse(cxr, cyr, rr*1.45, rr*0.52, 0, Math.PI*0.98, Math.PI*2.02); c.stroke();
    }
    for (let i = 0; i < 42; i++) {
      const a = Math.PI*(1.02+hs(i*67)*0.96), rr = 150+hs(i*67+1)*60;
      const x = cxr+Math.cos(a)*rr*1.45, y = cyr+Math.sin(a)*rr*0.52+Math.sin(t*3.2+i*1.9)*3;
      c.fillStyle = rg(255,255,255,0.55+hs(i)*0.4);
      E(c, x, y, 7+hs(i*3)*15, 4+hs(i*5)*8);
      if (hs(i*11) > 0.72) E(c, x, y-12-hs(i)*16, 3.4, 3.4);
    }
    for (let i = 0; i < 6; i++) {
      const x = 110+i*62+hs(i*71)*26, y = cyr-26+hs(i*71+1)*30, r = 16+hs(i)*20;
      c.fillStyle = '#4c4a58'; E(c, x, y, r, r*0.58);
      c.fillStyle = rg(255,255,255,0.75); E(c, x, y+r*0.4, r*1.18, r*0.3);
    }
  } else if (f === 'estuary') { // muara sungai + pohon nipah
    const g = c.createLinearGradient(0, 0, 560, 0);
    g.addColorStop(0, rg(214,196,140,0.85)); g.addColorStop(1, rg(214,196,140,0));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, hy-6);
    c.quadraticCurveTo(300, hy+26, 580, hy+108);
    c.quadraticCurveTo(320, hy+168, 0, hy+196); c.closePath(); c.fill();
    c.strokeStyle = rg(255,252,235,0.75); c.lineWidth = 3.4; c.lineCap = 'round';
    Q(c, 6, hy+2, 300, hy+32, 576, hy+108);
    Q(c, 6, hy+190, 320, hy+162, 576, hy+108);
    c.fillStyle = '#2f9e63';
    c.beginPath(); c.ellipse(60, hy+6, 240, 44, 0, Math.PI, TAU); c.fill();
    c.fillStyle = rg(140,235,170,0.55);
    c.beginPath(); c.ellipse(30, hy-16, 130, 26, -0.1, Math.PI, TAU); c.fill();
    for (let i = 0; i < 7; i++) {
      const x = 26+i*46+hs(i*73)*16, y = hy+16-Math.abs(i-2)*3, s = 0.8+hs(i*7)*0.45;
      for (let l = 0; l < 9; l++) {
        const a = -Math.PI/2+(l-4)*0.30+Math.sin(t*0.8+i+l)*0.02;
        const len = (62+hs(i*9+l)*34)*s;
        c.strokeStyle = l%2 ? '#1c8a52' : '#27b06c'; c.lineWidth = 4.6*s; c.lineCap = 'round';
        Q(c, x, y, x+Math.cos(a)*len*0.55, y+Math.sin(a)*len*0.75,
          x+Math.cos(a)*len, y+Math.sin(a)*len+26*s);
      }
      c.fillStyle = '#7a5230'; E(c, x, y+2, 9*s, 6*s);
    }
    palm(c, 318, hy+30, 0.72, 1, p.leaf);
  } else if (f === 'pearl') { // rak tiram mutiara berkilau
    sandBar(c,250,792,620,42,p.sand);
    c.strokeStyle=rg(255,255,255,.7);c.lineWidth=2.4;Q(c,40,hy+96,250,hy+124,470,hy+100);
    for(let i=0;i<6;i++){const x=60+i*78,y=hy+102+Math.sin(i*1.1+t*1.6)*4;
      c.fillStyle=i%2?'#ff6b4a':'#ffd94d';E(c,x,y,15,11);}
    for(let i=0;i<9;i++){const x=56+i*56+hs(i*83)*18,y=758+hs(i*83+1)*26,s=.8+hs(i*3)*.5;
      c.fillStyle='#8a7a63';E(c,x,y,26*s,10*s);
      c.fillStyle='#c9b896';c.beginPath();c.ellipse(x-4*s,y-9*s,24*s,9*s,-.5,0,TAU);c.fill();
      c.fillStyle='#fff6e8';E(c,x+3*s,y-6*s,8.5*s,8.5*s);
      const tw=Math.pow(Math.abs(Math.sin(t*2.2+i*1.9)),4)*13;
      c.strokeStyle=rg(255,226,140,.3+tw*.05);c.lineWidth=2.2;c.lineCap='round';
      L(c,x+3*s-tw,y-6*s,x+3*s+tw,y-6*s);L(c,x+3*s,y-6*s-tw,x+3*s,y-6*s+tw);}
  } else if (f === 'turtle') { // pulau pasir + penyu besar
    sandBar(c,180,hy+30,400,30,p.sand);
    palm(c,120,hy+18,.85,1,p.leaf);palm(c,238,hy+24,.62,-1,p.leaf);
    const tx=300+Math.sin(t*.35)*56,ty=hy+192+Math.sin(t*.9)*10,fl=Math.sin(t*2.6)*.5;
    c.fillStyle=rg(255,255,255,.35);E(c,tx-100,ty+16,62,8);
    c.fillStyle='#2e9e7b';
    for(const[dx,dy,a]of[[52,-34,-.7-fl],[52,38,.7+fl],[-58,34,2.5-fl*.6]]){
      c.beginPath();c.ellipse(tx+dx,ty+dy,34,13,a,0,TAU);c.fill();}
    E(c,tx+92,ty-6,19,15);c.fillStyle='#123';E(c,tx+100,ty-11,3.4,3.4);
    c.fillStyle='#2f9e6e';E(c,tx,ty,84,54);
    c.fillStyle=rg(255,255,255,.35);E(c,tx-26,ty-24,40,20);
    c.strokeStyle=rg(255,240,200,.65);c.lineWidth=3;
    for(let i=-1;i<=1;i++){c.beginPath();c.ellipse(tx+i*38,ty,21,30,0,0,TAU);c.stroke();}
  } else if (f === 'storm') { // awan badai terang, kilat, ombak pecah
    for(let i=0;i<4;i++){const x=100+i*118,y=76+hs(i*89)*34;
      c.fillStyle='#aebfd6';E(c,x,y+16,86,30);
      c.fillStyle='#dbe6f4';E(c,x-10,y,68,34);}
    c.fillStyle='#ffd94d';
    P(c,[[302,148],[262,234],[293,234],[250,322],[332,212],[299,212],[338,148]]);
    for(let i=0;i<5;i++){const x=62+i*94,y=hy+152+hs(i*7)*40,r=34+hs(i*3)*30;
      c.fillStyle='#3d4457';E(c,x,y,r,r*.66);}
    c.lineCap='round';
    for(let ring=0;ring<3;ring++){const rr=190+ring*66+Math.sin(t*2.2-ring)*8;
      c.strokeStyle=rg(255,255,255,.82-ring*.2);c.lineWidth=11-ring*2.4;c.beginPath();
      c.ellipse(240,hy+200,rr*1.35,rr*.44,0,Math.PI*1.02,Math.PI*1.98);c.stroke();}
    for(let i=0;i<24;i++){const a=Math.PI*(1.05+hs(i*101)*.9),rr=190+hs(i*101+1)*84;
      c.fillStyle=rg(255,255,255,.5+hs(i)*.45);
      E(c,240+Math.cos(a)*rr*1.35,hy+194+Math.sin(a)*rr*.44-hs(i*3)*24,7+hs(i*5)*14,5+hs(i*7)*8);}
  } else if (f === 'moon') { // kanal malam bulan
    const g=c.createLinearGradient(0,hy,0,800);
    g.addColorStop(0,rg(24,32,84,.42));g.addColorStop(1,rg(16,24,70,.55));
    c.fillStyle=g;c.fillRect(0,hy,W,800-hy);
    moonD(c,300,150,62);glit(c,300,hy,340,t,103);
    karst(c,36,hy+30,230,168,880,'#2c3468');
  } else if (f === 'kelp') { // hutan kelp + berkas cahaya
    c.fillStyle=rg(255,244,190,.14);
    for(let i=0;i<5;i++){const x=66+i*108;P(c,[[x,hy],[x+44,hy],[x+152,800],[x+72,800]]);}
    sandBar(c,260,796,640,38,'#d9c491');
    for(let i=0;i<11;i++){const x=36+i*46+hs(i*107)*16,hgt=250+hs(i*107+1)*150;
      const sway=Math.sin(t*.9+i*1.3)*16;
      c.strokeStyle=i%2?'#177a4c':'#1f9d63';c.lineCap='round';c.lineWidth=9;
      Q(c,x,792,x+sway*.4,792-hgt*.55,x+sway,792-hgt);
      for(let l=0;l<5;l++){const k=.2+l*.17;
        c.fillStyle=l%2?'#27b06c':'#57c98e';c.beginPath();
        c.ellipse(x+sway*k*k+(l%2?18:-18),792-hgt*k,21,8,
          (l%2?-.6:.6)+Math.sin(t*1.4+i+l)*.12,0,TAU);c.fill();}
      c.fillStyle='#ffd94d';E(c,x+sway,792-hgt,7,7);}
  } else if (f === 'abyss') { // tebing jurang + ikan lentera
    c.fillStyle=rg(10,24,80,.5);c.fillRect(0,hy,W,800-hy);
    c.fillStyle='#1b2a63';c.beginPath();c.moveTo(0,800);c.lineTo(0,hy+70);
    c.quadraticCurveTo(210,hy+120,300,hy+250);
    c.quadraticCurveTo(380,hy+360,470,800);c.closePath();c.fill();
    c.strokeStyle=rg(140,220,255,.55);c.lineWidth=3.4;c.lineCap='round';
    Q(c,4,hy+74,212,hy+124,300,hy+250);Q(c,300,hy+250,382,hy+362,466,796);
    for(let i=0;i<7;i++){const x=70+((hs(i*127)*620+t*(22+hs(i)*16))%620);
      const y=hy+120+hs(i*127+1)*230+Math.sin(t*2+i*2)*8,wg=Math.sin(t*8+i)*3;
      c.fillStyle='#2c3e8f';E(c,x,y,17,8);
      P(c,[[x-15,y],[x-26,y-8+wg],[x-26,y+8+wg]]);
      c.strokeStyle=rg(200,230,255,.8);c.lineWidth=1.8;Q(c,x+8,y-6,x+20,y-20,x+31,y-13);
      const lg=c.createRadialGradient(x+31,y-13,0,x+31,y-13,17);
      lg.addColorStop(0,rg(255,230,150,.95));lg.addColorStop(1,rg(255,210,100,0));
      c.fillStyle=lg;c.beginPath();c.arc(x+31,y-13,17,0,TAU);c.fill();
      c.fillStyle='#fff3cf';E(c,x+31,y-13,4,4);E(c,x+9,y-2,2.6,2.6);}
  }
}

/* Cuaca: efek terbaca sekilas, digambar di atas scene (id tak dikenal = kosong) */
export function drawWeatherFx(ctx,W,H,weather,t){
  const c=ctx,id=weather&&weather.id,hz=H*.5375;c.lineCap='round';
  if(id==='rain-squall'){
    c.fillStyle=rg(120,150,190,.2);c.fillRect(0,0,W,hz);
    for(let i=0;i<90;i++){const x=(hs(i*131)*W+t*190)%(W+80)-40,y=(hs(i*131+1)*H+t*640)%H;
      c.strokeStyle=rg(225,244,255,.35+hs(i)*.4);c.lineWidth=2;L(c,x,y,x-9,y+30);
      if(i%4===0){const ph=(t*.9+hs(i*137))%1;
        c.strokeStyle=rg(240,253,255,.6*(1-ph));c.beginPath();
        c.ellipse(hs(i*137+1)*W,hz+24+hs(i*137+2)*(H-hz-50),6+ph*30,(6+ph*30)*.3,0,0,TAU);c.stroke();}}
  }else if(id==='moon-glow'){moonD(c,W*.8,hz*.3,54);glit(c,W*.8,hz,H-hz-24,t,139);
  }else if(id==='spring-tide'){
    for(let row=0;row<5;row++){const yB=hz+44+row*(H-hz-90)/4+Math.sin(t*1.5+row*1.4)*9;
      c.strokeStyle=rg(255,255,255,.85-row*.12);c.lineWidth=5.5-row*.6;c.beginPath();
      for(let x=-10;x<=W+10;x+=18){const y=yB+Math.sin((x+t*(60+row*22))/110*TAU+row*2)*6;
        x===-10?c.moveTo(x,y):c.lineTo(x,y);}
      c.stroke();}
  }else if(id==='trade-wind'){
    for(let i=0;i<9;i++){const y=56+hs(i*149)*(hz-110),len=90+hs(i*3)*130;
      const x=((hs(i*149+1)*(W+420)+t*(150+hs(i)*110))%(W+420))-210;
      c.strokeStyle=rg(255,255,255,.5);c.lineWidth=3.4;Q(c,x,y,x+len*.5,y-13,x+len,y);}
    c.strokeStyle=rg(255,255,255,.75);c.lineWidth=3;
    for(let i=0;i<26;i++){const x=((hs(i*151)*(W+120)+t*(70+hs(i)*50))%(W+120))-60;
      const y=hz+30+hs(i*151+1)*(H-hz-70),s=10+hs(i*151+2)*20;
      Q(c,x-s,y,x,y-s*.55,x+s,y);}
  }else if(id==='dawn-glass'){
    c.fillStyle=rg(255,220,150,.26);c.fillRect(0,hz-72,W,144);
    for(let i=0;i<12;i++){c.fillStyle=rg(255,240,205,.16+.08*Math.sin(t*.7+i*1.8));
      E(c,((hs(i*157)*(W+300)+t*14)%(W+300))-150,hz-16+hs(i*157+1)*64,130+hs(i*157+2)*150,15+hs(i)*12);}
  }
}
