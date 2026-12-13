// day-log.js — catches, mastery, ledger, contracts (pure logic).
import { CONTRACT_BOARD } from './data-gear.js';

export const MASTERY_TIERS = [
  { stars: 1, count: 1 },
  { stars: 2, count: 5 },
  { stars: 3, count: 12 },
];
export function masteryStars(count) {
  let stars = 0;
  for (const t of MASTERY_TIERS) if (count >= t.count) stars = t.stars;
  return stars;
}

function ensureLog(log) {
  if (!log.speciesLog) log.speciesLog = {};
  if (!log.ledger) log.ledger = [];
  if (log.contractsDone === undefined) log.contractsDone = 0;
  return log;
}
function tally(log, speciesId, kg) {
  ensureLog(log);
  const row = log.speciesLog[speciesId] || { count: 0, bestKg: 0, totalKg: 0 };
  row.count++;
  row.totalKg = Math.round((row.totalKg + kg) * 10) / 10;
  if (kg > row.bestKg) row.bestKg = kg;
  log.speciesLog[speciesId] = row;
  return row;
}

export function masteryFor(log, speciesId) {
  ensureLog(log);
  const row = log.speciesLog[speciesId] || { count: 0, bestKg: 0, totalKg: 0 };
  const stars = masteryStars(row.count);
  const next = MASTERY_TIERS.find((t) => t.stars === stars + 1);
  return { speciesId, ...row, stars, nextAt: next ? next.count : null };
}

export function recordCatch(log, species, kg) {
  if (Array.isArray(log.catches)) return addCatch(log, species, kg);
  tally(log, species.id ?? species, kg);
  return masteryFor(log, species.id ?? species);
}

export function createDay(dayNum, carry) {
  const log = ensureLog(carry ? { speciesLog: carry.speciesLog, ledger: carry.ledger } : {});
  return {
    day: dayNum,
    catches: [],
    soldToday: [],
    coinsEarned: 0,
    casts: 0,
    bestKg: 0,
    bestBySpecies: {},
    speciesLog: log.speciesLog,
    ledger: log.ledger,
    contractsDone: 0,
  };
}

export function addCatch(day, species, kg) {
  if (!day.bestBySpecies) day.bestBySpecies = {};
  const prevBest = day.bestBySpecies[species.id];
  const record = prevBest === undefined || kg > prevBest;
  if (record) day.bestBySpecies[species.id] = kg;
  if (kg > day.bestKg) day.bestKg = kg;
  const row = tally(day, species.id, kg);
  const entry = {
    speciesId: species.id,
    name: species.name,
    kg,
    value: Math.round(kg * species.price),
    record,
    stars: masteryStars(row.count),
  };
  day.catches.push(entry);
  return entry;
}

export function dayValue(day) {
  return day.catches.reduce((sum, c) => sum + c.value, 0);
}

export function recordContractDone(log, n = 1) {
  ensureLog(log);
  log.contractsDone += n;
  const row = log.ledger.find((r) => r.day === log.day);
  if (row) row.contractsDone = log.contractsDone;
  return log.contractsDone;
}

export function sellAll(day) {
  ensureLog(day);
  const coins = dayValue(day);
  day.soldToday.push(...day.catches);
  day.catches = [];
  day.coinsEarned += coins;
  let row = day.ledger.find((r) => r.day === day.day);
  if (!row) {
    row = { day: day.day, soldCoins: 0, contractsDone: day.contractsDone };
    day.ledger.push(row);
  }
  row.soldCoins += coins;
  row.contractsDone = day.contractsDone;
  return coins;
}

export function ledgerRows(log) {
  ensureLog(log);
  const rows = log.ledger.map((r) => ({ ...r }));
  if (log.day !== undefined && log.coinsEarned > 0 &&
      !rows.some((r) => r.day === log.day)) {
    rows.push({ day: log.day, soldCoins: log.coinsEarned, contractsDone: log.contractsDone });
  }
  return rows.sort((a, b) => a.day - b.day);
}

// Newly fulfilled contracts (sold or not).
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

export function daySummary(day) {
  const all = day.catches.concat(day.soldToday);
  let totalKg = 0;
  let best = null;
  for (const c of all) {
    totalKg += c.kg;
    if (!best || c.kg > best.kg) best = { name: c.name, kg: c.kg };
  }
  ensureLog(day);
  const mastered = Object.values(day.speciesLog)
    .filter((r) => masteryStars(r.count) >= 3).length;
  return {
    casts: day.casts,
    caught: all.length,
    totalKg: Math.round(totalKg * 10) / 10,
    value: day.coinsEarned + dayValue(day),
    best,
    mastered,
    ledger: ledgerRows(day),
  };
}
