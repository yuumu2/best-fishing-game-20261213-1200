export const BAITS = Object.freeze([
  Object.freeze({ id: 'nightcrawler', name: 'Nightcrawler', price: 5, reusable: false }),
  Object.freeze({ id: 'glow-jig', name: 'Glow Jig', price: 60, reusable: true }),
]);

export const BAITS_BY_ID = Object.freeze(Object.fromEntries(BAITS.map(bait => [bait.id, bait])));
