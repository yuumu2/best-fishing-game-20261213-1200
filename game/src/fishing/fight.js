import { LINE, LOADOUT } from '../config.js';
import { formatTime } from '../clock.js';
import { landFish, recordLoss } from '../economy/ledger.js';
import { setPhase } from '../state.js';

export function startFight(state) {
  state.tension = .33;
  state.reel = 0;
  state.pull = state.rng() * Math.PI * 2;
  state.fightOrigin = { x: state.x, y: state.y };
  setPhase(state, 'fight');
}

export function snap(state, sound) {
  recordLoss(state.ledger, state.fish, state.feeds, formatTime(state.minute));
  state.fish = null;
  state.predator = null;
  state.tension = 0;
  state.message = 'LINE SNAPPED';
  setPhase(state, 'ready');
  sound('snap');
}

export function updateFight(state, dt, held, sound) {
  if (state.phase !== 'fight') return;
  const rung = state.fish.rung;
  const burst = .5 + .5 * Math.sin(state.elapsed * (1.65 + rung * .14) + state.pull);
  state.tension = Math.max(.06, Math.min(1,
    state.tension + (held ? burst * (.32 + rung * .07) - .13 : -.54) * dt));
  if (state.tension >= .85) {
    const wear = (state.redlineWear ?? 0) + LINE.redlineDamagePerSecond * dt;
    const hp = Math.floor(wear);
    damageLine(state.ledger, hp);
    state.redlineWear = wear - hp;
  }
  if (state.ledger.hp <= 0) {
    snap(state, sound);
    return;
  }
  if (held) state.reel += dt * (.14 + (1 - burst) * .08) / (1 + (rung - 1) * .19);
  else state.reel = Math.max(0, state.reel - dt * .025);
  const pull = Math.min(1, state.reel) * .66;
  state.x = state.fightOrigin.x + (state.rod.x - state.fightOrigin.x) * pull;
  state.y = state.fightOrigin.y + (state.rod.y - state.fightOrigin.y) * pull + Math.sin(state.elapsed * 3) * burst * 12;
  if (state.reel >= 1 && state.ledger.cooler.length >= LOADOUT.coolerCapacity) {
    state.reel = .98;
    state.message = 'Cooler full. Release, cut bait, or FEED.';
  } else if (state.reel >= 1) {
    const row = landFish(state.ledger, state.fish, state.feeds, formatTime(state.minute));
    state.landPop = { row, age: 0, x: state.x, y: state.y, chain: state.chain };
    state.fish = null;
    state.tension = 0;
    setPhase(state, 'ready');
    sound('coin');
  }
}
