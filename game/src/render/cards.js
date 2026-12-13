import { ORDERS } from '../data/orders.js';
import { RIVALS } from '../data/rivals.js';
import { SPECIES } from '../data/species.js';
import { netDay } from '../economy/ledger.js';
import { drawFishFlat } from './fishFlat.js';
import { coins, label } from './hud.js';

export function drawPanel(ctx, x, y, width, height) {
  ctx.fillStyle = '#061d2ad9';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = '#78b6c483';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + .5, y + .5, width - 1, height - 1);
}

function saleRow(ctx, row, x, y, width, size = 13) {
  label(ctx, `#${row.number}  ${row.fish.name}`, x, y, { size, maxWidth: width * .53 });
  label(ctx, `${row.fish.base} × ${row.mult.toFixed(1)} = ${coins(row.value)}`,
    x + width, y, { size, align: 'right', mono: true });
}

export function drawMarketCard(ctx, sale, { x = 35, y = 113, repair, baitCost, baitName = 'Glow Jig' } = {}) {
  const width = 430;
  const inner = width - 40;
  drawPanel(ctx, x, y, width, 330);
  label(ctx, `FISH MARKET — ${sale.time} SALE`, x + 20, y + 34, { size: 24 });
  sale.rows.forEach((row, index) => saleRow(ctx, row, x + 20, y + 65 + index * 20, inner, 15));
  label(ctx, `SUBTOTAL ${coins(sale.subtotal)}`, x + 20, y + 192, { size: 18 });
  label(ctx, sale.orders.map(order => `${order.buyer} +${coins(order.reward)}`).join('   ·   '),
    x + 20, y + 224, { size: 16, maxWidth: inner });
  const expenses = [repair && `Repair −${coins(repair)}`, baitCost && `${baitName} −${coins(baitCost)}`].filter(Boolean);
  label(ctx, expenses.join('   ·   '), x + 20, y + 253, { size: 16 });
  label(ctx, `PURSE ${coins(sale.purseBefore)} → ${coins(sale.purseAfter ?? sale.purseBefore + sale.gross)}`,
    x + 20, y + 304, { size: 24 });
}

export function drawWeighInCard(ctx, ledger, { x = 482, y = 92, width = 760 } = {}) {
  drawPanel(ctx, x, y, width, 588);
  label(ctx, 'CATCH LOG & MARKET — DAY 3: WHAT THE DAY WAS WORTH', x + 18, y + 30,
    { size: 21, maxWidth: width - 36 });
  const left = x + 18;
  const right = x + 368;
  const rightWidth = x + width - right - 18;
  let line = y + 56;
  for (const sale of ledger.sales) {
    for (const row of sale.rows) {
      if (line > y + 402) break;
      saleRow(ctx, row, left, line, 312, 12);
      line += 19;
    }
    if (line > y + 419) break;
    label(ctx, `${sale.time} SUBTOTAL  ${coins(sale.subtotal)}`, left, line, { size: 13, color: '#9dd8d6' });
    line += 23;
  }
  const net = netDay(ledger);
  const lost = ledger.losses[0];
  const missed = ORDERS.filter(order => !ledger.orders.has(order.id));
  const metrics = [
    `CATCH VALUE ${coins(ledger.catchValue)}`,
    `Base ${coins(ledger.baseValue)} + chain bonus ${coins(ledger.catchValue - ledger.baseValue)}`,
    `ORDERS ${ledger.orders.size}/${ORDERS.length}  +${coins(ledger.orderIncome)}`,
    `COSTS −${coins(ledger.costs)}`,
    `NET DAY ${coins(net)}`,
    lost && `LOST  ${lost.fish.name} ${coins(lost.value)} · ${lost.time}`,
    `MISSED  ${missed.map(order => {
      const fish = SPECIES.find(entry => entry.id === order.species);
      return order.quantity > 1 ? `${order.buyer.replace('Chef ', '')}’s ${fish.name}` : fish.name;
    }).join(' · ')}`,
    `LOG ${ledger.log.size}/${SPECIES.length}`,
  ];
  metrics.forEach((text, index) => {
    if (text) label(ctx, text, right, y + 60 + index * 25,
      { size: index === 0 || index === 4 ? 23 : 14, maxWidth: rightWidth });
  });
  SPECIES.forEach((fish, index) => drawFishFlat(ctx, fish, {
    x: right + 7 + index * (rightWidth - 12) / (SPECIES.length - 1), y: y + 257, length: 10,
    palette: ledger.log.has(fish.id) ? ['#a2d8dc', '#508c9e'] : ['#315160', '#213c4b'],
  }));
  label(ctx, 'DAY 3 NETS', right, y + 292, { size: 16, color: '#9dd8d6' });
  const board = [...RIVALS, { boardName: 'YOU', net }].sort((a, b) => b.net - a.net);
  board.forEach((rival, index) => {
    const rowY = y + 315 + index * 19;
    label(ctx, rival.boardName, right, rowY, { size: 15 });
    label(ctx, coins(rival.net), right + rightWidth, rowY, { size: 15, align: 'right' });
  });
  label(ctx, `PURSE ${coins(ledger.startingPurse)} → ${coins(ledger.purse)}`, right, y + 399, { size: 13 });
  drawChaseTab(ctx, ledger, net, x + 18, y + 430, width - 36);
}

