// All sound is synthesized with WebAudio: no audio files, nothing fetched.
// The context is created on the first user gesture; until then every call
// is a silent no-op, which also keeps headless screenshots quiet.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Sound is garnish; a failure must never stop the game.
  }
}

export function sfxJump() {
  blip(280, 0.16, 'sine', 0.12, 620);
}

export function sfxCorn() {
  blip(880, 0.09, 'triangle', 0.12, 1320);
}

export function sfxPie() {
  blip(523, 0.12, 'triangle', 0.14, 784);
  setTimeout(() => blip(784, 0.16, 'triangle', 0.12, 1046), 90);
}

export function sfxStumble() {
  blip(180, 0.22, 'sawtooth', 0.14, 70);
}

export function sfxKnife() {
  blip(1400, 0.12, 'sine', 0.07, 300);
}

export function sfxGobble() {
  // A turkey's gobble: three quick low clucks.
  [0, 110, 230].forEach((delay, i) => {
    setTimeout(() => blip(i === 2 ? 320 : 240, 0.09, 'square', 0.05, 160), delay);
  });
}

export function sfxCaught() {
  blip(220, 0.5, 'sawtooth', 0.14, 55);
}

export function sfxEscape() {
  [523, 659, 784, 1046].forEach((f, i) => {
    setTimeout(() => blip(f, 0.22, 'triangle', 0.12), i * 130);
  });
}
