// Tiny WebAudio synth: no audio files, every sound is a shaped oscillator.
let ctx = null;
let muted = false;
export const toggleMute = () => { muted = !muted; return muted; };
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(); const g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.1, 760),
  hit: () => { tone(160, 0.18, 'sawtooth', 0.14, 60); tone(90, 0.22, 'square', 0.08, 45); },
  block: () => tone(880, 0.14, 'triangle', 0.1, 660),
  burn: () => tone(300, 0.3, 'sawtooth', 0.06, 90),
  draw: () => tone(700, 0.07, 'sine', 0.05, 980),
  hurt: () => tone(220, 0.2, 'square', 0.1, 110),
  die: () => tone(400, 0.5, 'triangle', 0.12, 50),
  gold: () => { tone(1180, 0.1, 'sine', 0.09); tone(1560, 0.16, 'sine', 0.09, null, 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.16)),
  click: () => tone(640, 0.06, 'sine', 0.06, 820),
};
