// Tiny WebAudio bleeps: find chime, miss buzz, win fanfare. No assets.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = .16, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + .02);
}
export const sfx = {
  find(streak = 0) { const b = 660 + Math.min(streak, 8) * 60; tone(b, .14); tone(b * 1.5, .2, "sine", .14, .07); },
  miss() { tone(160, .22, "sawtooth", .08); },
  hint() { tone(990, .12, "triangle", .12); tone(1320, .16, "triangle", .1, .09); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, "triangle", .16, i * .11)); },
  click() { tone(520, .06, "triangle", .08); },
};
