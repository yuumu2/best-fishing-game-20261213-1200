import { HEIGHT, SKY_HEIGHT, WIDTH } from '../config.js';
import { formatTime } from '../clock.js';
import { drawWeighInCard } from '../render/cards.js';
import { drawFishMetal } from '../render/fishMetal.js';
import { drawFooter } from '../render/footer.js';
import { coins, label } from '../render/hud.js';
import { drawLine } from '../render/line.js';
import { drawDavit, drawWater } from '../render/water.js';
import { runningTotals } from '../state.js';
import { button } from './bay.js';

export function drawDebrief(ctx, { ledger, running, time, live = false }) {
  drawWater(ctx, { spot: 'trench', dusk: true });
  ctx.fillStyle = 'rgba(0, 0, 0, .45)';
  ctx.fillRect(0, SKY_HEIGHT, WIDTH, HEIGHT - SKY_HEIGHT);
  const hero = ledger.landed.reduce((best, row) => !best || row.value > best.value ? row : best, null);
  const scale = drawDavit(ctx, 65, 84, 171);
  if (hero) {
    const length = 420;
    const king = hero.fish.id === 'the-drowned-king';
    const mouth = king ? .82 : 0;
    const y = 416;
    const jawDepth = length * hero.fish.shape.depth / 2 * mouth * (1 + hero.fish.shape.jaw);
    drawFishMetal(ctx, hero.fish, { x: 236, y, length, mouth, angle: -Math.PI / 2 });
    drawLine(ctx, scale, { x: 236, y: y - length * .48 + jawDepth }, { bobber: false });
    label(ctx, hero.fish.name.toUpperCase(), 236, 654, { size: 22, align: 'center' });
    label(ctx, coins(hero.value), 236, 678, { size: 19, align: 'center' });
  }
  label(ctx, 'DUSK WEIGH-IN', 29, 53, { size: 28, color: '#fff5df' });
  drawWeighInCard(ctx, ledger);
  drawFooter(ctx, time, running);
  return live ? [button(ctx, 'FISH ANOTHER DAY 3', 112, 642, 245, 36, 'restart')] : [];
}

export function drawLiveDebrief(ctx, state) {
  return drawDebrief(ctx, { ledger: state.ledger, running: runningTotals(state), time: formatTime(state.minute), live: true });
}
