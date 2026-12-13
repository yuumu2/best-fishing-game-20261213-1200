export const SPOTS = Object.freeze([
  { id: 'pier', name: 'Gull Pier', maxRung: 4 },
  { id: 'reedmere', name: 'Reedmere', maxRung: 5 },
  { id: 'kelp', name: 'Kelp Gate', maxRung: 5 },
  { id: 'wreck', name: 'Wreck of the Alder', maxRung: 5 },
  { id: 'trench', name: 'Blackwater Trench', maxRung: 5, requiredBait: 'glow-jig' },
].map(Object.freeze));

export const SPOTS_BY_ID = Object.freeze(Object.fromEntries(SPOTS.map(spot => [spot.id, spot])));

// Minutes under oars, ordered as SPOTS on both axes.
export const TRAVEL_MINUTES = Object.freeze([
  [0, 18, 24, 25, 40],
  [18, 0, 17, 29, 36],
  [24, 17, 0, 20, 28],
  [25, 29, 20, 0, 22],
  [40, 36, 28, 22, 0],
].map(Object.freeze));

export const APEX_BELLS = Object.freeze({
  480: Object.freeze({ reedmere: 'old-whiskers' }),
  720: Object.freeze({ wreck: 'the-admiral' }),
  960: Object.freeze({ kelp: 'tidewarden-ray', trench: 'the-drowned-king' }),
});
