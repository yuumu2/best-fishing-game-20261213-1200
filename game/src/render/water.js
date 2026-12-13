import { HEIGHT, SKY_HEIGHT, WATER, WIDTH } from '../config.js';

export function drawWater(ctx, { spot = 'pier', time = 0, dusk = false } = {}) {
  const trench = spot === 'trench';
  const palette = trench ? WATER.trench : WATER.bay;
  ctx.fillStyle = dusk ? '#36556c' : '#9fc9cb';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = dusk ? '#274554' : '#62959c';
  ctx.beginPath();
  ctx.moveTo(0, SKY_HEIGHT);
  ctx.lineTo(0, 57);
  ctx.lineTo(140, 42);
  ctx.lineTo(318, 71);
  ctx.lineTo(520, 50);
  ctx.lineTo(695, 76);
  ctx.lineTo(980, 55);
  ctx.lineTo(WIDTH, 68);
  ctx.lineTo(WIDTH, SKY_HEIGHT);
  ctx.fill();

  for (const [index, y] of [SKY_HEIGHT, 265, 478].entries()) {
    ctx.fillStyle = palette[index];
    ctx.fillRect(0, y, WIDTH, HEIGHT - y);
  }
  ctx.fillStyle = '#b1e3de80';
  ctx.fillRect(0, SKY_HEIGHT, WIDTH, 2);
  ctx.fillStyle = '#a0e9eb18';
  for (let i = 0; i < 34; i++) {
    const x = ((i * 173 + time * (trench ? 26 : 9)) % (WIDTH + 140)) - 110;
    const y = SKY_HEIGHT + 10 + (i * 47) % 588;
    ctx.fillRect(x, y, trench ? 46 + (i % 5) * 16 : 18 + (i % 5) * 9, 1);
  }

  ctx.fillStyle = trench ? '#0b2638' : '#164d5a';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  ctx.lineTo(0, trench ? 275 : 573);
  ctx.lineTo(125, trench ? 398 : 608);
  ctx.lineTo(290, 650);
  ctx.lineTo(540, 631);
  ctx.lineTo(775, 676);
  ctx.lineTo(1015, 632);
  ctx.lineTo(WIDTH, trench ? 365 : 585);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();
  if (spot === 'wreck') {
    ctx.save();
    ctx.translate(1035, 580);
    ctx.rotate(-.22);
    ctx.fillStyle = '#10394d';
    ctx.beginPath();
    ctx.moveTo(-253, -32);
    ctx.lineTo(170, -32);
    ctx.lineTo(102, 39);
    ctx.lineTo(-195, 40);
    ctx.fill();
    ctx.fillRect(-37, -157, 9, 133);
    ctx.fillRect(-100, -126, 129, 6);
    ctx.restore();
  }
  if (spot === 'pier') {
    ctx.fillStyle = '#235869';
    ctx.fillRect(0, 69, 218, 12);
    for (const x of [17, 91, 174]) ctx.fillRect(x, 80, 8, 194);
  }
  if (spot === 'kelp' || spot === 'reedmere') {
    ctx.strokeStyle = '#276774';
    ctx.lineWidth = 5;
    for (let i = 0; i < 15; i++) {
      const x = (i * 89 + 30) % WIDTH;
      ctx.beginPath();
      ctx.moveTo(x, 690);
      ctx.bezierCurveTo(x + 38, 620, x - 34, 609, x + 15, 524 + (i * 23) % 101);
      ctx.stroke();
    }
  }
}

export function drawBoat(ctx, x, y = SKY_HEIGHT) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#173e50';
  ctx.beginPath();
  ctx.moveTo(-79, -7);
  ctx.lineTo(75, -7);
  ctx.lineTo(51, 15);
  ctx.lineTo(-58, 15);
  ctx.fill();
  ctx.fillStyle = '#527e89';
  ctx.fillRect(-68, -7, 128, 4);
  ctx.fillRect(-12, -31, 23, 24);
  ctx.beginPath();
  ctx.arc(0, -37, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#173e50';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(3, -21);
  ctx.lineTo(46, -32);
  ctx.lineTo(79, -37);
  ctx.stroke();
  ctx.restore();
  return { x: x + 79, y: y - 37 };
}

export function drawDavit(ctx, x, y, reach) {
  ctx.strokeStyle = '#31576a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + 74);
  ctx.lineTo(x, y);
  ctx.lineTo(x + reach, y);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 42);
  ctx.lineTo(x + reach * .56, y);
  ctx.stroke();
  return { x: x + reach, y };
}
