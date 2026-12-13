// ARUS DAWN — Jukung of the Current Seam. 60 species, 14 spots, 48 gear,
// 36 contracts, weather + seasons, mastery, ledger. Seam ×2, TENSION fight.
import { SPECIES_TABLE, speciesById } from './data-species.js';
import { SPOT_TABLE, TIME_TABLE, spotById, timeById, TIME_ORDER } from './data-spots.js';
import { GEAR_SHELF, CONTRACT_BOARD, gearById, STARTER_GEAR } from './data-gear.js';
import { drawSky, drawVolcano, drawWater, drawCurrentSeam, drawSpotFeature, drawWeatherFx } from './art-sea.js';
import { drawJukung, drawFisherman } from './art-boat.js';
import { drawFishSpecies, drawSplash } from './art-fish.js';
import {
  mulberry32, castDistance, seamBonus, pickSpecies, rollWeight,
  tellSchedule, createFight, fightStep, hookWindow,
  weatherForDay, seasonForDay, forecastFor,
} from './cast-fight.js';
import {
  createDay, addCatch, dayValue, sellAll, contractCheck, daySummary,
  masteryFor, ledgerRows, recordContractDone,
} from './day-log.js';
import { createAudio } from './audio-synth.js';
import {
  INK, CREAM, CORAL, GOLD, TEAL, panel, chip, label, bigTitle,
  drawTopBand, drawFooter, drawTensionMeter, drawPowerMeter,
  drawCatchBanner, drawMessage, drawTimeDial,
} from './ui-hud.js';

const W = 1280, H = 800, HORIZON = 430;
const BOAT = { x: 296, y: 486 };
const STATS = `${SPECIES_TABLE.length} Species · ${SPOT_TABLE.length} Spots · ${GEAR_SHELF.length} Gear · ${CONTRACT_BOARD.length} Contracts`;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const G = {
  screen: 'title', t: 0, paused: false,
  rng: mulberry32(Number(params.get('seed') || 7)),
  day: createDay(1), coins: 120,
  spotId: 'coral-garden', timeIdx: 0,
  gear: { ...STARTER_GEAR },
  owned: new Set(Object.values(STARTER_GEAR)),
  contractsDone: new Set(),
  unlocked: new Set(SPOT_TABLE.filter(s => !s.locked).map(s => s.id)),
  seam: { x: 880, width: 140, strength: 0.8 },
  phase: 'ready', power: 0, powerDir: 1, charging: false,
  lure: null, tell: null, hooked: null, fight: null,
  banner: null, msg: null, msgT: 0, card: null, cardT: 0,
  logTab: 'log', buttons: [], audio: null, reelHeld: false,
  shadowA: 0, splashAt: null,
  weather: weatherForDay(1), season: seasonForDay(1),
};
const spot = () => spotById(G.spotId);
const time = () => timeById(TIME_ORDER[G.timeIdx]);
const gearOf = kind => gearById(G.gear[kind]);

function placeSeam() {
  const strength = Math.min(1, spot().arus * time().arusMul * G.weather.arusMul);
  G.seam = {
    x: 660 + G.rng() * 400,
    width: 96 + strength * 76,
    strength,
  };
}
function say(text, fill) { G.msg = { text, fill }; G.msgT = 3.2; }
function sound(fn) { if (G.audio) { G.audio.resume(); fn(G.audio); } }

