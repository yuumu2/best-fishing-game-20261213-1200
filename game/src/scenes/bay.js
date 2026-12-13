import { DAY, LINE, LOADOUT } from '../config.js';
import { formatTime, tideAt } from '../clock.js';
import { SPOTS, SPOTS_BY_ID } from '../data/spots.js';
import { isMarketOpen } from '../economy/market.js';
import { travelMinutes } from '../economy/travel.js';
import { nextPredator } from '../fishing/feed.js';
import { drawSchools, fishAt } from '../fishing/schools.js';
import { drawPanel } from '../render/cards.js';
import { drawFishFlat } from '../render/fishFlat.js';
import { drawFishMetal } from '../render/fishMetal.js';
import { drawFooter } from '../render/footer.js';
import { drawFeedBanner, drawLandPop, drawStrikeChain, drawStrikeRing } from '../render/fx.js';
import { drawCatch, drawChainIcons, drawCounters, drawTension, label } from '../render/hud.js';
import { drawLine } from '../render/line.js';
import { drawBoat, drawWater } from '../render/water.js';
import { runningTotals } from '../state.js';

export function button(ctx, text, x, y, width, height, action, enabled = true) {
  drawPanel(ctx, x, y, width, height);
  label(ctx, text, x + width / 2, y + height / 2 + 5,
    { size: 15, align: 'center', color: enabled ? '#fff5df' : '#92aeb6', maxWidth: width - 12 });
  return { x, y, width, height, action: enabled ? action : null };
}

export function bayBackdrop(ctx, spot, seconds = 0) {
  drawWater(ctx, { spot, time: seconds });
  drawSchools(ctx, spot, seconds);
}

export function shotHeader(ctx, time, spot, title = '') {
  drawPanel(ctx, 24, 17, title ? 540 : 475, 34);
  label(ctx, `${title}DAY ${DAY.number}  ·  ${time}  ·  ${tideAt(Number(time.slice(0, 2)) * 60)}  ·  ${SPOTS_BY_ID[spot].name.toUpperCase()}`,
    36, 39, { size: 15 });
}

export function drawBayShot(ctx, shot) {
  const { spot, time, running } = shot;
  bayBackdrop(ctx, spot);
  shotHeader(ctx, time, spot, shot.sheet === 1 ? 'BIGGER FISH · ' : '');
  if (shot.sheet === 1) {
    const row = shot.ledger.landed.at(-1);
    const rod = drawBoat(ctx, 900);
    const pose = { x: 952, y: 136, length: 380, angle: -.18 };
    const jaw = { x: pose.x + Math.cos(pose.angle) * pose.length * .48, y: pose.y + Math.sin(pose.angle) * pose.length * .48 };
    drawFishMetal(ctx, row.fish, pose);
    drawLine(ctx, rod, jaw);
    ctx.strokeStyle = '#a5e1df';
    ctx.lineWidth = 2;
    for (const [x, direction] of [[823, -1], [1091, 1]]) {
      ctx.beginPath();
      ctx.moveTo(x, 85);
      ctx.quadraticCurveTo(x + direction * 31, 49, x + direction * 68, 81);
      ctx.stroke();
    }
    drawCatch(ctx, running.catchValue, 174, 300, { size: 160, maxWidth: 560 });
    drawCounters(ctx, running, 178, 390, { large: true });
    drawLandPop(ctx, row, 1238, 313, { align: 'right', species: true });
    drawChainIcons(ctx, Array.from({ length: row.feeds + 1 }, (_, index) => fishAt(spot, index + 1)), 84, 317);
  } else {
    const { fish, predator, feeds } = shot.strike;
    const rod = drawBoat(ctx, 578);
    const angler = { x: 730, y: 416, length: 131 };
    const hook = { x: angler.x + angler.length * .48,
      y: angler.y - angler.length * fish.shape.depth * .66 * .26 };
    drawFishFlat(ctx, predator, {
      x: 1048, y: 411, length: 550, face: -1, mouth: .82,
      palette: ['#2F6276', '#7FB8C8'], rim: '#fff0cf',
    });
    drawFishMetal(ctx, fish, angler);
    drawLine(ctx, rod, hook, { slack: 126, current: -172 });
    drawStrikeRing(ctx, angler.x, angler.y, .82, { x: 742, y: 277 });
    drawCatch(ctx, running.catchValue, 42, 192);
    drawCounters(ctx, running, 45, 232);
    drawTension(ctx, .17, 45, 331);
    drawStrikeChain(ctx, [1, 2, 3].map(rung => fishAt(spot, rung)), fish, predator, feeds, 48, 385);
    drawFeedBanner(ctx, fish, feeds, 454, 644);
  }
  drawFooter(ctx, time, running);
}

