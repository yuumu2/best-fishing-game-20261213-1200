export function drawLine(ctx, from, to, { slack = 0, current = 0, bobber = true } = {}) {
  const sag = Math.max(0, slack);
  const bend = sag ? current : 0;
  const point = t => {
    const curve = (Math.cosh(.5) - Math.cosh(t - .5)) / (Math.cosh(.5) - 1);
    return {
      x: from.x + (to.x - from.x) * t + bend * curve,
      y: from.y + (to.y - from.y) * t + sag * curve,
    };
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  if (sag) {
    for (let i = 1; i <= 32; i++) {
      const { x, y } = point(i / 32);
      ctx.lineTo(x, y);
    }
  } else {
    ctx.lineTo(to.x, to.y);
  }
  ctx.strokeStyle = '#0a2638';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#fff0cf';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (bobber) {
    const { x, y } = point(.10);
    ctx.fillStyle = '#294d5a';
    ctx.fillRect(x - 4, y - 5, 8, 10);
    ctx.fillStyle = '#fff0cf';
    ctx.fillRect(x - 3, y - 4, 6, 4);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(to.x - 2, to.y - 2, 4, 4);
  ctx.restore();
}
