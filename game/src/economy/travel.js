import { DAY } from '../config.js';
import { APEX_BELLS, SPOTS, TRAVEL_MINUTES } from '../data/spots.js';

export function travelMinutes(from, to) {
  const departure = SPOTS.findIndex(spot => spot.id === from);
  const destination = SPOTS.findIndex(spot => spot.id === to);
  return TRAVEL_MINUTES[departure]?.[destination] ?? null;
}

export function planTravel(from, to, departure) {
  const duration = travelMinutes(from, to);
  if (!duration || departure < DAY.start || departure + duration >= DAY.end) return null;
  return { from, to, departure, arrival: departure + duration };
}

export function apexAtBell(time, anchoredSpot) {
  return APEX_BELLS[time]?.[anchoredSpot] ?? null;
}