function drawLiveLine(ctx, state) {
  const { phase, fish, predator, x, y } = state;
  if (phase === 'ready' || phase === 'charge') return;
  const slack = ['wait', 'bite', 'feed', 'strike'].includes(phase);
  if (predator) {
    const progress = phase === 'strike' ? 1 : Math.min(1, state.elapsed / state.approach);
    drawFishFlat(ctx, predator, {
      x: x + 96 + (1 - progress) * 335, y, scale: 270, face: -1, mouth: .75,
      rim: '#c6dfdc',
    });
  }
  if (fish) {
    const length = 200 * fish.shape.length;
    const pose = { x: x + length * .48, y, length, face: -1 };
    const draw = phase === 'bite' ? drawFishFlat : drawFishMetal;
    draw(ctx, fish, pose);
  }
  drawLine(ctx, state.rod, { x, y }, { slack: slack ? 59 : 0, current: state.spot === 'trench' ? 85 : 0 });
  if (phase === 'bite') drawStrikeRing(ctx, x, y, state.elapsed / LINE.biteWindow);
  if (phase === 'strike') drawStrikeRing(ctx, x, y, state.elapsed / LINE.strikeWindow);
}

export function drawBay(ctx, state, seconds) {
  const { spot, scene, phase, ledger, fish, minute } = state;
  const running = runningTotals(state);
  const time = formatTime(minute);
  bayBackdrop(ctx, spot, seconds);
  state.rod = drawBoat(ctx, 600);
  if (scene === 'title') {
    drawPanel(ctx, 353, 179, 574, 342);
    label(ctx, 'BIGGER FISH', 640, 265, { size: 77, align: 'center' });
    label(ctx, 'ONE LINE DERBY', 640, 301, { size: 23, align: 'center' });
    label(ctx, 'Feed the fish you hooked to catch the next one up the chain.', 640, 353, { size: 18, align: 'center' });
    label(ctx, 'Hold and release to cast · SPACE to strike', 640, 387, { size: 17, align: 'center' });
    label(ctx, 'Hold to BANK · Right-click or F to FEED', 640, 413, { size: 17, align: 'center' });
    drawFooter(ctx, time, running);
    return [button(ctx, 'START DAY 3', 522, 451, 236, 43, 'start')];
  }
  shotHeader(ctx, time, spot);
  drawLiveLine(ctx, state);
  drawCatch(ctx, running.catchValue, 28, 142, { size: 60 });
  drawCounters(ctx, running, 30, 186);
  const ready = !state.trip && phase === 'ready';
  const movable = ready || phase === 'fight';
  const actions = SPOTS.map((entry, i) => {
    const minutes = travelMinutes(spot, entry.id);
    const suffix = entry.id === spot ? ' · HERE' : ` · ${minutes}m`;
    return button(ctx, entry.name + suffix, 25 + i * 249, 645, 233, 33,
      `travel:${entry.id}`, !state.trip && movable && entry.id !== spot);
  });
  if (isMarketOpen(spot, minute) && !state.trip) {
    actions.push(button(ctx, 'FISH MARKET', 1040, 111, 212, 39, 'market', ready));
  }
  if (ledger.cooler.length > 0 && !state.trip) {
    actions.push(button(ctx, state.cutRung ? `CUT BAIT · RUNG ${state.cutRung} READY` : 'CUT BAIT · LAST IN COOLER',
      1040, 160, 212, 37, 'cut', movable && state.cutRung === null && ledger.cooler.at(-1).fish.rung < 5));
  }
  if (phase === 'fight') {
    drawTension(ctx, state.tension, 30, 294);
    label(ctx, `BANK   ${Math.min(100, Math.floor(state.reel * 100))}%`, 30, 331);
    const feed = nextPredator(state);
    actions.push(button(ctx, feed ? 'FEED · F / RIGHT CLICK' : 'Nothing bigger here',
      28, 346, 230, 36, 'feed', Boolean(feed)));
    actions.push(button(ctx, 'RELEASE', 28, 389, 115, 34, 'release-fish'));
  }
  if (phase === 'feed' || phase === 'strike') drawFeedBanner(ctx, fish, state.feeds, 412, 609);
  if (phase === 'charge') label(ctx, `CAST POWER ${Math.floor(state.charge * 100)}%`, 30, 329);
  if (ready) {
    label(ctx, 'AIM · HOLD TO CHARGE · RELEASE TO CAST', 30, 329, { size: 15 });
    ctx.strokeStyle = '#dbf4eb9a';
    ctx.beginPath();
    ctx.arc(state.pointer.x, state.pointer.y, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.landPop && state.landPop.age < 2) {
    const { row, age } = state.landPop;
    drawLandPop(ctx, row, 640, 475 - age * 20, { align: 'center', opacity: Math.min(1, 2 - age) });
  }
  const message = state.trip
    ? `ROWING TO ${SPOTS_BY_ID[state.trip.to].name.toUpperCase()} · ARRIVE ${formatTime(state.trip.arrival)}`
    : state.message;
  if (message) label(ctx, message, 640, 630, { size: 17, align: 'center' });
  label(ctx, `NIGHTCRAWLERS ${ledger.bait.nightcrawler}  ·  GLOW JIG ${ledger.bait['glow-jig'] ? 'READY' : '—'}`,
    1250, 629, { size: 13, align: 'right' });
  if (ledger.cooler.length === LOADOUT.coolerCapacity) label(ctx, 'COOLER FULL', 30, 460);
  drawFooter(ctx, time, running);
  return actions;
}
