import { createAudio } from './audio.js';
import { advanceClock, formatTime, tideAt } from './clock.js';
import { buyBait, cutFish, repairLine } from './economy/ledger.js';
import { isMarketOpen, sellCooler } from './economy/market.js';
import { apexAtBell, planTravel } from './economy/travel.js';
import { hookBite, updateBite } from './fishing/bite.js';
import { releaseCast, startCast, updateCast } from './fishing/cast.js';
import { feedFish, strikePredator, updateFeed } from './fishing/feed.js';
import { updateFight } from './fishing/fight.js';
import { bindInput } from './input.js';
import { drawBay, drawBayShot } from './scenes/bay.js';
import { drawDebrief, drawLiveDebrief } from './scenes/debrief.js';
import { drawMarket, drawMarketShot } from './scenes/market.js';
import { stagedSheet } from './shots/stage.js';
import { createState, setPhase } from './state.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const shot = stagedSheet();

function play() {
  const audio = createAudio();
  const sound = audio.play;
  let state = createState();
  let buttons = [];

  function clearHook() {
    state.fish = null;
    state.predator = null;
    state.tension = 0;
    setPhase(state, 'ready');
  }

  function finishTrip(time) {
    if (!state.trip || state.trip.arrival > time) return;
    state.spot = state.trip.to;
    state.trip = null;
    state.message = '';
  }

  function action(command) {
    const [verb, id] = command.split(':');
    switch (verb) {
      case 'start':
        state.scene = 'bay';
        break;
      case 'restart':
        state = createState();
        break;
      case 'market':
        if (isMarketOpen(state.spot, state.minute)) state.scene = 'market';
        break;
      case 'back':
        if (state.scene === 'market') state.scene = 'bay';
        break;
      case 'travel': {
        const trip = planTravel(state.spot, id, state.minute);
        if (trip) {
          clearHook();
          state.trip = trip;
          state.apex = null;
          state.marketSale = null;
        }
        break;
      }
      case 'sell':
        if (state.ledger.cooler.length) {
          state.marketSale = sellCooler(state.ledger, formatTime(state.minute));
          state.marketSale.purseAfter = state.ledger.purse;
          sound('coin');
        }
        break;
      case 'repair':
        if (repairLine(state.ledger)) sound('coin');
        break;
      case 'buy':
        if (buyBait(state.ledger, id)) sound('coin');
        break;
      case 'cut':
        state.cutRung = cutFish(state.ledger, state.ledger.cooler.at(-1));
        state.message = `Cut bait ready · rung ${state.cutRung}`;
        break;
      case 'feed':
        feedFish(state);
        break;
      case 'release-fish':
        clearHook();
        state.message = 'Fish released';
        break;
    }
  }

  const pointer = bindInput(canvas, {
    press(p) {
      audio.unlock();
      const hit = buttons.find(({ x, y, width, height }) =>
        p.x >= x && p.x <= x + width && p.y >= y && p.y <= y + height);
      if (hit) {
        if (hit.action) action(hit.action);
        return false;
      }
      if (state.scene !== 'bay' || state.trip) return false;
      return state.phase === 'fight' || startCast(state);
    },
    release(p) { releaseCast(state, p, sound); },
    cancel() { if (state.phase === 'charge') setPhase(state, 'ready'); },
    feed() { if (state.scene === 'bay') feedFish(state); },
    strike() {
      if (state.scene !== 'bay') return;
      if (state.phase === 'bite') hookBite(state, sound);
      else strikePredator(state, sound);
    },
    back() { action('back'); },
  });

  function bell(time) {
    finishTrip(time);
    state.apex = state.trip ? null : apexAtBell(time, state.spot);
    state.message = state.apex ? 'An apex predator has risen.' : `TIDE BELL · ${tideAt(time)}`;
    if (state.scene === 'market') state.scene = 'bay';
    sound('bell');
  }

  function dusk() {
    sellCooler(state.ledger, formatTime(state.minute));
    state.scene = 'debrief';
    sound('bell');
  }

  let previous;
  function frame(now) {
    const dt = previous === undefined ? 0 : (now - previous) / 1000;
    previous = now;
    state.pointer = pointer;
    if (state.scene === 'bay' || state.scene === 'market') {
      advanceClock(state, dt, bell, dusk);
      finishTrip(state.minute);
    }
    if (state.scene === 'bay' && !state.trip) {
      state.elapsed += dt;
      updateCast(state, dt, sound);
      updateBite(state, sound);
      updateFight(state, dt, pointer.down, sound);
      updateFeed(state, sound);
      if (state.landPop) state.landPop.age += dt;
    }
    if (state.scene === 'market') buttons = drawMarket(ctx, state, now / 1000);
    else if (state.scene === 'debrief') buttons = drawLiveDebrief(ctx, state);
    else buttons = drawBay(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (!shot) play();
else if (shot.sheet === 2) drawMarketShot(ctx, shot);
else if (shot.sheet === 4) drawDebrief(ctx, shot);
else drawBayShot(ctx, shot);
