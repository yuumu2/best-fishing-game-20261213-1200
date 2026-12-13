import { SPOTS_BY_ID } from '../data/spots.js';
import { useBait } from '../economy/ledger.js';
import { setPhase } from '../state.js';
import { fishAt } from './schools.js';

export function startCast(state) {
  if (state.phase !== 'ready') return false;
  if (state.ledger.hp <= 0) {
    state.message = 'Repair the line at Gull Pier.';
    return false;
  }
  const required = SPOTS_BY_ID[state.spot].requiredBait;
  const bait = required ?? 'nightcrawler';
  if ((required || state.cutRung === null) && !state.ledger.bait[bait]) {
    state.message = required ? 'Blackwater Trench requires the Glow Jig.' : 'Buy Nightcrawlers at Gull Pier.';
    return false;
  }
  if (state.cutRung !== null && !fishAt(state.spot, state.cutRung)) {
    state.message = 'Cut bait needs a spot with a fish on its starting rung.';
    return false;
  }
  state.charge = 0;
  state.message = '';
  setPhase(state, 'charge');
  return true;
}

export function releaseCast(state, pointer, sound) {
  if (state.phase !== 'charge') return;
  const required = SPOTS_BY_ID[state.spot].requiredBait;
  if (required || state.cutRung === null) useBait(state.ledger, required ?? 'nightcrawler');
  state.startRung = state.cutRung ?? 1;
  state.cutRung = null;
  state.feeds = 0;
  state.chain = [];
  state.aimX = Math.max(95, Math.min(1180, pointer.x));
  state.aimY = Math.max(153, Math.min(610, pointer.y + 108 * state.charge));
  state.flight = .38 + state.charge * .3;
  state.x = state.rod.x;
  state.y = state.rod.y;
  setPhase(state, 'cast');
  sound('cast');
}

export function updateCast(state, dt, sound) {
  if (state.phase === 'charge') state.charge = Math.min(1, state.charge + dt);
  if (state.phase !== 'cast') return;
  const t = Math.min(1, state.elapsed / state.flight);
  state.x = state.rod.x + (state.aimX - state.rod.x) * t;
  state.y = state.rod.y + (state.aimY - state.rod.y) * t - Math.sin(t * Math.PI) * 62;
  if (t === 1) {
    state.biteDelay = 1.2 + state.rng() * 2.3;
    setPhase(state, 'wait');
    sound('plop');
  }
}
