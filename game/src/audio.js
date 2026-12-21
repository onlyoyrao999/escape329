// Tiny WebAudio synth: every sound is an oscillator, no audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const s = a.currentTime + t0;
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(vol, s + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  o.connect(g).connect(a.destination); o.start(s); o.stop(s + dur + 0.05);
}
export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  pickup() { tone(880, 0, 0.12, 'sine', 0.14); tone(1318, 0.09, 0.18, 'sine', 0.12); },
  unlock() { tone(196, 0, 0.1, 'square', 0.07); tone(392, 0.1, 0.14, 'square', 0.07); tone(784, 0.22, 0.25, 'triangle', 0.14); },
  denied() { tone(160, 0, 0.16, 'sawtooth', 0.06); tone(140, 0.14, 0.2, 'sawtooth', 0.06); },
  keypad(d) { tone(520 + d * 45, 0, 0.09, 'square', 0.05); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.22, 0.7, 'sine', 0.13)); },
  creak() { tone(90, 0, 0.5, 'sawtooth', 0.045); tone(120, 0.18, 0.45, 'sawtooth', 0.035); },
  win() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.16, 0.8, 'triangle', 0.15)); },
};
