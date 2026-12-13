const sounds = {
  cast: [245, 584, .13, 'triangle'],
  plop: [170, 63, .16, 'sine'],
  bite: [520, 900, .10, 'triangle'],
  strike: [820, 345, .15, 'triangle'],
  snap: [190, 44, .24, 'sawtooth'],
  coin: [780, 1490, .22, 'sine'],
  bell: [435, 433, .62, 'triangle'],
};

export function createAudio() {
  let audio;
  return {
    unlock() {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) return;
      audio ??= new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    },
    play(name) {
      if (!audio || audio.state !== 'running') return;
      const [from, to, duration, type] = sounds[name];
      const now = audio.currentTime;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = type;
      tone.frequency.setValueAtTime(from, now);
      tone.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(name === 'snap' ? .05 : .11, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + duration);
    },
  };
}
