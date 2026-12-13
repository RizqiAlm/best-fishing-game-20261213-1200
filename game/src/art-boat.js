// art-boat.js — jukung cadik, nelayan caping, joran melengkung (ARUS DAWN).
// Canvas 2D murni, deterministik, animasi dari t (detik). Palet terang.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rg = (r, g, b, a) => `rgba(${r|0},${g|0},${b|0},${a})`;
function E(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function P(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function L(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function Q(c, x1, y1, cx, cy, x2, y2) { c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); }
function limb(c, x1, y1, cx, cy, x2, y2, w, col) { // anggota badan berujung bulat
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; Q(c, x1, y1, cx, cy, x2, y2); }

/* Joran melengkung: quadratic, meruncing, cincin guide, gagang + reel. Return ujung. */
export function drawBentRod(ctx, handX, handY, angle, bend, len) {
  const c = ctx, b = clamp(bend ?? 0, 0, 1);
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const px = -dy, py = dx; // tegak lurus arah joran (sisi tarikan ikan)
  const tip = { x: handX + dx*len + px*b*len*0.30, y: handY + dy*len + py*b*len*0.30 };
  const ctrl = { x: handX + dx*len*0.52 + px*b*len*0.10,
                 y: handY + dy*len*0.52 + py*b*len*0.10 };
  const at = k => { const u = 1 - k; return {
    x: u*u*handX + 2*u*k*ctrl.x + k*k*tip.x,
    y: u*u*handY + 2*u*k*ctrl.y + k*k*tip.y }; };
  // gagang gabus di belakang tangan + butt cap
  c.strokeStyle = '#c98d4e'; c.lineWidth = Math.max(5, len*0.022); c.lineCap = 'round';
  L(c, handX - dx*len*0.16, handY - dy*len*0.16, handX + dx*len*0.05, handY + dy*len*0.05);
  c.strokeStyle = '#5d4126'; c.lineWidth = Math.max(6, len*0.026);
  L(c, handX - dx*len*0.17, handY - dy*len*0.17, handX - dx*len*0.145, handY - dy*len*0.145);
  // badan joran meruncing: segmen sepanjang kurva, indigo → teal
  const segs = 22;
  for (let i = 0; i < segs; i++) {
    const a = at(i/segs), bpt = at((i+1)/segs), k = i/segs;
    c.strokeStyle = k < 0.5 ? '#2e3a7d' : '#147d8c';
    c.lineWidth = Math.max(1.4, len*0.016*(1-k*0.78)); c.lineCap = 'round';
    L(c, a.x, a.y, bpt.x, bpt.y);
  }
  c.strokeStyle = rg(255,255,255,0.5); c.lineWidth = Math.max(1, len*0.004); // highlight
  c.beginPath();
  for (let i = 0; i <= segs; i++) { const p = at(i/segs);
    i ? c.lineTo(p.x, p.y - len*0.004) : c.moveTo(p.x, p.y - len*0.004); }
  c.stroke();
  for (const k of [0.22, 0.42, 0.60, 0.76, 0.89, 0.985]) { // cincin guide
    const p = at(k), r = Math.max(2.2, len*0.016*(1-k*0.55));
    c.strokeStyle = '#e8eef2'; c.lineWidth = Math.max(1.2, len*0.005);
    c.beginPath(); c.arc(p.x + px*r*0.7, p.y + py*r*0.7, r, 0, TAU); c.stroke();
    c.strokeStyle = '#8fa3ad'; L(c, p.x, p.y, p.x + px*r*0.7, p.y + py*r*0.7);
  }
  // reel di bawah gagang
  const rx = handX + dx*len*0.02 + px*len*0.045, ry = handY + dy*len*0.02 + py*len*0.045;
  c.fillStyle = '#37474f'; E(c, rx, ry, len*0.030, len*0.030);
  c.fillStyle = '#ffd94d'; E(c, rx, ry, len*0.019, len*0.019);
  c.fillStyle = '#37474f'; E(c, rx, ry, len*0.008, len*0.008);
  c.strokeStyle = '#37474f'; c.lineWidth = Math.max(2, len*0.008); c.lineCap = 'round';
  L(c, handX, handY, rx, ry);
  return tip;
}

/* Jukung cadik Nusantara. (x,y)=tengah lambung di garis air, panjang ≈340*s. */
export function drawJukung(ctx, x, y, s, t, opts) {
  const c = ctx, o = opts || {}, lean = clamp(o.lean ?? 0, -1, 1);
  const bob = Math.sin(t*1.6)*4*s, roll = Math.sin(t*1.25)*0.022 + lean*0.055;
  // riak + refleksi samar di air (tidak ikut miring)
  for (let i = 0; i < 4; i++) {
    const ph = (t*0.28 + i/4) % 1;
    c.strokeStyle = rg(255,255,255,0.4*(1-ph)); c.lineWidth = 2.2*s; c.beginPath();
    c.ellipse(x, y+16*s, (150+ph*120)*s, (17+ph*15)*s, 0, 0, TAU); c.stroke();
  }
  c.fillStyle = rg(20,90,110,0.30); E(c, x, y+22*s, 185*s, 20*s);
  c.fillStyle = rg(255,214,150,0.20); E(c, x-30*s, y+30*s, 120*s, 11*s);
  c.save(); c.translate(x, y+bob); c.rotate(roll); c.scale(s, s);
  const floatBoat = (fy, fw, tone, hi) => { // pelampung cadik bambu runcing
    const g = c.createLinearGradient(0, fy-11, 0, fy+11);
    g.addColorStop(0, hi); g.addColorStop(0.55, tone); g.addColorStop(1, '#7d5527');
    c.fillStyle = g; c.beginPath();
    c.moveTo(-fw/2, fy);
    c.quadraticCurveTo(-fw*0.28, fy-12, 0, fy-10);
    c.quadraticCurveTo(fw*0.30, fy-12, fw/2, fy-3);
    c.quadraticCurveTo(fw*0.28, fy+10, 0, fy+10);
    c.quadraticCurveTo(-fw*0.30, fy+10, -fw/2, fy);
    c.fill();
    c.strokeStyle = rg(93,65,38,0.65); c.lineWidth = 2.4;
    for (const k of [-0.32,-0.12,0.10,0.30]) L(c, fw*k, fy-9, fw*k+3, fy+9); // ruas bambu
    c.strokeStyle = rg(255,255,255,0.55); c.lineWidth = 2.6; c.lineCap = 'round';
    Q(c, -fw*0.38, fy-7, 0, fy-12, fw*0.38, fy-7);
  };
  // cadik jauh (belakang lambung) + tiang penghubung
  c.strokeStyle = '#8a5a33'; c.lineWidth = 7; c.lineCap = 'round';
  L(c, -72, -26, -96, -52); L(c, 66, -26, 92, -52);
  floatBoat(-58, 250, '#a8743c', '#d9a55e');
  c.fillStyle = rg(255,255,255,0.4); E(c, 0, -44, 130, 7);
  // layar lateen segitiga krem aksen koral (di belakang tiang)
  const mastTop = { x: -34, y: -252 };
  if (o.sail !== false) {
    const yardA = { x: -138, y: -96 }, yardB = { x: 96, y: -268 };
    const belly = Math.sin(t*1.8)*5;
    const sailG = c.createLinearGradient(yardA.x, yardB.y, 60, -60);
    sailG.addColorStop(0, '#fff8ea'); sailG.addColorStop(0.6, '#ffeecb'); sailG.addColorStop(1, '#ffd9a0');
    c.fillStyle = sailG; c.beginPath();
    c.moveTo(yardA.x, yardA.y);
    c.quadraticCurveTo(-20+belly, -196, yardB.x, yardB.y);
    c.quadraticCurveTo(96+belly, -168, 74, -78);
    c.quadraticCurveTo(-30, -66, yardA.x, yardA.y);
    c.fill();
    c.save(); c.clip(); // pita koral + jahitan layar
    c.fillStyle = '#ff6b4a';
    c.beginPath(); c.moveTo(-150, -128); c.lineTo(110, -252);
    c.lineTo(110, -222); c.lineTo(-150, -98); c.closePath(); c.fill();
    c.fillStyle = '#ffb84d';
    c.beginPath(); c.moveTo(-150, -96); c.lineTo(110, -220);
    c.lineTo(110, -208); c.lineTo(-150, -84); c.closePath(); c.fill();
    c.strokeStyle = rg(190,150,100,0.45); c.lineWidth = 2;
    for (let i = 1; i < 5; i++) Q(c, -138+i*44, -92, -60+i*36+belly, -180, 96-i*6, -264);
    c.fillStyle = '#ff8c42'; E(c, 6+belly, -158, 24, 24); // emblem matahari
    c.fillStyle = '#ffd94d'; E(c, 6+belly, -158, 16, 16);
    c.restore();
    c.strokeStyle = '#7a5230'; c.lineWidth = 6; c.lineCap = 'round';
    L(c, yardA.x, yardA.y, yardB.x, yardB.y); // yard lateen
    c.strokeStyle = rg(70,50,35,0.65); c.lineWidth = 2; // tali-temali
    L(c, yardB.x, yardB.y, 150, -34); L(c, yardA.x, yardA.y, -152, -36);
    L(c, 74, -78, 118, -30);
  }
  // tiang + bendera kecil berkibar
  c.strokeStyle = '#6b4423'; c.lineWidth = 8; c.lineCap = 'round';
  L(c, -26, -30, mastTop.x, mastTop.y);
  const wav = Math.sin(t*7)*4;
  c.fillStyle = '#ff4d6d';
  P(c, [[mastTop.x, mastTop.y],[mastTop.x+42, mastTop.y+7+wav],[mastTop.x, mastTop.y+16]]);
  c.fillStyle = '#fff'; P(c, [[mastTop.x, mastTop.y+8],[mastTop.x+30, mastTop.y+11+wav*0.7],
    [mastTop.x, mastTop.y+16]]);
  // lambung kayu melengkung runcing dua ujung, haluan terangkat
  const hullG = c.createLinearGradient(0, -52, 0, 34);
  hullG.addColorStop(0, '#c98d4e'); hullG.addColorStop(0.45, '#a06838'); hullG.addColorStop(1, '#6e4520');
  c.fillStyle = hullG; c.beginPath();
  c.moveTo(-170, -44);
  c.quadraticCurveTo(-178, -8, -128, 16);
  c.quadraticCurveTo(-40, 36, 58, 30);
  c.quadraticCurveTo(138, 24, 168, -30);
  c.quadraticCurveTo(176, -52, 160, -50);
  c.quadraticCurveTo(90, -30, 0, -28);
  c.quadraticCurveTo(-100, -28, -156, -52);
  c.quadraticCurveTo(-168, -56, -170, -44);
  c.fill();
  c.save(); c.clip(); // papan lambung + pita cat teal-koral
  c.strokeStyle = rg(80,50,24,0.5); c.lineWidth = 2.4;
  for (const yy of [-12, 2, 16]) Q(c, -168, yy-8, 0, yy+12, 168, yy-14);
  c.fillStyle = '#0e8a9e'; c.fillRect(-180, -34, 360, 11);
  c.fillStyle = '#ff6b4a'; c.fillRect(-180, -23, 360, 6);
  c.fillStyle = rg(255,255,255,0.20); c.fillRect(-180, -52, 360, 9);
  c.restore();
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 5; c.lineCap = 'round'; // bibir lambung
  Q(c, -160, -50, 0, -24, 162, -48);
  c.fillStyle = '#ff6b4a'; // ujung haluan & buritan koral
  E(c, 163, -48, 11, 9); E(c, -163, -50, 11, 9);
  c.fillStyle = '#ffd94d'; E(c, 163, -52, 5, 4); E(c, -163, -54, 5, 4);
  // bangku + keranjang ikan di buritan
  c.fillStyle = '#8a5a33'; c.fillRect(-58, -34, 92, 9); c.fillRect(52, -32, 66, 8);
  c.fillStyle = '#c99a55';
  P(c, [[-138,-26],[-130,-62],[-88,-62],[-80,-26]]);
  c.strokeStyle = rg(120,84,38,0.85); c.lineWidth = 2.6;
  for (let i = 1; i < 4; i++) L(c, -136+i*2, -26-i*9, -82-i*2, -26-i*9);
  for (let i = 0; i < 4; i++) { // ikan hasil tangkapan menyembul
    const fx = -126+i*13, fy = -64-Math.sin(i*2.1)*4;
    c.fillStyle = ['#4cc9f0','#ffd166','#80ed99','#ff8fab'][i];
    E(c, fx, fy, 11, 5.5);
    P(c, [[fx-9,fy],[fx-17,fy-6],[fx-17,fy+6]]);
    c.fillStyle = '#123'; E(c, fx+6, fy-1.5, 1.8, 1.8);
  }
  // cadik dekat (depan) + tiang penghubung melintang
  c.strokeStyle = '#96683a'; c.lineWidth = 9; c.lineCap = 'round';
  L(c, -78, -20, -104, 34); L(c, 72, -20, 98, 34);
  c.strokeStyle = rg(93,65,38,0.7); c.lineWidth = 3;
  L(c, -84, -6, -96, 22); L(c, 78, -6, 90, 22); // ikatan tali
  floatBoat(46, 292, '#b57f42', '#e8b96e');
  c.fillStyle = rg(255,255,255,0.5); E(c, -118, 58, 44, 6); E(c, 124, 58, 48, 6);
  if (o.sail === false) { // layar tergulung di yard rendah
    c.strokeStyle = '#7a5230'; c.lineWidth = 6; c.lineCap = 'round';
    L(c, -128, -64, 92, -108);
    c.strokeStyle = '#ffeecb'; c.lineWidth = 13;
    L(c, -118, -66, 82, -106);
    c.strokeStyle = '#ff6b4a'; c.lineWidth = 4;
    for (const k of [0.2, 0.45, 0.7]) L(c, -118+200*k, -72-40*k, -112+200*k, -58-40*k);
  }
  c.restore();
}

/* Nelayan besar terbaca. (x,y)=kaki di dek. Return tangan + ujung joran. */
export function drawFisherman(ctx, x, y, s, pose, t) {
  const c = ctx, p = pose || {};
  const lean = clamp(p.lean ?? 0, -1, 1), bend = clamp(p.bend ?? 0, 0, 1);
  const rodAngle = p.rodAngle ?? -0.62;
  const sway = Math.sin(t*1.6)*2.2*s, hipX = x + lean*10*s, hipY = y - 82*s;
  const shX = hipX + lean*22*s + sway, shY = y - 148*s; // bahu
  const headX = shX + lean*8*s, headY = y - 176*s;
  const handX = shX + 58*s, handY = shY + 34*s + bend*10*s;
  // kaki + sarung kotak-kotak teal-indigо
  limb(c, hipX-8*s, hipY, x-20*s, y-44*s, x-24*s, y-4*s, 17*s, '#8a5a3b');
  limb(c, hipX+12*s, hipY, x+26*s, y-42*s, x+34*s, y-4*s, 17*s, '#96683f');
  c.fillStyle = '#5d3a1a'; E(c, x-22*s, y-3*s, 15*s, 6*s); E(c, x+38*s, y-3*s, 15*s, 6*s);
  const sar = c.createLinearGradient(hipX-30*s, hipY-16*s, hipX+34*s, hipY+38*s);
  sar.addColorStop(0, '#147d8c'); sar.addColorStop(1, '#2e3a7d');
  c.fillStyle = sar; P(c, [[hipX-30*s,hipY-14*s],[hipX+32*s,hipY-12*s],
    [hipX+26*s,hipY+40*s],[hipX-4*s,hipY+34*s],[hipX-24*s,hipY+42*s]]);
  c.save(); c.beginPath();
  c.moveTo(hipX-30*s, hipY-14*s); c.lineTo(hipX+32*s, hipY-12*s);
  c.lineTo(hipX+26*s, hipY+40*s); c.lineTo(hipX-24*s, hipY+42*s); c.closePath(); c.clip();
  c.strokeStyle = rg(255,217,77,0.55); c.lineWidth = 3*s;
  for (let i = -2; i < 4; i++) { L(c, hipX+i*16*s, hipY-16*s, hipX+i*16*s-6*s, hipY+44*s);
    L(c, hipX-32*s, hipY+i*13*s, hipX+34*s, hipY+i*13*s); }
  c.restore();
  c.fillStyle = '#ffd94d'; c.fillRect(hipX-30*s, hipY-17*s, 62*s, 7*s); // ikat pinggang
  // torso baju koral + rompi teal terbuka
  const torsoG = c.createLinearGradient(shX-30*s, shY, shX+34*s, hipY);
  torsoG.addColorStop(0, '#ff8c5a'); torsoG.addColorStop(1, '#f0503c');
  c.fillStyle = torsoG; c.beginPath();
  c.moveTo(shX-28*s, shY-6*s);
  c.quadraticCurveTo(shX+6*s, shY-16*s, shX+30*s, shY-2*s);
  c.quadraticCurveTo(shX+34*s, hipY-24*s, hipX+28*s, hipY-12*s);
  c.lineTo(hipX-26*s, hipY-12*s);
  c.quadraticCurveTo(shX-32*s, hipY-40*s, shX-28*s, shY-6*s);
  c.fill();
  c.fillStyle = '#0e8a9e';
  P(c, [[shX-28*s,shY-6*s],[shX-8*s,shY-10*s],[hipX-12*s,hipY-12*s],[hipX-26*s,hipY-12*s]]);
  P(c, [[shX+30*s,shY-2*s],[shX+12*s,shY-8*s],[hipX+14*s,hipY-12*s],[hipX+28*s,hipY-12*s]]);
  c.strokeStyle = rg(255,255,255,0.65); c.lineWidth = 3*s; c.lineCap = 'round';
  Q(c, shX-24*s, shY+2*s, shX-18*s, hipY-34*s, hipX-20*s, hipY-16*s); // rim light
  // joran dulu (di belakang lengan depan), lalu lengan memegang
  const rodTip = drawBentRod(c, handX, handY, rodAngle, bend, 300*s);
  limb(c, shX+22*s, shY+6*s, shX+52*s, shY+16*s, handX, handY, 16*s, '#f0503c'); // lengan baju
  limb(c, shX+40*s, shY+12*s, shX+54*s, shY+22*s, handX, handY, 13*s, '#96683f'); // kulit
  c.fillStyle = '#a8743c'; E(c, handX, handY, 10*s, 9*s); // tangan depan
  // tangan belakang: memutar reel bila pose.reel
  const reelA = t*11, rHandX = handX - 26*s + (p.reel ? Math.cos(reelA)*11*s : 0);
  const rHandY = handY + 20*s + (p.reel ? Math.sin(reelA)*11*s : 0);
  limb(c, shX-20*s, shY+8*s, shX+2*s, shY+44*s, rHandX, rHandY, 15*s, '#e04a38');
  limb(c, shX-2*s, shY+38*s, shX+14*s, shY+46*s, rHandX, rHandY, 12*s, '#8a5a3b');
  c.fillStyle = '#96683f'; E(c, rHandX, rHandY, 9*s, 8.5*s);
  // kepala kulit cokelat + wajah sederhana terbaca
  c.fillStyle = '#96683f'; E(c, headX, headY, 21*s, 23*s);
  c.fillStyle = '#a8743c'; E(c, headX+7*s, headY+3*s, 15*s, 17*s);
  c.fillStyle = '#2c2118'; E(c, headX+13*s, headY-2*s, 2.6*s, 3.2*s); // mata
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 2.6*s; c.lineCap = 'round';
  Q(c, headX+8*s, headY+10*s, headX+14*s, headY+13*s, headX+18*s, headY+9*s); // senyum
  c.fillStyle = rg(255,140,100,0.5); E(c, headX+15*s, headY+6*s, 5*s, 3.6*s); // pipi
  // topi caping lebar anyaman bambu
  const hatY = headY - 17*s, hatTilt = lean*0.10 + Math.sin(t*1.6)*0.02;
  c.save(); c.translate(headX, hatY); c.rotate(hatTilt);
  const hatG = c.createLinearGradient(-58*s, 0, 58*s, 0);
  hatG.addColorStop(0, '#d9a55e'); hatG.addColorStop(0.5, '#f2d492'); hatG.addColorStop(1, '#c98d4e');
  c.fillStyle = hatG; c.beginPath();
  c.moveTo(-60*s, 6*s);
  c.quadraticCurveTo(-30*s, -26*s, 0, -30*s);
  c.quadraticCurveTo(32*s, -26*s, 60*s, 6*s);
  c.quadraticCurveTo(0, 20*s, -60*s, 6*s);
  c.fill();
  c.strokeStyle = rg(146,104,52,0.65); c.lineWidth = 2.2*s;
  for (const k of [0.35, 0.6, 0.85]) { c.beginPath();
    c.ellipse(0, 2*s, 60*s*k, 15*s*k, 0, 0.08*Math.PI, 0.92*Math.PI); c.stroke(); }
  for (let i = -4; i <= 4; i++) L(c, 0, -28*s, i*14*s, 8*s-Math.abs(i)*1.6*s); // jeruji anyaman
  c.fillStyle = '#ff6b4a'; E(c, 0, -29*s, 8*s, 6*s); // kuncup koral
  c.restore();
  return { handX, handY, rodTip };
}
