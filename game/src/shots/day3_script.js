// Canonical Day 3 events and reconciliation targets from DESIGN.md §5.
export const PREVIOUS_LOG = ['glass-minnow', 'mud-sunfish', 'silver-sprat', 'rust-goby'];

const land = (time, fish, feeds, redline = 0) => ({ type: 'land', time, fish, feeds, redline });
const frame = (time, sheet, spot, expected) => ({ type: 'frame', time, sheet, spot, expected });

export const DAY3_SCRIPT = [
  { type: 'buy', time: '06:00', bait: 'nightcrawler', quantity: 8, cost: 40 },
  land('06:24', 'pier-perch', 1),
  land('06:41', 'striped-bass', 2),
  land('07:18', 'copper-pike', 3),
  { type: 'bell', time: '08:00', spot: 'reedmere', apex: 'old-whiskers' },
  land('08:12', 'bronze-carp', 2),
  { type: 'loss', time: '08:47', fish: 'snapjaw-gar', predator: 'old-whiskers',
    feeds: 3, redline: 6, value: 300, hpBefore: 61, hpAfter: 40 },
  land('09:30', 'snapjaw-gar', 3, 5),
  { type: 'sale', time: '10:00', subtotal: 719, orders: ['odile-pike'], bonus: 80,
    repair: 74, hpBefore: 26, bait: 'nightcrawler', quantity: 4, cost: 20, purse: 1080 },
  land('10:44', 'harlequin-mackerel', 2),
  land('11:05', 'kelp-wrasse', 1),
  land('11:31', 'kelp-barracuda', 3),
  { type: 'bell', time: '12:00', spot: 'wreck', apex: 'the-admiral' },
  land('12:22', 'ghost-grouper', 2),
  land('13:06', 'the-admiral', 4, 6),
  frame('13:06', 1, 'wreck', { catchValue: 3087, caught: 10, feeds: 23, log: 14, cooler: 5, hp: 58, purse: 1080 }),
  land('13:34', 'wreck-snapper', 1, 1),
  { type: 'sale', time: '14:04', subtotal: 2392, orders: ['bram-wrasse', 'sela-admiral'],
    bonus: 340, repair: 46, hpBefore: 54, bait: 'glow-jig', quantity: 1, cost: 60, purse: 3706 },
  frame('14:06', 2, 'pier', { catchValue: 3111, caught: 11, feeds: 24, log: 15, cooler: 0, hp: 100, purse: 3706 }),
  { type: 'arrival', time: '15:05', spot: 'trench', duration: 40 },
  land('15:28', 'gulper-eel', 2),
  land('15:52', 'viperfish', 1),
  { type: 'bell', time: '16:00', spot: 'trench', apex: 'the-drowned-king', foreclosed: 'tidewarden-ray' },
  { type: 'strike', time: '16:31', fish: 'abyss-angler', predator: 'the-drowned-king', feeds: 3, redline: 21 },
  frame('16:31', 3, 'trench', { catchValue: 3281, caught: 13, feeds: 27, log: 17, cooler: 2, hp: 61, purse: 3706 }),
  land('16:44', 'the-drowned-king', 4),
  land('17:20', 'abyss-angler', 3),
  { type: 'sale', time: '18:00', subtotal: 3420, orders: ['sela-angler'], bonus: 120, purse: 7246 },
  frame('18:00', 4, 'trench', { catchValue: 6531, caught: 15, feeds: 34, log: 19, purse: 7246 }),
];

export const DAY3_TOTALS = {
  subtotals: [719, 2392, 3420],
  startingPurse: 415, purse: 7246, net: 6831,
  baseValue: 2382, chainBonus: 4149, orderIncome: 540, orders: 4,
  costs: 240, longestChain: 5, speciesCount: 24, coolerCapacity: 6,
  missedOrders: ['odile-lanternfish', 'bram-ray'],
  unlogged: ['reed-shiner', 'lanternfish', 'ironside-moray', 'old-whiskers', 'tidewarden-ray'],
  chase: { rival: 'ines', gap: 289, bankedLead: 11 },
};
