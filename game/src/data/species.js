// Each group runs from the starter fish to the largest resident predator.
const groups = {
  pier: [
    ['glass-minnow', 'Glass Minnow', 2, .20, .28],
    ['pier-perch', 'Pier Perch', 8, .32, .39],
    ['striped-bass', 'Striped Bass', 30, .48, .35],
    ['copper-pike', 'Copper Pike', 110, .68, .22],
  ],
  reedmere: [
    ['reed-shiner', 'Reed Shiner', 3, .22, .26],
    ['mud-sunfish', 'Mud Sunfish', 10, .31, .53],
    ['bronze-carp', 'Bronze Carp', 36, .48, .46],
    ['snapjaw-gar', 'Snapjaw Gar', 120, .68, .22],
    ['old-whiskers', 'Old Whiskers', 440, 1, .35],
  ],
  kelp: [
    ['silver-sprat', 'Silver Sprat', 3, .21, .24],
    ['kelp-wrasse', 'Kelp Wrasse', 12, .32, .42],
    ['harlequin-mackerel', 'Harlequin Mackerel', 44, .48, .29],
    ['kelp-barracuda', 'Kelp Barracuda', 140, .70, .20],
    ['tidewarden-ray', 'Tidewarden Ray', 500, 1, .45],
  ],
  wreck: [
    ['rust-goby', 'Rust Goby', 4, .22, .32],
    ['wreck-snapper', 'Wreck Snapper', 16, .33, .44],
    ['ghost-grouper', 'Ghost Grouper', 56, .50, .46],
    ['ironside-moray', 'Ironside Moray', 170, .72, .16, 'eel'],
    ['the-admiral', 'The Admiral', 600, 1, .43],
  ],
  trench: [
    ['lanternfish', 'Lanternfish', 5, .22, .32],
    ['viperfish', 'Viperfish', 20, .34, .25],
    ['gulper-eel', 'Gulper Eel', 70, .51, .16, 'eel'],
    ['abyss-angler', 'Abyss Angler', 220, .70, .52, 'angler'],
    ['the-drowned-king', 'The Drowned King', 900, 1, .46],
  ],
};

const palettes = {
  pier: ['#4C9EAC', '#266981'],
  reedmere: ['#549F9B', '#276467'],
  kelp: ['#589CA7', '#285C74'],
  wreck: ['#487F94', '#29586F'],
  trench: ['#2F6276', '#173D51'],
};

export const SPECIES = Object.freeze(Object.entries(groups).flatMap(([spot, fish]) =>
  fish.map(([id, name, base, length, depth, feature = null], index) => Object.freeze({
    id, name, spot, base, rung: index + 1,
    shape: Object.freeze({
      length, depth, feature,
      tail: feature === 'eel' ? .12 : .24,
      fins: feature === 'eel' ? .08 : .22,
      jaw: spot === 'trench' ? .30 : .17,
      palette: palettes[spot],
    }),
  })),
));

export const SPECIES_BY_ID = Object.freeze(Object.fromEntries(
  SPECIES.map(fish => [fish.id, fish]),
));
