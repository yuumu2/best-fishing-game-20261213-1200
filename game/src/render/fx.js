import { landedValue, multiplier } from '../economy/ledger.js';
import { coins, label } from './hud.js';

export function drawStrikeRing(ctx, x, y, progress, prompt = null) {
  const remaining = 1 - Math.max(0, Math.min(1, progress));
  const radius = 25 + 74 * remaining;
  ctx.save();
  ctx.strokeStyle = '#fff5df';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#a4e3e0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  label(ctx, 'SPACE!', prompt?.x ?? x, prompt?.y ?? y - radius - 13, { size: 31, align: 'center' });
}

export function drawLandPop(ctx, row, x, y, { align = 'left', opacity = 1, species = false } = {}) {
  ctx.save();
  ctx.globalAlpha = opacity;
  const prefix = species ? `${row.fish.name.toUpperCase()} · ` : '';
  label(ctx, `${prefix}+1 FISH · +${coins(row.value)} (${row.fish.base} × ${row.mult.toFixed(1)} CHAIN)`,
    x, y, { size: 24, align });
  ctx.restore();
}

export function drawFeedBanner(ctx, fish, feeds, x, y) {
  const text = `FED — BANK ${coins(landedValue(fish.base, feeds))} IS GONE. STRIKE OR SNAP.`;
  ctx.save();
  ctx.font = '700 19px Arial, sans-serif';
  const width = ctx.measureText(text).width + 30;
  ctx.fillStyle = '#763f4be8';
  ctx.fillRect(x, y - 24, width, 34);
  label(ctx, text, x + 15, y, { size: 19 });
  ctx.restore();
}

export function drawStrikeChain(ctx, eaten, fish, predator, feeds, x, y) {
  const steps = [
    ...eaten.map(entry => [entry, 'EATEN']),
    [fish, `ON LINE ×${multiplier(feeds).toFixed(1)} = ${coins(landedValue(fish.base, feeds))}`],
    [predator, `×${multiplier(feeds + 1).toFixed(1)} = ${coins(landedValue(predator.base, feeds + 1))}?`],
  ];
  const spacing = 49;
  ctx.save();
  ctx.strokeStyle = '#87bdc0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 7);
  ctx.lineTo(x + 4, y + (steps.length - 1) * spacing - 7);
  ctx.stroke();
  steps.forEach(([entry, status], index) => {
    const rowY = y + index * spacing;
    const isEaten = index < eaten.length;
    const isTarget = index === steps.length - 1;
    const name = entry.name.toUpperCase();
    if (!isTarget) label(ctx, '↓', x + 4, rowY + 27, { size: 16, align: 'center', color: '#a5c9cd' });
    ctx.globalAlpha = isEaten ? .48 : 1;
    const color = isEaten ? '#e4f2f0' : isTarget ? '#a7e0e9' : '#fff5df';
    label(ctx, name, x + 23, rowY, { size: 18, color, weight: 800 });
    label(ctx, status, x + 23, rowY + 20, { size: 16, color, weight: 800 });
    if (isEaten) {
      ctx.font = '800 18px Arial, sans-serif';
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + 23, rowY - 6);
      ctx.lineTo(x + 23 + ctx.measureText(name).width, rowY - 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}
