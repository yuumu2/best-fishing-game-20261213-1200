import { formatTime } from '../clock.js';
import { BAITS } from '../data/baits.js';
import { DERBY, LINE } from '../config.js';
import { drawMarketCard, drawPanel } from '../render/cards.js';
import { drawFishMetal } from '../render/fishMetal.js';
import { drawFooter } from '../render/footer.js';
import { coins, drawCatch, drawCounters, label } from '../render/hud.js';
import { drawLine } from '../render/line.js';
import { drawDavit } from '../render/water.js';
import { runningTotals } from '../state.js';
import { bayBackdrop, button, shotHeader } from './bay.js';

function hoist(ctx, fish) {
  const crane = drawDavit(ctx, 1126, 82, -156);
  const hook = { x: 970, y: 225 };
  if (fish) drawFishMetal(ctx, fish, { x: 970, y: 386, length: 335, angle: -Math.PI / 2 });
  drawLine(ctx, crane, hook, { bobber: false });
}

export function drawMarketShot(ctx, shot) {
  const { time, running, ledger } = shot;
  const sale = ledger.sales.at(-1);
  const [repair, jig] = ledger.expenses.slice(-2);
  bayBackdrop(ctx, 'pier');
  shotHeader(ctx, time, 'pier');
  hoist(ctx, sale.rows.reduce((best, row) => row.value > best.value ? row : best).fish);
  drawMarketCard(ctx, sale, { repair: repair.amount, baitCost: jig.amount });
  drawCatch(ctx, running.catchValue, 627, 179, { align: 'center' });
  drawCounters(ctx, running, 499, 228);
  label(ctx, `+${coins(sale.gross)}`, 650, 548, { size: 99, align: 'center', weight: 900 });
  label(ctx, 'GROSS SALE (FISH + ORDERS)', 650, 579, { size: 17, align: 'center' });
  drawFooter(ctx, time, running);
}

export function drawMarket(ctx, state, seconds) {
  const { ledger } = state;
  const time = formatTime(state.minute);
  bayBackdrop(ctx, 'pier', seconds);
  shotHeader(ctx, time, 'pier');
  const sale = state.marketSale;
  const displayed = sale?.rows.reduce((best, row) => !best || row.value > best.value ? row : best, null);
  hoist(ctx, displayed?.fish);
  if (sale) drawMarketCard(ctx, sale);
  else {
    drawPanel(ctx, 35, 113, 430, 245);
    label(ctx, 'FISH MARKET', 56, 156, { size: 32 });
    label(ctx, `COOLER ${ledger.cooler.length} · PURSE ${coins(ledger.purse)}`, 56, 201);
    label(ctx, 'Sell your catch and collect eligible order rewards.', 56, 238, { size: 15 });
  }
  const repair = Math.min(Math.floor(ledger.purse / DERBY.repairCostPerHP), Math.ceil(LINE.maxHP - ledger.hp));
  const actions = [
    button(ctx, 'SELL COOLER', 35, 464, 210, 40, 'sell', ledger.cooler.length > 0),
    button(ctx, `REPAIR LINE · ${coins(repair * DERBY.repairCostPerHP)}`, 255, 464, 210, 40, 'repair', repair > 0),
    ...BAITS.map((bait, index) => button(ctx, `BUY ${bait.name.toUpperCase()} · ${coins(bait.price)}`,
      35 + index * 220, 514, 210, 40, `buy:${bait.id}`,
      ledger.purse >= bait.price && (!bait.reusable || !ledger.bait[bait.id]))),
    button(ctx, 'BACK TO BAY · ESC', 35, 589, 210, 40, 'back'),
  ];
  drawCounters(ctx, runningTotals(state), 520, 183);
  label(ctx, `NIGHTCRAWLERS ${ledger.bait.nightcrawler} · GLOW JIG ${ledger.bait['glow-jig'] ? 'READY' : '—'}`,
    520, 278, { size: 15 });
  drawFooter(ctx, time, runningTotals(state));
  return actions;
}
