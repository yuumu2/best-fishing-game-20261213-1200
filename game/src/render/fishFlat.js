// The same geometry is used for ambient fish, chain icons and hooked fish.
export function paintFish(ctx, fish, { x, y, length, scale = 100, face = 1, angle = 0, mouth = 0 }, paint) {
  const { shape } = fish;
  const size = length ?? scale * shape.length;
  const angler = shape.feature === 'angler';
  const king = fish.id === 'the-drowned-king';
  const h = size * shape.depth * (angler ? .66 : .5);
  const head = size * .48;
  const tail = -size * (.5 - shape.tail);
  const open = mouth * h;
  const eel = shape.feature === 'eel';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(face, 1);

  const silhouette = new Path2D();
  silhouette.moveTo(tail, 0);
  silhouette.quadraticCurveTo(tail - size * .13, -h * .75, -size * .52, -h);
  silhouette.lineTo(-size * .46, 0);
  silhouette.lineTo(-size * .52, h);
  silhouette.quadraticCurveTo(tail - size * .1, h * .68, tail, 0);
  if (angler) {
    silhouette.bezierCurveTo(-size * .14, -h * 1.38, head * .52, -h * 1.47, head * .94, -h * .47);
    silhouette.lineTo(head * .75, -h * .19);
    silhouette.lineTo(head, -h * .26);
    silhouette.bezierCurveTo(head * .97, h * 1.42, -size * .02, h * 1.37, tail, 0);
  } else {
    silhouette.bezierCurveTo(-size * .12, -h * (eel ? 1 : 1.4), head * .55, -h * 1.2, head, -open);
    silhouette.lineTo(head - open * (1 + shape.jaw), 0);
    silhouette.lineTo(head, open);
    silhouette.bezierCurveTo(head * .5, h * 1.2, -size * .10, eel ? h * 1.45 : h, tail, 0);
  }
  silhouette.closePath();
  if (king) {
    for (const sign of [-1, 1]) {
      silhouette.moveTo(-size * .23, sign * h * .32);
      if (sign < 0) {
        silhouette.lineTo(-size * .19, sign * h * 1.54);
        silhouette.lineTo(size * .10, sign * h * .60);
        silhouette.lineTo(size * .17, sign * h * .30);
      } else {
        silhouette.lineTo(size * .17, sign * h * .30);
        silhouette.lineTo(size * .10, sign * h * .60);
        silhouette.lineTo(-size * .19, sign * h * 1.54);
      }
      silhouette.closePath();
    }
  }

  const details = new Path2D();
  details.moveTo(-size * .2, -h * .53);
  details.lineTo(-size * shape.fins, -h * (eel ? 1 : 1.37));
  details.lineTo(size * .14, -h * .55);
  details.moveTo(size * .16, h * .22);
  details.lineTo(-size * shape.fins, h * .73);
  details.lineTo(-size * .03, h * .12);
  paint(ctx, { silhouette, details, size, h, head, open, shape, king });
  ctx.restore();
}

export function drawFishFlat(ctx, fish, options) {
  paintFish(ctx, fish, options, (g, { silhouette, details, size, h, head, open, shape }) => {
    const [body, accent] = options.palette ?? shape.palette;
    g.fillStyle = body;
    g.fill(silhouette);
    g.fillStyle = accent;
    g.fill(details);
    g.beginPath();
    g.arc(head * .68, -h * .32, Math.max(1, size * .022), 0, Math.PI * 2);
    g.fill();
    if (open > 0) {
      g.strokeStyle = options.rim ?? accent;
      g.lineWidth = Math.max(1, size * .006);
      g.beginPath();
      g.moveTo(head, -open);
      g.lineTo(head - open * (1 + shape.jaw), 0);
      g.lineTo(head, open);
      g.stroke();
      drawTeeth(g, size, head, open, shape.jaw, g.strokeStyle);
    }
    if (shape.feature === 'angler') drawLure(g, size, h, accent);
  });
}

export function drawTeeth(ctx, size, head, open, jaw, color) {
  ctx.fillStyle = color;
  for (const sign of [-1, 1]) {
    for (let i = 1; i <= 4; i++) {
      const step = i * .16;
      const x = head - open * (1 + jaw) * step;
      const y = sign * open * (1 - step);
      ctx.beginPath();
      ctx.moveTo(x - size * .009, y - sign * size * .009);
      ctx.lineTo(x + size * .009, y + sign * size * .009);
      ctx.lineTo(x + size * .022, y - sign * size * .033);
      ctx.fill();
    }
  }
}

export function drawLure(ctx, size, h, color) {
  ctx.beginPath();
  ctx.moveTo(size * .24, -h * .66);
  ctx.bezierCurveTo(size * .34, -h * 1.62, size * .64, -h * 1.72, size * .65, -h * .87);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, size * .012);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size * .65, -h * .87, Math.max(1, size * .034), 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
