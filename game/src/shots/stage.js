import { LINE, LOADOUT } from '../config.js';
import { ORDERS } from '../data/orders.js';
import { RIVALS } from '../data/rivals.js';
import { SPECIES, SPECIES_BY_ID } from '../data/species.js';
import {
  buyBait, createLedger, damageLine, landFish, netDay, recordLoss, repairLine, useBait,
} from '../economy/ledger.js';
import { sellCooler } from '../economy/market.js';
import { apexAtBell, travelMinutes } from '../economy/travel.js';
import { DAY3_SCRIPT, DAY3_TOTALS, PREVIOUS_LOG } from './day3_script.js';

function assertFields(label, actual, expected) {
  for (const [key, value] of Object.entries(expected)) {
    console.assert(JSON.stringify(actual[key]) === JSON.stringify(value),
      `${label} ${key}: expected ${JSON.stringify(value)}, got ${JSON.stringify(actual[key])}`);
  }
}

function minuteOfDay(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function replayDay3() {
  const ledger = createLedger(PREVIOUS_LOG);
  const sheets = {};
  let strike = null;
  let bell = null;
  const buy = ({ bait, quantity, cost, time }) => {
    const before = ledger.purse;
    const bought = buyBait(ledger, bait, quantity);
    console.assert(bought && before - ledger.purse === cost, `${time} bait purchase`);
  };

  for (const event of DAY3_SCRIPT) {
    const { time, type } = event;
    const minute = minuteOfDay(time);
    const fish = SPECIES_BY_ID[event.fish];

    if (type === 'buy') {
      buy(event);
    } else if (type === 'bell') {
      bell = event;
      console.assert(apexAtBell(minute, event.spot) === event.apex, `${time} apex bell`);
    } else if (type === 'arrival') {
      console.assert(travelMinutes('pier', event.spot) === event.duration, `${time} rowing duration`);
    } else if (type === 'strike') {
      const cast = useBait(ledger, 'glow-jig');
      console.assert(cast, `${time} Glow Jig cast`);
      damageLine(ledger, event.feeds * LINE.steelLeaderFray + event.redline);
      strike = { fish, predator: SPECIES_BY_ID[event.predator], feeds: event.feeds };
    } else if (type === 'land' || type === 'loss') {
      if (strike) {
        console.assert(fish === strike.predator && event.feeds === strike.feeds + 1, `${time} strike transfer`);
        // The strike preview still has the Angler on the hook.
        damageLine(ledger, LINE.steelLeaderFray);
        strike = null;
      } else {
        const bait = fish.spot === 'trench' ? 'glow-jig' : 'nightcrawler';
        const cast = useBait(ledger, bait);
        console.assert(cast, `${time} ${bait} cast`);
        damageLine(ledger, event.feeds * LINE.steelLeaderFray + event.redline);
      }
      if (type === 'land') {
        const row = landFish(ledger, fish, event.feeds, time);
        console.assert(row, `${time} cooler has room to land`);
      } else {
        recordLoss(ledger, fish, event.feeds, time);
        const { value, hpBefore, hpAfter } = event;
        assertFields(`${time} lost chain`, ledger.losses.at(-1), { value, hpBefore, hpAfter });
      }
    } else if (type === 'sale') {
      if (event.repair) console.assert(ledger.hp === event.hpBefore, `${time} HP before repair`);
      const sale = sellCooler(ledger, time);
      assertFields(`${time} market`, { ...sale, orders: sale.orders.map(order => order.id) },
        { subtotal: event.subtotal, bonus: event.bonus, orders: event.orders });
      if (event.repair) {
        const repair = repairLine(ledger);
        console.assert(repair === event.repair, `${time} repair cost`);
        buy(event);
      }
      sale.purseAfter = ledger.purse;
      console.assert(sale.purseAfter === event.purse, `${time} purse after sale`);
    } else if (type === 'frame') {
      const running = {
        catchValue: ledger.catchValue, caught: ledger.landed.length, feeds: ledger.feeds,
        log: ledger.log.size, cooler: ledger.cooler.length, hp: ledger.hp, purse: ledger.purse,
      };
      assertFields(`Sheet ${event.sheet}`, running, event.expected);
      sheets[event.sheet] = {
        sheet: event.sheet, time, minute, spot: event.spot, strike, bell, running,
        ledger: structuredClone(ledger),
      };
    }
  }

  const net = netDay(ledger);
  const gap = RIVALS.find(rival => rival.id === DAY3_TOTALS.chase.rival).net - net;
  assertFields('Day 3', {
    subtotals: ledger.sales.map(sale => sale.subtotal),
    startingPurse: ledger.startingPurse, purse: ledger.purse, net,
    baseValue: ledger.baseValue, chainBonus: ledger.catchValue - ledger.baseValue,
    orderIncome: ledger.orderIncome, orders: ledger.orders.size,
    costs: ledger.costs, longestChain: ledger.longestChain,
    speciesCount: SPECIES.length, coolerCapacity: LOADOUT.coolerCapacity,
    missedOrders: ORDERS.filter(order => !ledger.orders.has(order.id)).map(order => order.id),
    unlogged: SPECIES.filter(fish => !ledger.log.has(fish.id)).map(fish => fish.id).sort(),
    chase: { rival: DAY3_TOTALS.chase.rival, gap, bankedLead: ledger.losses[0].value - gap },
  }, { ...DAY3_TOTALS, unlogged: [...DAY3_TOTALS.unlogged].sort() });
  console.assert(ledger.purse === ledger.startingPurse + net, 'Day 3 purse reconciliation');
  return sheets;
}

export function stagedSheet(search = globalThis.location?.search ?? '') {
  const shot = new URLSearchParams(search).get('shot');
  return /^[1-4]$/.test(shot ?? '') ? replayDay3()[shot] : null;
}
