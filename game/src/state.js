import { DAY, DERBY } from './config.js';
import { buyBait, createLedger } from './economy/ledger.js';
import { createRng } from './rng.js';
import { PREVIOUS_LOG } from './shots/day3_script.js';

export function createState(seed = Date.now()) {
  const ledger = createLedger(PREVIOUS_LOG);
  buyBait(ledger, 'nightcrawler', DERBY.dawnNightcrawlers);
  return {
    ledger, rng: createRng(seed), minute: DAY.start, spot: 'pier', scene: 'title',
    apex: null, trip: null, cutRung: null, marketSale: null, landPop: null,
    phase: 'ready', x: 760, y: 330, elapsed: 0, tension: 0, charge: 0,
    fish: null, predator: null, feeds: 0, chain: [], message: '',
  };
}

export function setPhase(state, phase) {
  state.phase = phase;
  state.elapsed = 0;
}

export function runningTotals(state) {
  const { ledger } = state;
  return {
    caught: ledger.landed.length, cooler: ledger.cooler.length, feeds: ledger.feeds,
    log: ledger.log.size, catchValue: ledger.catchValue, hp: ledger.hp, purse: ledger.purse,
  };
}
