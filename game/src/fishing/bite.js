import { LINE } from '../config.js';
import { setPhase } from '../state.js';
import { startFight } from './fight.js';
import { fishAt } from './schools.js';

export function updateBite(state, sound) {
  if (state.phase === 'wait' && state.elapsed >= state.biteDelay) {
    state.fish = fishAt(state.spot, state.startRung);
    if (!state.fish || (state.fish.rung === 5 && state.apex !== state.fish.id)) {
      state.fish = null;
      state.message = 'No fish on that rung at this tide.';
      setPhase(state, 'ready');
      return;
    }
    setPhase(state, 'bite');
    sound('bite');
  } else if (state.phase === 'bite' && state.elapsed >= LINE.biteWindow) {
    state.fish = null;
    state.message = 'The bait is gone. Cast again.';
    setPhase(state, 'ready');
  }
}

export function hookBite(state, sound) {
  if (state.phase !== 'bite' || state.elapsed >= LINE.biteWindow) return;
  if (state.fish.rung === 5) state.apex = null;
  state.chain = [state.fish];
  startFight(state);
  sound('strike');
}
