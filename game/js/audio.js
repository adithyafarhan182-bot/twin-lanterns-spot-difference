// Tiny WebAudio chimes, synthesised on the spot: no files, no network.
// The context is created lazily on the first tap so browsers stay happy.

let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, start, length, type = "sine", volume = 1) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const at = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

// A found difference: a bright two-note lantern chime, higher with streak.
export function playFound(streak) {
  const lift = Math.min(streak, 8) * 40;
  tone(880 + lift, 0, 0.22, "sine", 0.9);
  tone(1318 + lift, 0.09, 0.34, "sine", 0.8);
  tone(2637 + lift, 0.09, 0.18, "triangle", 0.25);
}

// A wrong tap: a soft wooden thud, never a harsh buzz.
export function playWrong() {
  tone(196, 0, 0.18, "triangle", 0.9);
  tone(147, 0.05, 0.24, "triangle", 0.7);
}

export function playHint() {
  tone(1568, 0, 0.3, "sine", 0.5);
  tone(2093, 0.14, 0.4, "sine", 0.4);
}

export function playTick() {
  tone(1175, 0, 0.07, "square", 0.16);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((freq, i) => tone(freq, i * 0.13, 0.5, "sine", 0.75));
}

// A soft marimba arpeggio when a new level's lanterns light.
export function playLevelStart() {
  [392, 523, 659].forEach((freq, i) => tone(freq, i * 0.09, 0.32, "triangle", 0.55));
}

export function playLose() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.2, 0.45, "triangle", 0.7));
}
