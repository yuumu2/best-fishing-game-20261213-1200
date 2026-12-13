import { LINE } from '../config.js';
import { damageLine } from '../economy/ledger.js';
import { setPhase } from '../state.js';
import { snap, startFight } from './fight.js';
import { fishAt } from './schools.js';

export function nextPredator(state) {
  if (state.phase !== 'fight') return null;
  const fish = fishAt(state.spot, state.fish.rung + 1);
  return fish && (fish.rung < 5 || fish.id === state.apex) ? fish : null;
}

export function feedFish(state) {
  if (state.phase !== 'fight') return;
  state.predator = nextPredator(state);
  if (!state.predator) {
    state.message = 'Nothing bigger here';
    return;
  }
  state.message = '';
  state.tension = .08;
  state.approach = LINE.predatorApproachMin + state.rng() * (LINE.predatorApproachMax - LINE.predatorApproachMin);
  setPhase(state, 'feed');
}

export function updateFeed(state, sound) {
  if (state.phase === 'feed' && state.elapsed >= state.approach) {
    if (state.predator.rung === 5) state.apex = null;
    setPhase(state, 'strike');
    sound('bite');
  } else if (state.phase === 'strike' && state.elapsed >= LINE.strikeWindow) {
    snap(state, sound);
  }
}

export function strikePredator(state, sound) {
  if (state.phase !== 'strike' || state.elapsed >= LINE.strikeWindow) return;
  state.fish = state.predator;
  state.predator = null;
  state.feeds += 1;
  state.chain.push(state.fish);
  damageLine(state.ledger, LINE.steelLeaderFray);
  if (state.ledger.hp <= 0) {
    snap(state, sound);
    return;
  }
  startFight(state);
  sound('strike');
}
