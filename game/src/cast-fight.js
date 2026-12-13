// cast-fight.js — cast, seam, species pick, fight (pure logic).

import { speciesForSpot } from './data-species.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function stat01(v, fallback) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return v > 1.5 ? clamp(v / 10, 0.05, 1) : clamp(v, 0.05, 1.2);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function castDistance(power01, rod) {
  const p = clamp(power01 || 0, 0, 1);
  const raw = rod && rod.stats ? rod.stats.power : undefined;
  let rodFactor = 1;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    rodFactor = raw > 1.5 ? clamp(0.72 + raw * 0.11, 0.8, 1.35)
      : 0.68 + clamp(raw, 0, 1) * 0.5;
  }
  return Math.round(clamp(120 + 500 * Math.pow(p, 1.25) * rodFactor, 120, 620));
}

export function seamBonus(landX, seam) {
  if (!seam) return { onSeam: false, mult: 1 };
  const onSeam = Math.abs(landX - seam.x) < seam.width / 2;
  return { onSeam, mult: onSeam ? 2 : 1 };
}

// Weather: bite/rare/arus multipliers.
export const WEATHER_TABLE = [
  { id: 'dawn-glass', name: 'Glass Dawn', icon: '◌', biteMul: 1, rareMul: 1.1, arusMul: 0.9, blurb: 'Mirror water.' },
  { id: 'trade-wind', name: 'Trade Wind', icon: '≋', biteMul: 1.15, rareMul: 1, arusMul: 1.2, blurb: 'Push on the seam.' },
  { id: 'rain-squall', name: 'Rain Squall', icon: '///', biteMul: 1.3, rareMul: 1.25, arusMul: 1.1, blurb: 'Bold feeding.' },
  { id: 'spring-tide', name: 'Spring Tide', icon: '▲', biteMul: 1.2, rareMul: 1.4, arusMul: 1.5, blurb: 'Seam runs hard.' },
  { id: 'moon-glow', name: 'Moon Glow', icon: '☾', biteMul: 0.9, rareMul: 1.6, arusMul: 0.8, blurb: 'Strange visitors.' },
];
const WEATHER_W = [30, 28, 18, 14, 10];

export function weatherForDay(dayNum, rng) {
  const r = rng || mulberry32((Math.floor(dayNum || 0) * 2654435761) >>> 0);
  let roll = r() * 100;
  for (let i = 0; i < WEATHER_TABLE.length; i++) {
    roll -= WEATHER_W[i];
    if (roll < 0) return WEATHER_TABLE[i];
  }
  return WEATHER_TABLE[0];
}

// Seasons: 7-day blocks, favoured family + rareMul.
export const SEASON_TABLE = [
  { id: 'barat-monsoon', name: 'Barat Monsoon', favFamily: 'bottom', rareMul: 1.2 },
  { id: 'pancaroba-turn', name: 'Pancaroba Turn', favFamily: 'surface', rareMul: 1.1 },
  { id: 'timur-dry', name: 'Timur Dry', favFamily: 'pelagic', rareMul: 1.3 },
  { id: 'arus-dalam', name: 'Arus Dalam', favFamily: 'reef', rareMul: 1.4 },
];

export function seasonForDay(dayNum) {
  const d = ((Math.floor(dayNum || 0) % 28) + 28) % 28;
  return SEASON_TABLE[Math.floor(d / 7)];
}

export function forecastFor(dayNum) {
  const d = Math.floor(dayNum || 0);
  return [0, 1, 2].map((k) => ({
    day: d + k, weather: weatherForDay(d + k), season: seasonForDay(d + k),
  }));
}

const RARITY_WEIGHT = [0, 100, 55, 28, 13, 5];

