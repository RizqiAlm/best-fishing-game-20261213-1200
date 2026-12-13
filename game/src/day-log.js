// day-log.js — catatan satu hari memancing ARUS DAWN: tangkapan,
// penjualan, rekor per spesies, dan kontrak papan pesanan.
// Logika murni; main.js yang menggambar log dan papan kontrak.

import { CONTRACT_BOARD } from './data-gear.js';

export function createDay(dayNum) {
  return {
    day: dayNum,
    catches: [], // belum terjual
    soldToday: [], // sudah dijual hari ini (kontrak tetap menghitungnya)
    coinsEarned: 0,
    casts: 0,
    bestKg: 0,
    bestBySpecies: {}, // speciesId -> kg terbesar sejauh ini
  };
}

// Tambah tangkapan. record = terbesar untuk spesies itu sejauh ini
// (termasuk tangkapan pertamanya). value = koin bila dijual.
export function addCatch(day, species, kg) {
  const prevBest = day.bestBySpecies[species.id];
  const record = prevBest === undefined || kg > prevBest;
  if (record) day.bestBySpecies[species.id] = kg;
  if (kg > day.bestKg) day.bestKg = kg;
  const entry = {
    speciesId: species.id,
    name: species.name,
    kg,
    value: Math.round(kg * species.price),
    record,
  };
  day.catches.push(entry);
  return entry;
}

// Nilai tangkapan yang masih di keranjang (belum dijual).
export function dayValue(day) {
  return day.catches.reduce((sum, c) => sum + c.value, 0);
}

// Jual semua isi keranjang. Rekor per spesies dan catatan kontrak
// (soldToday) tetap disimpan; hanya keranjang yang dikosongkan.
export function sellAll(day) {
  const coins = dayValue(day);
  day.soldToday.push(...day.catches);
  day.catches = [];
  day.coinsEarned += coins;
  return coins;
}

// Kontrak yang baru terpenuhi dan belum ada di doneIds. Dihitung dari
// tangkapan hari ini, terjual atau belum: cukup `count` ekor speciesId
// dengan kg >= minKg. Kontrak tanpa speciesId menghitung semua ikan.
export function contractCheck(day, doneIds) {
  const all = day.catches.concat(day.soldToday);
  const fresh = [];
  for (const contract of CONTRACT_BOARD) {
    if (doneIds && doneIds.has(contract.id)) continue;
    const speciesId = contract.speciesId ?? contract.species ?? null;
    const need = contract.count ?? contract.qty ?? contract.need ?? 1;
    const minKg = contract.minKg ?? 0;
    let have = 0;
    for (const c of all) {
      if ((!speciesId || c.speciesId === speciesId) && c.kg >= minKg) have++;
    }
    if (have >= need) fresh.push(contract);
  }
  return fresh;
}

// Ringkasan akhir hari untuk layar rekap.
export function daySummary(day) {
  const all = day.catches.concat(day.soldToday);
  let totalKg = 0;
  let best = null;
  for (const c of all) {
    totalKg += c.kg;
    if (!best || c.kg > best.kg) best = { name: c.name, kg: c.kg };
  }
  return {
    casts: day.casts,
    caught: all.length,
    totalKg: Math.round(totalKg * 10) / 10,
    value: day.coinsEarned + dayValue(day),
    best,
  };
}
