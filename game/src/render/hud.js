import { LINE, LOADOUT } from '../config.js';
import { drawFishFlat } from './fishFlat.js';
import { drawFishMetal } from './fishMetal.js';

export function coins(value) {
  return `${value.toLocaleString('en-US')}c`;
}

export function label(ctx, text, x, y, {
  size = 18, align = 'left', color = '#fff5df', weight = 700, mono = false, maxWidth,
} = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${mono ? 'monospace' : 'Arial, sans-serif'}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawCatch(ctx, value, x, y, { size = 72, align = 'left', maxWidth } = {}) {
  label(ctx, 'CATCH', x, y - size * .83, { size: 19, align, color: '#d6f4f0' });
  label(ctx, coins(value), x, y, { size, align, maxWidth, weight: 900 });
}

export function drawCounters(ctx, { caught, cooler, hp, purse }, x, y, { large = false } = {}) {
  label(ctx, `CAUGHT ${caught}`, x, y, { size: large ? 48 : 25 });
  const pipX = x + (large ? 298 : 168);
  for (let i = 0; i < LOADOUT.coolerCapacity; i++) {
    ctx.fillStyle = i < cooler ? '#daf0ed' : '#113b51';
    ctx.fillRect(pipX + i * 13, y - 13, 9, 13);
  }
  label(ctx, `COOLER ${cooler}/${LOADOUT.coolerCapacity}`, pipX, y + 14, { size: 11 });
  label(ctx, `LINE HP ${Math.ceil(hp)}`, x, y + 31, { size: 14 });
  ctx.fillStyle = '#0c3445';
  ctx.fillRect(x, y + 39, 144, 7);
  ctx.fillStyle = hp > 65 ? '#80d5c0' : hp > 35 ? '#e6ad61' : '#e57977';
  ctx.fillRect(x, y + 39, 144 * hp / LINE.maxHP, 7);
  if (purse !== undefined) label(ctx, `PURSE ${coins(purse)}`, x, y + 66, { size: 14 });
}

export function drawTension(ctx, tension, x, y, width = 160) {
  label(ctx, 'TENSION', x, y - 8, { size: 12 });
  ctx.fillStyle = '#133747';
  ctx.fillRect(x, y, width, 8);
  ctx.fillStyle = '#7dc7af';
  ctx.fillRect(x + width * .35, y, width * .43, 8);
  ctx.fillStyle = '#bf666d';
  ctx.fillRect(x + width * .85, y, width * .15, 8);
  ctx.fillStyle = '#fff5df';
  ctx.fillRect(x + width * Math.max(0, Math.min(1, tension)) - 1, y - 3, 3, 14);
}

export function drawChainIcons(ctx, chain, x, y, { metallic = true } = {}) {
  ctx.save();
  ctx.strokeStyle = '#c6e4df';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 24);
  ctx.lineTo(x, y + (chain.length - 1) * 51);
  ctx.stroke();
  chain.forEach((fish, index) => {
    const current = index === chain.length - 1;
    const fy = y + index * 51;
    if (index < chain.length - 1) label(ctx, '↓', x, fy + 31, { size: 19, align: 'center' });
    const draw = current && metallic ? drawFishMetal : drawFishFlat;
    draw(ctx, fish, { x, y: fy, scale: 104 });
    if (current) {
      label(ctx, 'LANDED', x, fy + 39, { size: 13, align: 'center' });
      return;
    }
    label(ctx, 'EATEN', x + 36, fy + 4, { size: 11, color: '#bfdbdb' });
    ctx.strokeStyle = '#e6f0e4';
    ctx.beginPath();
    ctx.moveTo(x - 8, fy - 8);
    ctx.lineTo(x + 8, fy + 8);
    ctx.moveTo(x + 8, fy - 8);
    ctx.lineTo(x - 8, fy + 8);
    ctx.stroke();
  });
  ctx.restore();
  label(ctx, `${chain.length - 1} FED → 1 LANDED`, x, y + chain.length * 51 + 10,
    { size: 13, align: 'center' });
}
