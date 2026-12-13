// cast-fight.js — mesin cast, seam, pilih spesies, dan fight ARUS DAWN.
// Logika murni: tidak menggambar apa pun. main.js membaca state dan
// events dari sini lalu melukisnya di canvas.

import { speciesForSpot } from './data-species.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Stat data bisa ditulis 0..1 atau skala 1..10; normalkan ke ~0..1.
function stat01(v, fallback) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return v > 1.5 ? clamp(v / 10, 0.05, 1) : clamp(v, 0.05, 1.2);
}

// RNG deterministik (mulberry32): seed sama -> urutan sama persis.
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

// Jarak lemparan 120..620 px. Kurva pangkat membuat power rendah terasa
// pendek dan power penuh benar-benar meluncur; rod kuat menggeser kurva.
export function castDistance(power01, rod) {
  const p = clamp(power01 || 0, 0, 1);
  const raw = rod && rod.stats ? rod.stats.power : undefined;
  let rodFactor = 1;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    // power rod di data 0.35 (bambu) .. 1 (legenda): petakan ke faktor
    // jarak ~0.86..1.18, jadi rod awal mentok ~547px, legenda 620px.
    rodFactor = raw > 1.5 ? clamp(0.72 + raw * 0.11, 0.8, 1.35)
      : 0.68 + clamp(raw, 0, 1) * 0.5;
  }
  return Math.round(clamp(120 + 500 * Math.pow(p, 1.25) * rodFactor, 120, 620));
}

// Mendarat di pita arus (seam) = peluang ikan bagus berlipat.
export function seamBonus(landX, seam) {
  if (!seam) return { onSeam: false, mult: 1 };
  const onSeam = Math.abs(landX - seam.x) < seam.width / 2;
  return { onSeam, mult: onSeam ? 2 : 1 };
}

const RARITY_WEIGHT = [0, 100, 55, 28, 13, 5];

// Pilih spesies dari pool spot. Rarity tinggi langka; seam menaikkan
// bobot rarity>=3 (x3) dan ikan berbadan besar; bait menarik rarity
// dan tag yang cocok profil/spot memberi bonus besar.
export function pickSpecies(rng, spotId, timeId, onSeam, bait) {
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
      w *= 1 + clamp((s.maxKg || 0) / 24, 0, 1.1); // badan besar ikut naik
    }
    w *= 1 + attract * (rarity - 1) * 0.4;
    if (tag === 'any') w *= 1.15; // umpan serbaguna: sedikit untuk semua
    else if (tag && (s.profile === tag || (s.spots && s.spots.includes(tag)))) {
      w *= 2.2;
    }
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

// Berat miring ke kecil (pangkat >1); di seam distribusi bergeser besar.
export function rollWeight(rng, species, onSeam) {
  const f = Math.pow(rng(), onSeam ? 0.72 : 2.2);
  const kg = species.minKg + (species.maxKg - species.minKg) * f;
  return clamp(Math.round(kg * 10) / 10, species.minKg, species.maxKg);
}

