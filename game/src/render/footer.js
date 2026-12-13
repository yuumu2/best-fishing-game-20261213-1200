import { DAY, FOOTER_HEIGHT, HEIGHT, WIDTH } from '../config.js';
import { BAITS } from '../data/baits.js';
import { ORDERS } from '../data/orders.js';
import { RIVALS } from '../data/rivals.js';
import { SPECIES } from '../data/species.js';
import { SPOTS } from '../data/spots.js';
import { coins, label } from './hud.js';

const census = [
  [SPECIES.length, 'SPECIES'],
  [SPOTS.length, 'SPOTS'],
  [new Set(SPECIES.map(fish => fish.rung)).size, 'RUNGS'],
  [BAITS.length, 'BAITS'],
  [ORDERS.length, 'ORDERS'],
  [RIVALS.length, 'RIVALS'],
].map(([count, name]) => `${count} ${name}`).join(' · ');

export function drawFooter(ctx, time, { caught, feeds, log, catchValue }) {
  const y = HEIGHT - FOOTER_HEIGHT;
  ctx.fillStyle = '#041522df';
  ctx.fillRect(0, y, WIDTH, FOOTER_HEIGHT);
  ctx.fillStyle = '#80bcc95c';
  ctx.fillRect(0, y, WIDTH, 1);
  label(ctx, census, 22, y + 20, { size: 16, weight: 800 });
  label(ctx, `DAY ${DAY.number} · ${time} · CAUGHT ${caught} · FEEDS ${feeds} · LOG ${log}/${SPECIES.length} · CATCH ${coins(catchValue)}`,
    WIDTH - 22, y + 20, { size: 16, weight: 800, align: 'right' });
}