export function drawChaseTab(ctx, ledger, net, x, y, width) {
  const rival = RIVALS.reduce((leader, entry) => entry.net > leader.net ? entry : leader);
  const gap = rival.net - net;
  const scale = Math.max(rival.net, net);
  const half = (width - 24) / 2;
  const barX = x + 90;
  const barWidth = width - 102;
  const playerWidth = barWidth * Math.max(0, net) / scale;
  const rivalWidth = barWidth * rival.net / scale;
  ctx.fillStyle = '#743b4bea';
  ctx.fillRect(x, y, width, 140);
  ctx.fillStyle = '#e9b4b5';
  ctx.fillRect(barX, y + 90, rivalWidth, 7);
  ctx.fillStyle = '#ffe0c9';
  ctx.fillRect(barX, y + 102, playerWidth, 7);
  label(ctx, rival.boardName.toUpperCase(), x + 12, y + 97, { size: 10 });
  label(ctx, 'YOU', x + 12, y + 109, { size: 10 });
  if (gap > 0) {
    const deficitX = barX + playerWidth;
    const deficitWidth = rivalWidth - playerWidth;
    ctx.save();
    ctx.beginPath();
    ctx.rect(deficitX, y + 101, deficitWidth, 9);
    ctx.clip();
    ctx.strokeStyle = '#ffe0c9';
    ctx.lineWidth = 1;
    for (let offset = -9; offset < deficitWidth; offset += 5) {
      ctx.beginPath();
      ctx.moveTo(deficitX + offset, y + 110);
      ctx.lineTo(deficitX + offset + 9, y + 101);
      ctx.stroke();
    }
    ctx.strokeRect(deficitX, y + 101, deficitWidth, 9);
    ctx.restore();
  }
  label(ctx, `YOU — ${gap > 0 ? `${coins(gap)} SHORT` : gap < 0 ? `${coins(-gap)} AHEAD` : 'TIED'}`,
    x + 12, y + 23, { size: 15 });
  label(ctx, rival.boardName.toUpperCase(),
    x + width - 12, y + 23, { size: 15, align: 'right' });
  label(ctx, coins(net), x + 12, y + 83, { size: 64, weight: 900, maxWidth: half });
  label(ctx, coins(rival.net), x + width - 12, y + 83, { size: 64, weight: 900, align: 'right', maxWidth: half });
  const lost = ledger.losses[0];
  if (lost) {
    const name = lost.fish.id === 'snapjaw-gar' ? 'Gar' : lost.fish.name;
    label(ctx, `The ${name} you fed at ${lost.time} was worth ${coins(lost.value)}.`, x + 12, y + 130, { size: 16 });
  }
}