// flow
function startCharge() {
  if (G.phase !== 'ready') return;
  G.charging = true; G.power = 0; G.powerDir = 1;
}
function releaseCast() {
  if (!G.charging || G.phase !== 'ready') return;
  G.charging = false;
  const dist = castDistance(G.power, gearOf('rod'));
  const landX = Math.min(W - 70, BOAT.x + 120 + dist);
  G.lure = {
    x: BOAT.x + 150, y: BOAT.y - 190, t: 0, dur: 0.75,
    fromX: BOAT.x + 150, fromY: BOAT.y - 190,
    landX, landY: HORIZON + 96 + G.rng() * 130,
    landed: false, onSeam: false,
  };
  G.phase = 'casting';
  G.day.casts++;
  sound(a => a.splashCast());
}
function lureLands() {
  const L = G.lure;
  L.landed = true;
  const bonus = seamBonus(L.landX, G.seam);
  L.onSeam = bonus.onSeam;
  G.splashAt = { x: L.landX, y: L.landY, t: 0 };
  const species = pickSpecies(G.rng, G.spotId, TIME_ORDER[G.timeIdx], L.onSeam, gearOf('bait'),
    { weather: G.weather, season: G.season });
  if (!species) {
    say('No fish here at this hour — try another time (T)');
    endCast(false);
    return;
  }
  const kg = rollWeight(G.rng, species, L.onSeam);
  G.hooked = { species, kg, onSeam: L.onSeam };
  G.tell = { schedule: tellSchedule(G.rng, species), t: 0, fired: 0, takeAt: -1 };
  G.phase = 'waiting';
  if (L.onSeam) say('ON THE SEAM ×2 — big fish are circling!', CORAL);
}
function tryHook() {
  if (G.phase !== 'waiting' || !G.tell) return;
  const win = hookWindow(true);
  const since = G.tell.t - G.tell.takeAt;
  if (G.tell.takeAt >= 0 && since <= win.window) {
    const perfect = since <= win.perfectWindow;
    G.fight = createFight(G.hooked.species, G.hooked.kg, gearOf('line'), gearOf('reel'));
    G.fight.perfect = perfect;
    G.phase = 'fight';
    G.banner = {
      text: perfect ? 'PERFECT HOOK!' : 'HOOKED!',
      sub: `${G.hooked.species.name} · ${G.hooked.kg.toFixed(1)} kg`,
      t: 0,
    };
    sound(a => a.bitePlip(true));
  } else {
    say('Too soon — the fish spooked!', CORAL);
    sound(a => a.splashCast());
    endCast(true);
  }
}
function landFish() {
  const { species, kg } = G.hooked;
  const entry = addCatch(G.day, species, kg);
  G.card = { species, kg, value: entry.value, record: entry.record, stars: entry.stars };
  G.cardT = 4.5;
  G.phase = 'landed';
  sound(a => a.catchChime(kg >= 8));
  for (const c of contractCheck(G.day, G.contractsDone)) {
    G.contractsDone.add(c.id);
    recordContractDone(G.day);
    G.coins += c.reward;
    if (c.unlockSpot) {
      G.unlocked.add(c.unlockSpot);
      say(`Contract done: ${c.title} — ${spotById(c.unlockSpot).name} unlocked! +${c.reward}◉`, TEAL);
    } else {
      say(`Contract done: ${c.title} +${c.reward}◉`, TEAL);
    }
  }
}
function endCast(advance) {
  G.phase = 'ready';
  G.lure = null; G.tell = null; G.hooked = null; G.fight = null;
  G.power = 0;
  if (advance) advanceTime();
  placeSeam();
}
function advanceTime() {
  G.timeIdx++;
  if (G.timeIdx > 3) {
    G.timeIdx = 0;
    const s = daySummary(G.day);
    const keepBest = G.day.bestBySpecies;
    G.day = createDay(G.day.day + 1, G.day);
    G.day.bestBySpecies = keepBest;
    G.weather = weatherForDay(G.day.day);
    G.season = seasonForDay(G.day.day);
    say(`Day ${G.day.day - 1} done: ${s.caught} fish. Today: ${G.weather.name} · ${G.season.name}`, TEAL);
  }
}

// update
function update(dt) {
  G.t += dt;
  if (G.msgT > 0) G.msgT -= dt;
  if (G.banner) { G.banner.t += dt; if (G.banner.t > 2.6) G.banner = null; }
  if (G.splashAt) { G.splashAt.t += dt; if (G.splashAt.t > 1.1) G.splashAt = null; }
  if (G.screen !== 'fish') return;
  if (G.charging) {
    G.power += G.powerDir * dt * 1.15;
    if (G.power > 1) { G.power = 1; G.powerDir = -1; }
    if (G.power < 0) { G.power = 0; G.powerDir = 1; }
  }
  if (G.phase === 'casting' && G.lure) {
    const L = G.lure;
    L.t += dt / L.dur;
    const k = Math.min(1, L.t);
    L.x = L.fromX + (L.landX - L.fromX) * k;
    L.y = L.fromY + (L.landY - L.fromY) * k - Math.sin(k * Math.PI) * 190;
    if (k >= 1) lureLands();
  } else if (G.phase === 'waiting' && G.tell) {
    const T = G.tell;
    T.t += dt;
    G.shadowA = Math.min(1, G.shadowA + dt * 0.5);
    while (T.fired < T.schedule.length && T.t >= T.schedule[T.fired].at) {
      const ev = T.schedule[T.fired++];
      if (ev.kind === 'take') { T.takeAt = T.t; sound(a => a.bitePlip(true)); }
      else sound(a => a.bitePlip(false));
    }
    const win = hookWindow(true);
    if (T.takeAt >= 0 && T.t - T.takeAt > win.window + 0.35) {
      say('It slipped the hook… watch for the big ring + !', CORAL);
      endCast(true);
    }
  } else if (G.phase === 'fight' && G.fight) {
    const events = fightStep(G.fight, dt, G.reelHeld, G.rng);
    if (G.reelHeld && Math.random() < dt * 9) sound(a => a.reelClick());
    for (const e of events) {
      if (e === 'landed') landFish();
      else if (e === 'snapped') { say('SNAP! The line gave way — ease off in the red.', CORAL); sound(a => a.snapTwang()); endCast(true); }
      else if (e === 'escaped') { say('It threw the hook and vanished.', CORAL); endCast(true); }
    }
  } else if (G.phase === 'landed') {
    G.cardT -= dt;
    if (G.cardT <= 0) { G.card = null; endCast(true); }
  }
}