// Jadwal "tell" sebelum TAKE: 1-3 nibble palsu, lalu satu take di akhir.
// Rarity tinggi = lebih lama menunggu dan lebih banyak tipuan.
export function tellSchedule(rng, species) {
  const rarity = clamp(species.rarity || 1, 1, 5);
  let nibbles = 1 + Math.floor(rng() * 2); // 1-2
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

// Jendela hook saat TAKE; perfectWindow adalah zona hook sempurna di
// awal jendela. Hook sempurna sebelumnya melebarkan jendela berikutnya.
export function hookWindow(perfect) {
  return { window: perfect ? 0.68 : 0.55, perfectWindow: 0.18 };
}

function phaseDuration(phase, state, rng) {
  const tired = 1 - state.stamina; // ikan lelah: run makin pendek
  if (phase === 'run') return (1.45 + rng() * 0.85) * (1 - tired * 0.35);
  if (phase === 'turn') return 1.5 + rng() * 0.9;
  return 0.7 + rng() * 0.5; // shake
}

function nextPhase(state, rng) {
  if (state.phase === 'run') return rng() < 0.78 ? 'turn' : 'shake';
  if (state.phase === 'turn') {
    return rng() < 0.35 + state.shakeN * 0.4 ? 'shake' : 'run';
  }
  return rng() < 0.62 ? 'run' : 'turn'; // sesudah shake
}

// State fight. dist 1 = jauh di seam, 0 = di sisi jukung.
// tension 0..1.3; di atas 1 tali mulai menyerah (overT menumpuk).
export function createFight(species, kg, line) {
  const fight = species.fight || {};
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
    // internal
    t: 0,
    overT: 0,
    lineTol,
    warned: false,
    size: clamp(0.55 + kg / 16, 0.55, 1.95),
    speedN: stat01(fight.speed, 0.5),
    staminaN: stat01(fight.stamina, 0.5),
    shakeN: stat01(fight.shake, 0.5),
  };
  state.dir = Math.random() < 0.5 ? -1 : 1;
  return state;
}

// Satu langkah fight. reeling = pemain menahan reel frame ini.
// Mengembalikan events: perubahan fase, 'snap-warning', dan hasil akhir.
// Permainan benar: lepas saat run, reel saat turn, hati-hati saat shake.
// Ikan sedang ~8-15 detik; raksasa jauh lebih lama dan mudah memutus tali.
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

  const vigor = 0.3 + 0.7 * state.stamina; // lelah = lemah
  const strength = (0.55 + state.speedN * 0.75) * state.size * vigor;
  const reelRate = 0.27 / (0.75 + 0.45 * state.size);
  let target; // target tension fase ini
  let rate; // seberapa cepat tension mengejar target

  if (state.phase === 'run') {
    // Ikan lari menjauh. Menahan reel di sini = tali menjerit.
    state.dist += dt * 0.05 * strength * (reeling ? 0.55 : 1);
    state.stamina -= dt * 0.018 * vigor;
    target = reeling ? 0.98 + 0.18 * strength : 0.42 + 0.15 * strength;
    rate = reeling ? 1.6 : 2.2;
  } else if (state.phase === 'turn') {
    // Ikan berbalik ke jukung: saatnya reel, dist & stamina turun.
    if (reeling) {
      state.dist -= dt * reelRate * (1.15 - 0.45 * state.stamina);
      state.stamina -= dt * 0.14 / ((0.6 + state.staminaN) * Math.sqrt(state.size));
    } else {
      state.dist += dt * 0.008 * strength;
      state.stamina += dt * 0.012; // napas kembali kalau dibiarkan
    }
    target = reeling ? 0.58 + 0.18 * strength : 0.2;
    rate = 2.4;
  } else {
    // Head-shake: tension berosilasi liar, reel hanya dapat sedikit.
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
    // Jinak: reel menariknya pulang dengan cepat, tension rendah.
    state.stamina = 0;
    if (reeling) state.dist -= dt * 0.24;
    target = Math.min(target, reeling ? 0.45 : 0.15);
  }
  state.stamina = clamp(state.stamina, 0, 1);
  state.tension = clamp(
    state.tension + (target - state.tension) * Math.min(1, dt * rate),
    0, 1.3);

  // Peringatan sebelum tali putus, sekali per lonjakan.
  if (state.tension > 0.92 && !state.warned) {
    state.warned = true;
    events.push('snap-warning');
  } else if (state.tension < 0.78) {
    state.warned = false;
  }

  // Tension >1 terlalu lama (melewati toleransi line) = snapped.
  if (state.tension > 1) state.overT += dt;
  else state.overT = Math.max(0, state.overT - dt * 1.6);

  if (state.overT > state.lineTol) state.over = 'snapped';
  else if (state.dist <= 0.02) state.over = 'landed';
  else if (state.dist >= 1.24) state.over = 'escaped';
  if (state.over) events.push(state.over);
  state.dist = clamp(state.dist, 0, 1.3);
  return events;
}