// Weighted pick: seam/bait/weather/season bias rarity.
export function pickSpecies(rng, spotId, timeId, onSeam, bait, opts) {
  let pool = speciesForSpot(spotId, timeId) || [];
  if (!pool.length) return null;
  if (timeId) {
    const timed = pool.filter(
      (s) => !s.times || !s.times.length || s.times.includes(timeId));
    if (timed.length) pool = timed;
  }
  const stats = bait && bait.stats ? bait.stats : {};
  const attract = stat01(stats.attract, 0);
  const tag = stats.tag || (bait && bait.tag) || null;

  let total = 0;
  const weights = pool.map((s) => {
    const rarity = clamp(s.rarity || 1, 1, 5);
    let w = RARITY_WEIGHT[rarity];
    if (onSeam) {
      if (rarity >= 3) w *= 3;
      w *= 1 + clamp((s.maxKg || 0) / 24, 0, 1.1);
    }
    w *= 1 + attract * (rarity - 1) * 0.4;
    if (tag === 'any') w *= 1.15;
    else if (tag && (s.profile === tag || (s.spots && s.spots.includes(tag)))) {
      w *= 2.2;
    }
    if (tag && tag !== 'any' && s.family && s.family === tag) w *= 3;
    const wx = opts && opts.weather, sz = opts && opts.season;
    if (rarity >= 3) {
      if (wx && wx.rareMul) w *= Math.pow(wx.rareMul, rarity - 2);
      if (sz && sz.rareMul) w *= Math.pow(sz.rareMul, rarity - 2);
    }
    if (sz && s.family && s.family === sz.favFamily) w *= 1.8;
    total += w;
    return w;
  });

  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function rollWeight(rng, species, onSeam) {
  const f = Math.pow(rng(), onSeam ? 0.72 : 2.2);
  const kg = species.minKg + (species.maxKg - species.minKg) * f;
  return clamp(Math.round(kg * 10) / 10, species.minKg, species.maxKg);
}

// Nibble tells, then the TAKE.
export function tellSchedule(rng, species) {
  const rarity = clamp(species.rarity || 1, 1, 5);
  let nibbles = 1 + Math.floor(rng() * 2);
  if (rarity >= 4 && rng() < 0.75) nibbles += 1;
  nibbles = clamp(nibbles, 1, 3);
  const events = [];
  let t = 0;
  for (let i = 0; i < nibbles; i++) {
    t += 0.7 + rng() * 1.1 + rarity * 0.16;
    events.push({ at: Math.round(t * 100) / 100, kind: 'nibble' });
  }
  t += 0.9 + rng() * 1.4 + rarity * 0.24;
  events.push({ at: Math.round(t * 100) / 100, kind: 'take' });
  return events;
}

export function hookWindow(perfect) {
  return { window: perfect ? 0.68 : 0.55, perfectWindow: 0.18 };
}

function phaseDuration(phase, state, rng) {
  const tired = 1 - state.stamina;
  if (phase === 'run') return (1.45 + rng() * 0.85) * (1 - tired * 0.35);
  if (phase === 'turn') return 1.5 + rng() * 0.9;
  return 0.7 + rng() * 0.5;
}

function nextPhase(state, rng) {
  if (state.phase === 'run') return rng() < 0.78 ? 'turn' : 'shake';
  if (state.phase === 'turn') {
    return rng() < 0.35 + state.shakeN * 0.4 ? 'shake' : 'run';
  }
  return rng() < 0.62 ? 'run' : 'turn';
}

// Fight state: dist 1=seam, 0=boat; tension 0..1.3.
export function createFight(species, kg, line, reel) {
  const fight = species.fight || {};
  const rs = reel && reel.stats ? reel.stats : {};
  const reelSpeed = typeof rs.speed === 'number' && Number.isFinite(rs.speed)
    ? 0.75 + stat01(rs.speed, 0.33) * 0.75 : 1;
  const reelDrag = typeof rs.drag === 'number' && Number.isFinite(rs.drag)
    ? clamp(rs.drag > 1.5 ? rs.drag / 10 : rs.drag, 0, 1) : 0;
  const tolRaw = line && line.stats ? line.stats.tolerance : undefined;
  const lineTol = typeof tolRaw !== 'number' || !Number.isFinite(tolRaw)
    ? 0.9
    : tolRaw > 1.5 ? clamp(0.4 + tolRaw * 0.22, 0.5, 1.7)
      : clamp(0.45 + tolRaw * 0.9, 0.5, 1.7);
  const state = {
    species,
    kg,
    dist: 1,
    stamina: 1,
    tension: 0.15,
    phase: 'run',
    phaseT: 0,
    phaseDur: 1.6,
    dir: 1,
    over: null,
    perfect: false,
    t: 0,
    overT: 0,
    lineTol,
    reelSpeed,
    reelDrag,
    warned: false,
    size: clamp(0.55 + kg / 16, 0.55, 1.95),
    speedN: stat01(fight.speed, 0.5),
    staminaN: stat01(fight.stamina, 0.5),
    shakeN: stat01(fight.shake, 0.5),
  };
  state.dir = Math.random() < 0.5 ? -1 : 1;
  return state;
}

// One fight step; returns phase/warning/result events.
export function fightStep(state, dt, reeling, rng) {
  const events = [];
  if (state.over) return events;
  dt = clamp(dt || 0, 0, 0.1);
  if (dt <= 0) return events;
  state.t += dt;
  state.phaseT += dt;

  if (state.phaseT >= state.phaseDur) {
    state.phase = nextPhase(state, rng);
    state.phaseT = 0;
    state.phaseDur = phaseDuration(state.phase, state, rng);
    if (state.phase === 'run') state.dir = rng() < 0.5 ? -1 : 1;
    events.push(state.phase);
  }

  const vigor = 0.3 + 0.7 * state.stamina;
  const strength = (0.55 + state.speedN * 0.75) * state.size * vigor;
  const reelRate = 0.27 * (state.reelSpeed || 1) / (0.75 + 0.45 * state.size);
  let target;
  let rate;

  if (state.phase === 'run') {
    state.dist += dt * 0.05 * strength * (reeling ? 0.55 : 1);
    state.stamina -= dt * 0.018 * vigor;
    target = reeling ? 0.98 + 0.18 * strength : 0.42 + 0.15 * strength;
    rate = reeling ? 1.6 : 2.2;
  } else if (state.phase === 'turn') {
    if (reeling) {
      state.dist -= dt * reelRate * (1.15 - 0.45 * state.stamina);
      state.stamina -= dt * 0.14 / ((0.6 + state.staminaN) * Math.sqrt(state.size));
    } else {
      state.dist += dt * 0.008 * strength;
      state.stamina += dt * 0.012;
    }
    target = reeling ? 0.58 + 0.18 * strength : 0.2;
    rate = 2.4;
  } else {
    const osc = Math.sin(state.t * 17) * (0.22 + 0.3 * state.shakeN);
    if (reeling) {
      state.dist -= dt * reelRate * 0.3;
      state.stamina -= dt * 0.03;
    } else {
      state.dist += dt * 0.012 * strength;
    }
    target = 0.52 + osc + (reeling ? 0.3 : 0);
    rate = 6;
  }

  if (state.stamina <= 0) {
    state.stamina = 0;
    if (reeling) state.dist -= dt * 0.24 * (state.reelSpeed || 1);
    target = Math.min(target, reeling ? 0.45 : 0.15);
  }
  state.stamina = clamp(state.stamina, 0, 1);
  const drag = state.reelDrag || 0;
  if (drag > 0 && target > 0.8) {
    target = 0.8 + (target - 0.8) * (1 - 0.4 * drag);
    if (target > state.tension) rate *= 1 - 0.45 * drag;
  }
  state.tension = clamp(
    state.tension + (target - state.tension) * Math.min(1, dt * rate),
    0, 1.3);

  if (state.tension > 0.92 && !state.warned) {
    state.warned = true;
    events.push('snap-warning');
  } else if (state.tension < 0.78) {
    state.warned = false;
  }

  if (state.tension > 1) state.overT += dt;
  else state.overT = Math.max(0, state.overT - dt * 1.6);

  if (state.overT > state.lineTol) state.over = 'snapped';
  else if (state.dist <= 0.02) state.over = 'landed';
  else if (state.dist >= 1.24) state.over = 'escaped';
  if (state.over) events.push(state.over);
  state.dist = clamp(state.dist, 0, 1.3);
  return events;
}
