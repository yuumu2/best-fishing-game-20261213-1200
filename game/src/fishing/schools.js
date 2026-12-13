import { SPECIES } from '../data/species.js';
import { drawFishFlat } from '../render/fishFlat.js';

export function fishAt(spot, rung) {
  return SPECIES.find(fish => fish.spot === spot && fish.rung === rung);
}

export function drawSchools(ctx, spot, seconds) {
  const common = fishAt(spot, 1);
  const second = fishAt(spot, 2);
  for (let i = 0; i < 15; i++) {
    const direction = i % 2 === 0 ? 1 : -1;
    const across = (seconds * (13 + i % 6) + i * 127) % 1390;
    const x = direction > 0 ? across - 55 : 1335 - across;
    const y = 274 + i * 83 % 342 + Math.sin(seconds + i) * 5;
    drawFishFlat(ctx, i % 5 === 0 ? second : common, { x, y, scale: 75, face: direction });
  }
}
