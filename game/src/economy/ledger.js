import { DERBY, LINE, LOADOUT, STARTING_PURSE } from '../config.js';
import { BAITS_BY_ID } from '../data/baits.js';

export function multiplier(feeds) {
  return 1 + 0.5 * feeds;
}

export function landedValue(base, feeds) {
  return base * multiplier(feeds);
}

export function createLedger(previousLog = []) {
  return {
    startingPurse: STARTING_PURSE, purse: STARTING_PURSE, hp: LINE.maxHP,
    catchValue: 0, baseValue: 0, feeds: 0, longestChain: 0,
    log: new Set(previousLog), landed: [], cooler: [], sales: [], losses: [],
    orders: new Set(), orderIncome: 0, costs: 0, expenses: [],
    bait: { nightcrawler: 0, 'glow-jig': 0 },
  };
}

export function recordExpense(ledger, label, amount) {
  if (amount > ledger.purse) return false;
  ledger.purse -= amount;
  ledger.costs += amount;
  ledger.expenses.push({ label, amount });
  return true;
}

export function buyBait(ledger, id, quantity = 1) {
  const bait = BAITS_BY_ID[id];
  if (!bait || !Number.isInteger(quantity) || quantity < 1 ||
      (bait.reusable && (quantity !== 1 || ledger.bait[id]))) return false;
  if (!recordExpense(ledger, bait.name, bait.price * quantity)) return false;
  ledger.bait[id] += quantity;
  return true;
}

export function useBait(ledger, id) {
  if (!ledger.bait[id]) return false;
  if (!BAITS_BY_ID[id].reusable) ledger.bait[id] -= 1;
  return true;
}

export function damageLine(ledger, amount) {
  ledger.hp = Math.max(0, ledger.hp - amount);
}

export function snapLine(ledger) {
  ledger.hp = Math.min(ledger.hp, LINE.snapHP);
}

export function repairLine(ledger) {
  const amount = Math.min(Math.floor(ledger.purse / DERBY.repairCostPerHP), LINE.maxHP - ledger.hp);
  if (amount > 0 && recordExpense(ledger, 'Repair', amount * DERBY.repairCostPerHP)) {
    ledger.hp += amount;
  }
  return amount * DERBY.repairCostPerHP;
}

export function landFish(ledger, fish, feeds, time) {
  if (ledger.cooler.length >= LOADOUT.coolerCapacity) return null;
  const value = landedValue(fish.base, feeds);
  const row = { number: ledger.landed.length + 1, fish, feeds, time, value, mult: multiplier(feeds) };
  ledger.landed.push(row);
  ledger.cooler.push(row);
  ledger.log.add(fish.id);
  ledger.catchValue += value;
  ledger.baseValue += fish.base;
  ledger.feeds += feeds;
  ledger.longestChain = Math.max(ledger.longestChain, feeds + 1);
  return row;
}

export function cutFish(ledger, row) {
  const index = ledger.cooler.indexOf(row);
  if (index < 0) return null;
  ledger.cooler.splice(index, 1);
  return row.fish.rung + 1;
}

export function recordLoss(ledger, fish, feeds, time) {
  const loss = { fish, feeds, time, value: landedValue(fish.base, feeds), hpBefore: ledger.hp };
  snapLine(ledger);
  ledger.losses.push({ ...loss, hpAfter: ledger.hp });
}

export function netDay(ledger) {
  return ledger.sales.reduce((total, sale) => total + sale.subtotal, 0) + ledger.orderIncome - ledger.costs;
}
