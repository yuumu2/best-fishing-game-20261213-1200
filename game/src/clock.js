import { DAY } from './config.js';

export function formatTime(minute) {
  return [Math.floor(minute / 60), Math.floor(minute % 60)]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function tideAt(minute) {
  return Math.floor((minute - DAY.start) / DAY.bellInterval) % 2 ? 'HIGH' : 'LOW';
}

export function advanceClock(state, seconds, onBell, onDusk) {
  const before = state.minute;
  state.minute = Math.min(DAY.end, before + seconds / DAY.secondsPerMinute);
  for (let bell = DAY.start + DAY.bellInterval; bell < DAY.end; bell += DAY.bellInterval) {
    if (before < bell && state.minute >= bell) onBell(bell);
  }
  if (before < DAY.end && state.minute === DAY.end) onDusk();
}