// scene
function drawScene(t) {
  const sp = spot(), tm = time();
  drawSky(ctx, W, H, sp, tm, t);
  drawVolcano(ctx, 1050, HORIZON + 6, 0.92, tm);
  drawVolcano(ctx, 120, HORIZON + 4, 0.5, tm);
  drawWater(ctx, W, H, sp, tm, t, HORIZON);
  drawSpotFeature(ctx, sp, W, HORIZON, t, tm);
  drawCurrentSeam(ctx, G.seam, W, HORIZON, t);
  drawWeatherFx(ctx, W, H, G.weather, t);
  if (G.seam.strength > 0.25) {
    chip(ctx, G.seam.x - 52, HORIZON + 14, 'ARUS ×2', TEAL, '#fff', 15);
  }
}
function rodPose() {
  if (G.phase === 'fight' && G.fight) {
    return { rodAngle: -0.72, bend: 0.35 + Math.min(0.6, G.fight.tension * 0.55), reel: G.reelHeld, lean: 0.4 };
  }
  if (G.charging) return { rodAngle: -0.55 - G.power * 0.5, bend: 0.15 + G.power * 0.3, reel: false, lean: -0.2 };
  if (G.phase === 'casting') return { rodAngle: -0.25, bend: 0.1, reel: false, lean: 0.25 };
  if (G.phase === 'waiting') {
    const dip = G.tell && G.tell.takeAt >= 0 ? 0.35 : 0.08 + Math.sin(G.t * 2.2) * 0.04;
    return { rodAngle: -0.42, bend: dip, reel: false, lean: 0.1 };
  }
  return { rodAngle: -0.5, bend: 0.06, reel: false, lean: 0 };
}
function drawBoatAndLine(t) {
  drawJukung(ctx, BOAT.x, BOAT.y, 1, t, { lean: G.phase === 'fight' ? 0.25 : 0.05, sail: true });
  const fm = drawFisherman(ctx, BOAT.x + 26, BOAT.y - 58, 1, rodPose(), t);
  const tip = fm && fm.rodTip ? fm.rodTip : { x: BOAT.x + 230, y: BOAT.y - 240 };
  let target = null;
  if (G.lure && (G.phase === 'casting' || G.phase === 'waiting')) target = { x: G.lure.x, y: G.lure.y };
  if (G.phase === 'fight' && G.fight) target = fishPos().mouth;
  if (G.phase === 'landed' && G.card) target = { x: BOAT.x + 210, y: BOAT.y - 120 };
  if (target) {
    const sag = G.phase === 'fight' ? 26 - Math.min(22, G.fight.tension * 20) : 46;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(23,58,77,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  return tip;
}
function fishPos() {
  const f = G.fight;
  const dist = f ? f.dist : 0.5;
  const x = BOAT.x + 300 + dist * 560;
  const leap = f && (f.phase === 'shake' || dist < 0.35) ? 0.85 : 0.25;
  const y = HORIZON + 134 - leap * 116 + Math.sin(G.t * 3.1) * 8;
  const len = 200 + Math.min(330, (G.hooked ? G.hooked.kg : 4) * 15);
  return { x, y, len, leap, mouth: { x: x - len * 0.46, y: y - 6 } };
}

// screens
function button(x, y, w, h, text, fn, fill = CORAL) {
  G.buttons.push({ x, y, w, h, fn });
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, 20, '#ffffff', 'center', 900);
}
function topBand() {
  drawTopBand(ctx, W, {
    day: G.day.day, spotName: spot().name, timeIdx: G.timeIdx,
    timeNames: TIME_TABLE.map(t => t.name), timeName: time().name,
    coins: G.coins, caught: G.day.catches.length,
    contractsDone: G.contractsDone.size, contractsTotal: CONTRACT_BOARD.length,
  });
}
function footer(hint) { drawFooter(ctx, W, H, STATS, hint); }

function drawFishScreen(t) {
  drawScene(t);
  if (G.phase === 'waiting' && G.lure && G.hooked) {
    const L = G.lure, T = G.tell;
    const orbit = Math.sin(T.t * 1.7) * 54;
    drawFishSpecies(ctx, G.hooked.species, L.landX + orbit, L.landY + 26,
      120 + G.hooked.kg * 7, orbit > 0 ? -1 : 1, t,
      { shadow: true, alpha: 0.34 * G.shadowA, leap: 0 });
    const last = T.schedule[T.fired - 1];
    if (last && T.t - last.at < 0.7) {
      const take = last.kind === 'take';
      const r = (take ? 46 : 20) + (T.t - last.at) * 60;
      ctx.beginPath();
      ctx.ellipse(L.landX, L.landY, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.strokeStyle = take ? CORAL : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = take ? 5 : 3;
      ctx.stroke();
      if (take) bigTitle(ctx, '!', L.landX, L.landY - 58, 54, GOLD, INK);
    }
    ctx.beginPath();
    ctx.arc(L.landX, L.landY + Math.sin(t * 3) * 3, 7, 0, Math.PI * 2);
    ctx.fillStyle = CORAL; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
  if (G.phase === 'casting' && G.lure) {
    ctx.beginPath();
    ctx.arc(G.lure.x, G.lure.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = CORAL; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
  if (G.splashAt) drawSplash(ctx, G.splashAt.x, G.splashAt.y, 1.1, G.splashAt.t, 22);
  if (G.phase === 'fight' && G.fight && G.hooked) {
    const p = fishPos();
    drawSplash(ctx, p.x, HORIZON + 140, 1.5, (t * 1.4) % 1, 30);
    drawFishSpecies(ctx, G.hooked.species, p.x, p.y, p.len, -1, t,
      { leap: p.leap, mouthOpen: false, hookAt: true });
    if (G.hooked.onSeam) chip(ctx, 452, 200, 'ON THE SEAM ×2', TEAL, '#fff', 17);
    const f = G.fight;
    const arrow = f.phase === 'run' ? 'RUNNING ▶ ease off!' : f.phase === 'shake' ? 'HEAD-SHAKE!' : '◀ TURNING — REEL!';
    chip(ctx, p.x - 118, 188, arrow, f.phase === 'turn' ? TEAL : CORAL, '#fff', 17);
    panel(ctx, p.x - 110, 248, 220, 20, 10, 'rgba(255,246,227,0.9)');
    ctx.fillStyle = '#2ec4b6';
    ctx.fillRect(p.x - 104, 253, 208 * Math.max(0, f.stamina), 10);
    label(ctx, 'FISH STAMINA', p.x, 238, 12, INK, 'center', 900);
  }
  if (G.phase === 'landed' && G.card) {
    const c = G.card;
    drawSplash(ctx, BOAT.x + 230, BOAT.y + 16, 1.3, (t * 1.2) % 1, 26);
    drawFishSpecies(ctx, c.species, BOAT.x + 235, BOAT.y - 96, 250, -1, t,
      { leap: 0.55, mouthOpen: false, hookAt: true });
    panel(ctx, W / 2 - 250, 108, 500, 118, 18);
    label(ctx, c.record ? '★ NEW RECORD ★' : 'CAUGHT!', W / 2, 136, 20, CORAL, 'center', 900);
    label(ctx, `${c.species.name} — ${c.kg.toFixed(1)} kg`, W / 2, 168, 30, INK, 'center', 900);
    label(ctx, `worth ${c.value}◉ · mastery ${'★'.repeat(c.stars || 1)}${'☆'.repeat(3 - (c.stars || 1))} · ${c.species.blurb}`, W / 2, 200, 15, TEAL, 'center', 700);
  }
  drawBoatAndLine(t);
  topBand();
  chip(ctx, 24, 104, `${G.weather.icon} ${G.weather.name} · ${G.season.name}`, INK, CREAM, 15);
  if (G.phase === 'fight' && G.fight) {
    drawTensionMeter(ctx, W - 94, 248, 296, G.fight.tension);
  }
  if (G.charging) drawPowerMeter(ctx, BOAT.x - 90, BOAT.y + 96, G.power);
  if (G.phase === 'ready' && !G.charging && !(G.msg && G.msgT > 0) && !G.banner) {
    drawMessage(ctx, W, 'Hold CLICK / SPACE to charge — land the lure on the ARUS seam!');
  }
  if (G.phase === 'waiting' && !(G.msg && G.msgT > 0)) {
    drawMessage(ctx, W, 'Read the tells… small ring = nibble, big ring + ! = TAKE. Hook only on TAKE!');
  }
  if (G.banner) {
    const s = Math.min(1, G.banner.t * 5);
    drawCatchBanner(ctx, W, G.banner.text, G.banner.sub, 0.7 + 0.3 * s);
  } else if (G.msg && G.msgT > 0) {
    drawMessage(ctx, W, G.msg.text, G.msg.fill || INK);
  }
  footer('Hold cast · Space hook/reel · 1-9,0,Q-W-E-R spot · T time · L log · B shop · M mute');
}

const SPOT_POS = [
  [150, 235], [390, 205], [630, 235], [870, 205], [1110, 235],
  [150, 420], [390, 390], [630, 420], [870, 390], [1110, 420],
  [270, 585], [510, 555], [750, 585], [990, 555],
];
const SPOT_KEYS = '1234567890qwer';
function drawSpotsScreen(t) {
  const sp = spot(), tm = time();
  drawSky(ctx, W, H, sp, tm, t);
  const g = ctx.createLinearGradient(0, 150, 0, H);
  g.addColorStop(0, '#39c2c9'); g.addColorStop(1, '#0e7c86');
  ctx.fillStyle = g;
  ctx.fillRect(0, 150, W, H - 150);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 185 + i * 23, x = ((i * 173 + t * 22) % (W + 120)) - 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 54, y); ctx.stroke();
  }
  bigTitle(ctx, 'CHOOSE YOUR WATER', W / 2, 66, 44, CREAM, INK);
  label(ctx, 'Spot and hour change the fish, the depth and the ARUS current', W / 2, 108, 19, INK, 'center', 800);
  SPOT_TABLE.forEach((s, i) => {
    const [x, y] = SPOT_POS[i];
    const locked = !G.unlocked.has(s.id);
    const sel = s.id === G.spotId;
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 78, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f4e3b2'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + 14, 58, 27, 0, Math.PI, 0);
    ctx.fillStyle = locked ? '#8aa5a0' : '#3fa66a'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 14, y - 6, 27, 17, 0, Math.PI, 0);
    ctx.fillStyle = locked ? '#7d9892' : '#2f8f57'; ctx.fill();
    if (!locked) {
      ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 20, y + 12);
      ctx.quadraticCurveTo(x + 24, y - 10, x + 34, y - 24); ctx.stroke();
      ctx.strokeStyle = '#2f8f57'; ctx.lineWidth = 3.5;
      for (let fr = 0; fr < 5; fr++) {
        const a = -2.6 + fr * 0.55;
        ctx.beginPath(); ctx.moveTo(x + 34, y - 24);
        ctx.quadraticCurveTo(x + 34 + Math.cos(a) * 18, y - 24 + Math.sin(a) * 13 - 5,
          x + 34 + Math.cos(a) * 29, y - 24 + Math.sin(a) * 18 + 6);
        ctx.stroke();
      }
    }
    if (sel) {
      ctx.beginPath();
      ctx.ellipse(x, y + 16, 92, 42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
    }
    panel(ctx, x - 104, y + 40, 208, 76, 12, locked ? 'rgba(230,230,220,0.92)' : 'rgba(255,246,227,0.95)');
    label(ctx, `${SPOT_KEYS[i].toUpperCase()}. ${s.name}`, x, y + 58, 16, locked ? '#5a6b66' : INK, 'center', 900);
    const blurb = s.blurb.length > 30 ? s.blurb.slice(0, 29) + '…' : s.blurb;
    label(ctx, locked ? '🔒 finish its contract' : `${s.depthM} m · ${blurb}`, x, y + 78, 11, TEAL, 'center', 700);
    label(ctx, 'ARUS', x - 62, y + 100, 12, INK, 'left', 900);
    for (let b = 0; b < 5; b++) {
      ctx.fillStyle = b < Math.round(s.arus * 5) ? TEAL : 'rgba(23,58,77,0.18)';
      ctx.fillRect(x - 22 + b * 17, y + 93, 13, 13);
    }
    if (!locked) G.buttons.push({ x: x - 104, y: y - 34, w: 208, h: 150, fn: () => { G.spotId = s.id; G.screen = 'fish'; placeSeam(); } });
  });
  panel(ctx, W - 330, 16, 316, 116, 14, 'rgba(255,246,227,0.92)');
  label(ctx, 'TIME OF DAY (T)', W - 172, 34, 14, INK, 'center', 900);
  drawTimeDial(ctx, W - 172, 108, 52, G.timeIdx, TIME_TABLE.map(x => x.name));
  button(36, H - 108, 210, 48, '🎣 Fish here', () => { G.screen = 'fish'; placeSeam(); });
  button(262, H - 108, 210, 48, '📖 Log & Shop', () => { G.screen = 'log'; }, TEAL);
  footer('Click a spot or press 1-9,0,Q-W-E-R · T hour · stronger ARUS = bigger fish on the seam');
}

function drawLogScreen(t) {
  drawScene(t);
  ctx.fillStyle = 'rgba(11,59,77,0.55)';
  ctx.fillRect(0, 0, W, H);
  bigTitle(ctx, G.logTab === 'log' ? 'CATCH LOG' : 'MARKET & GEAR SHOP', W / 2, 52, 42, CREAM, INK);
  button(W / 2 - 230, 84, 220, 44, '📖 Catch Log', () => { G.logTab = 'log'; }, G.logTab === 'log' ? CORAL : TEAL);
  button(W / 2 + 10, 84, 220, 44, '🛒 Shop', () => { G.logTab = 'shop'; }, G.logTab === 'shop' ? CORAL : TEAL);
  const s = daySummary(G.day);
  if (G.logTab === 'log') {
    panel(ctx, 36, 146, 796, 540, 18);
    label(ctx, `${SPECIES_TABLE.length} species — mastery ★ per fish, best weight each`, 434, 170, 19, INK, 'center', 900);
    SPECIES_TABLE.forEach((sp, i) => {
      const col = i % 10, row = Math.floor(i / 10);
      const x = 76 + col * 79, y = 222 + row * 86;
      const m = masteryFor(G.day, sp.id);
      ctx.beginPath();
      ctx.roundRect(x - 37, y - 36, 74, 80, 9);
      ctx.fillStyle = m.count ? 'rgba(46,196,182,0.16)' : 'rgba(23,58,77,0.07)';
      ctx.fill();
      drawFishSpecies(ctx, sp, x, y - 12, 60, 1, t, { shadow: !m.count, alpha: m.count ? 1 : 0.4, leap: 0 });
      label(ctx, sp.name.length > 15 ? sp.name.slice(0, 14) + '…' : sp.name, x, y + 16, 9.5, INK, 'center', 800);
      label(ctx, m.count ? `${'★'.repeat(m.stars)}${'☆'.repeat(3 - m.stars)} ${m.bestKg.toFixed(1)}kg` : '—',
        x, y + 32, 10.5, m.count ? CORAL : '#8aa', 'center', 900);
    });
    panel(ctx, 852, 146, 392, 540, 18);
    label(ctx, `DAY ${G.day.day} AT MARKET`, 1048, 176, 21, INK, 'center', 900);
    label(ctx, `${s.caught} fish · ${s.totalKg.toFixed(1)} kg · ${s.casts} casts`, 1048, 208, 17, TEAL, 'center', 800);
    label(ctx, `Unsold value: ${dayValue(G.day)}◉`, 1048, 240, 20, INK, 'center', 900);
    label(ctx, s.best ? `Best today: ${s.best.name} ${s.best.kg.toFixed(1)} kg` : 'Best today: —', 1048, 270, 16, INK, 'center', 700);
    G.day.catches.slice(-4).forEach((c, i) => {
      label(ctx, `${c.name}  ${c.kg.toFixed(1)} kg  ${c.value}◉`, 1048, 302 + i * 24, 15, INK, 'center', 700);
    });
    label(ctx, 'LEDGER · FORECAST', 1048, 408, 15, TEAL, 'center', 900);
    ledgerRows(G.day).slice(-3).forEach((r, i) => {
      label(ctx, `Day ${r.day}: sold ${r.soldCoins}◉ · contracts ${r.contractsDone}`, 1048, 432 + i * 22, 14, INK, 'center', 700);
    });
    forecastFor(G.day.day).forEach((f, i) => {
      label(ctx, `Day ${f.day}: ${f.weather.icon} ${f.weather.name}`, 1048, 500 + i * 20, 13.5, CORAL, 'center', 800);
    });
    button(922, 512, 252, 52, `Sell all (+${dayValue(G.day)}◉)`, () => {
      const got = sellAll(G.day);
      G.coins += got;
      say(`Sold the day's catch for ${got}◉`, TEAL);
    });
    label(ctx, `Purse: ${G.coins}◉ · Contracts ${G.contractsDone.size}/${CONTRACT_BOARD.length}`, 1048, 596, 17, INK, 'center', 900);
    const next = CONTRACT_BOARD.find(c => !G.contractsDone.has(c.id));
    if (next) label(ctx, `Next contract: ${next.title} (+${next.reward}◉)`, 1048, 628, 14, CORAL, 'center', 800);
  } else {
    panel(ctx, 36, 146, 1208, 540, 18);
    label(ctx, `Purse ${G.coins}◉ — ${GEAR_SHELF.length} gear: cast power, lure depth, line tolerance, reel drag, bait family`, W / 2, 170, 17, INK, 'center', 900);
    const kinds = [['rod', 'RODS'], ['lure', 'LURES'], ['line', 'LINES'], ['reel', 'REELS'], ['bait', 'BAITS']];
    kinds.forEach(([kind, title], ki) => {
      const x = 52 + ki * 242;
      label(ctx, title, x + 114, 192, 15, TEAL, 'center', 900);
      GEAR_SHELF.filter(g => g.kind === kind).forEach((g, i) => {
        const y = 222 + i * 47;
        const owned = G.owned.has(g.id), equipped = G.gear[kind] === g.id;
        ctx.beginPath();
        ctx.roundRect(x, y - 21, 228, 43, 10);
        ctx.fillStyle = equipped ? 'rgba(255,183,3,0.35)' : owned ? 'rgba(46,196,182,0.15)' : 'rgba(23,58,77,0.06)';
        ctx.fill();
        ctx.strokeStyle = equipped ? GOLD : 'rgba(23,58,77,0.3)';
        ctx.lineWidth = equipped ? 3 : 1.5;
        ctx.stroke();
        label(ctx, g.name, x + 10, y - 8, 13, INK, 'left', 900);
        label(ctx, g.desc.length > 34 ? g.desc.slice(0, 33) + '…' : g.desc, x + 10, y + 9, 10.5, TEAL, 'left', 700);
        label(ctx, equipped ? 'EQUIPPED' : owned ? 'equip' : `${g.price}◉`,
          x + 218, y - 8, 12.5, equipped ? CORAL : INK, 'right', 900);
        G.buttons.push({
          x, y: y - 21, w: 228, h: 43, fn: () => {
            if (owned) { G.gear[kind] = g.id; }
            else if (G.coins >= g.price) {
              G.coins -= g.price; G.owned.add(g.id); G.gear[kind] = g.id;
              sound(a => a.catchChime(false));
            } else say('Not enough coins — sell fish first!', CORAL);
          },
        });
      });
    });
  }
  if (G.msg && G.msgT > 0) drawMessage(ctx, W, G.msg.text, G.msg.fill || INK);
  button(36, H - 108, 210, 48, '🎣 Back to fishing', () => { G.screen = 'fish'; });
  footer('L log · B shop · Esc back · contracts unlock hidden water');
}

function drawTitleScreen(t) {
  const sp = spotById('current-seam'), tm = timeById('dawn');
  const keepSpot = G.spotId, keepTime = G.timeIdx, keepSeam = G.seam;
  G.spotId = 'current-seam'; G.timeIdx = 0;
  G.seam = { x: 655, width: 150, strength: 0.9 };
  drawScene(t);
  const gt = speciesById('giant-trevally');
  drawSplash(ctx, 905, HORIZON + 138, 1.6, (t * 1.3) % 1, 30);
  drawFishSpecies(ctx, gt, 905, HORIZON + 18, 405, -1, t, { leap: 0.9, mouthOpen: false });
  drawJukung(ctx, 330, 500, 1.18, t, { lean: 0.05, sail: true });
  drawFisherman(ctx, 360, 432, 1.18, { rodAngle: -0.62, bend: 0.45, reel: true, lean: 0.3 }, t);
  G.spotId = keepSpot; G.timeIdx = keepTime; G.seam = keepSeam;
  bigTitle(ctx, 'ARUS DAWN', W / 2, 96, 96, GOLD, INK);
  bigTitle(ctx, 'Jukung of the Current Seam', W / 2, 158, 34, '#ffffff', INK);
  chip(ctx, W / 2 - 300, 202, 'CAST THE SEAM ×2', TEAL, '#fff', 18);
  chip(ctx, W / 2 - 66, 202, 'READ THE BITE', CORAL, '#fff', 18);
  chip(ctx, W / 2 + 158, 202, 'FIGHT THE TENSION', INK, CREAM, 18);
  button(W / 2 - 330, 640, 200, 56, '▶  FISH', () => { G.screen = 'fish'; placeSeam(); });
  button(W / 2 - 100, 640, 200, 56, '🗺  SPOTS', () => { G.screen = 'spots'; }, TEAL);
  button(W / 2 + 130, 640, 200, 56, '📖  LOG', () => { G.screen = 'log'; }, INK);
  footer('Hold to cast · hook on the TAKE · reel when it turns, ease off when it runs');
}

function draw(t) {
  G.buttons = [];
  if (G.screen === 'title') drawTitleScreen(t);
  else if (G.screen === 'spots') drawSpotsScreen(t);
  else if (G.screen === 'log') drawLogScreen(t);
  else drawFishScreen(t);
  if (G.paused) {
    ctx.fillStyle = 'rgba(11,59,77,0.55)';
    ctx.fillRect(0, 0, W, H);
    bigTitle(ctx, 'PAUSED', W / 2, H / 2, 64, CREAM, INK);
  }
}

// shots
function stageShot(name) {
  G.t = 2.35;
  if (name === 'title') { G.screen = 'title'; return; }
  if (name === 'spots') {
    G.screen = 'spots'; G.spotId = 'current-seam'; G.timeIdx = 2;
    for (const id of ['reef-pass', 'pearl-beds', 'moon-channel']) G.unlocked.add(id);
    return;
  }
  if (name === 'log') {
    G.screen = 'log'; G.logTab = 'log'; G.coins = 2486;
    G.day = createDay(6);
    G.weather = weatherForDay(6); G.season = seasonForDay(6);
    const picks = [
      ['indian-mackerel', 0.8, 13], ['red-snapper', 2.6, 6], ['coral-trout', 3.1, 5],
      ['giant-trevally', 26.4, 3], ['mahi-mahi', 7.2, 4], ['sailfish', 24.5, 2],
      ['parrotfish', 1.9, 12], ['yellowfin-tuna', 16.8, 2], ['grouper', 5.4, 3],
      ['spanish-mackerel', 4.2, 5], ['napoleon-wrasse', 9.6, 1], ['golden-trevally', 6.3, 2],
      ['permit', 5.1, 2], ['bonefish', 3.4, 4], ['tarpon', 18.2, 1], ['barramundi', 8.7, 3],
      ['coelacanth', 42.0, 1], ['swordfish', 88.0, 1], ['clown-triggerfish', 1.2, 6],
      ['emperor-angelfish', 0.9, 5], ['moray-eel', 6.8, 2], ['rainbow-runner', 4.9, 3],
    ];
    for (const [id, kg, n] of picks) {
      const sp = speciesById(id);
      if (sp) for (let i = 0; i < n; i++) addCatch(G.day, sp, kg * (0.7 + i * 0.05));
    }
    G.day.casts = 41;
    G.day.ledger = [
      { day: 4, soldCoins: 1840, contractsDone: 3 },
      { day: 5, soldCoins: 2960, contractsDone: 4 },
    ];
    G.contractsDone = new Set(CONTRACT_BOARD.slice(0, 9).map(c => c.id));
    return;
  }
  G.screen = 'fish';
  G.spotId = 'current-seam'; G.timeIdx = 0;
  G.coins = 486; G.day = createDay(2); G.day.casts = 14;
  for (const [id, kg] of [['red-snapper', 2.6], ['mahi-mahi', 7.2], ['coral-trout', 3.1],
    ['spanish-mackerel', 4.2], ['grouper', 5.4], ['yellowfin-tuna', 16.8], ['parrotfish', 1.9]]) {
    addCatch(G.day, speciesById(id), kg);
  }
  G.contractsDone = new Set(CONTRACT_BOARD.slice(0, 9).map(c => c.id));
  G.weather = weatherForDay(9); G.season = seasonForDay(9);
  G.seam = { x: 905, width: 190, strength: 0.98 };
  const gt = speciesById('giant-trevally');
  G.hooked = { species: gt, kg: 26.4, onSeam: true };
  G.fight = createFight(gt, 26.4, gearOf('line'), gearOf('reel'));
  G.fight.dist = 0.55; G.fight.tension = 0.62; G.fight.stamina = 0.58;
  G.fight.phase = 'turn'; G.fight.perfect = true;
  G.phase = 'fight';
  G.reelHeld = true;
  G.banner = { text: 'PERFECT HOOK!', sub: 'Giant Trevally · 26.4 kg · ON THE SEAM ×2', t: 0.4 };
}

// input
function ensureAudio() { if (!G.audio) G.audio = createAudio(); G.audio.resume(); }
function press(x, y) {
  ensureAudio();
  for (const b of G.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
  }
  if (G.screen !== 'fish') return;
  if (G.phase === 'ready') startCharge();
  else if (G.phase === 'waiting') tryHook();
  else if (G.phase === 'fight') G.reelHeld = true;
  else if (G.phase === 'landed') { G.card = null; endCast(true); }
}
function release() {
  if (G.screen !== 'fish') return;
  if (G.charging) releaseCast();
  G.reelHeld = false;
}
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  press((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
});
canvas.addEventListener('pointerup', release);
addEventListener('keydown', e => {
  if (e.repeat) return;
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    if (G.screen === 'title') { G.screen = 'fish'; placeSeam(); }
    else press(-1, -1);
  } else if (SPOT_KEYS.includes(k)) {
    const s = SPOT_TABLE[SPOT_KEYS.indexOf(k)];
    if (s && G.unlocked.has(s.id)) { G.spotId = s.id; G.screen = 'fish'; placeSeam(); }
    else if (s) say(`${s.name} is locked — finish its contract`, CORAL);
  } else if (k === 't') { G.timeIdx = (G.timeIdx + 1) % 4; placeSeam(); }
  else if (k === 'l') { G.screen = 'log'; G.logTab = 'log'; }
  else if (k === 'b') { G.screen = 'log'; G.logTab = 'shop'; }
  else if (k === 'm') { if (G.audio) say(G.audio.toggleMute() ? 'Muted' : 'Sound on'); }
  else if (k === 'p') G.paused = !G.paused;
  else if (k === 'escape') G.screen = G.screen === 'fish' ? 'title' : 'fish';
});
addEventListener('keyup', e => { if (e.key === ' ') release(); });

// boot
placeSeam();
if (SHOT) stageShot(SHOT);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT && !G.paused) update(dt);
  draw(G.t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
