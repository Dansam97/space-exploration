// Sound: tiny WebAudio synth blips, no audio files. Everything is generated
// at run time so the game stays offline and self-contained.

export function createAudio() {
  return { context: null, enabled: true, lastScanBlip: 0 };
}

function ensureContext(audio) {
  if (!audio.context) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audio.context = new Ctor();
    } catch {
      audio.context = null;
    }
  }
  if (audio.context && audio.context.state === 'suspended') audio.context.resume();
  return audio.context;
}

function blip(audio, frequency, durationSeconds, type, gainValue) {
  if (!audio.enabled) return;
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSeconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationSeconds);
}

export function playThrustHum(audio, on) {
  // Thrust is a soft noise the ear reads as effort; keep it short and quiet.
  if (on) blip(audio, 62, 0.12, 'sawtooth', 0.02);
}

export function playScanTick(audio, nowSeconds) {
  if (nowSeconds - audio.lastScanBlip < 0.18) return;
  audio.lastScanBlip = nowSeconds;
  blip(audio, 880, 0.06, 'sine', 0.05);
}

export function playDiscovery(audio) {
  blip(audio, 523, 0.14, 'sine', 0.08);
  setTimeout(() => blip(audio, 784, 0.22, 'sine', 0.08), 110);
  setTimeout(() => blip(audio, 1046, 0.3, 'sine', 0.06), 240);
}

export function playThud(audio) {
  blip(audio, 90, 0.18, 'triangle', 0.12);
}

export function playVictory(audio) {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => blip(audio, freq, 0.3, 'sine', 0.08), i * 140);
  });
}
