import { drawLure, drawTeeth, paintFish } from './fishFlat.js';

const CHROME = ['#5A3A10', '#C8902A', '#FFF4C8', '#E0A838', '#7A4E14'];

export function drawFishMetal(ctx, fish, options) {
  paintFish(ctx, fish, options, (g, { silhouette, details, h, size, head, shape, open, king }) => {
    const chrome = g.createLinearGradient(0, -h, 0, h);
    CHROME.forEach((color, index) => chrome.addColorStop(index / (CHROME.length - 1), color));
    g.fillStyle = chrome;
    g.shadowColor = '#ffc867a8';
    g.shadowBlur = 18;
    g.fill(silhouette);
    g.shadowBlur = 0;
    g.save();
    g.clip(silhouette);
    g.fillStyle = '#1d879d6b';
    g.fillRect(-size / 2, h * .37, size, h * .28);
    g.fillStyle = '#614213aa';
    g.fill(details);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -h * .45, size * .26, h * .29, 0, Math.PI * 1.14, Math.PI * 1.81);
    g.stroke();
    g.fillStyle = '#fffcdf';
    g.fillRect(-size * .12, -h * .3, size * .25, Math.max(1, h * .045));
    g.restore();
    g.save();
    g.beginPath();
    g.rect(-size, -h * 2, size * 2, h * 2);
    g.clip();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    g.stroke(silhouette);
    g.restore();
    g.fillStyle = '#183b42';
    g.beginPath();
    g.arc(head * .71, -h * .27, Math.max(1, size * .021), 0, Math.PI * 2);
    g.fill();
    if (king && open > 0) drawTeeth(g, size, head, open, shape.jaw, '#fff4c8');
    if (shape.feature === 'angler') {
      g.shadowColor = '#fff4c8';
      g.shadowBlur = 18;
      drawLure(g, size, h, '#fff4c8');
    }
  });
}
