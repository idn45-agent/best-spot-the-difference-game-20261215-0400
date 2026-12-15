// Procedural WebAudio sounds for Twin Tides: no audio files, no network.
// The context is created lazily on the first user gesture.

let audioContext = null;

export function ensureAudio() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) audioContext = new AudioCtor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function playTone(state, frequency, startOffset, duration, type = 'sine', volume = 0.16) {
  if (state.muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

/** Bright two-note chime, rising with the streak. */
export function playFindSound(state) {
  const lift = Math.min(state.streak, 8) * 40;
  playTone(state, 660 + lift, 0, 0.22, 'sine', 0.18);
  playTone(state, 990 + lift, 0.09, 0.3, 'sine', 0.16);
  playTone(state, 1320 + lift, 0.18, 0.34, 'triangle', 0.1);
}

export function playMissSound(state) {
  playTone(state, 196, 0, 0.24, 'triangle', 0.14);
  playTone(state, 147, 0.1, 0.3, 'triangle', 0.12);
}

export function playHintSound(state) {
  playTone(state, 880, 0, 0.18, 'sine', 0.1);
  playTone(state, 1174, 0.12, 0.26, 'sine', 0.1);
}

export function playClickSound(state) {
  playTone(state, 520, 0, 0.09, 'triangle', 0.08);
}

export function playWinSound(state) {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    playTone(state, frequency, index * 0.13, 0.42, 'triangle', 0.15);
  });
}

export function playLoseSound(state) {
  [392, 330, 262].forEach((frequency, index) => {
    playTone(state, frequency, index * 0.17, 0.4, 'triangle', 0.13);
  });
}
