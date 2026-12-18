// Tiny WebAudio blips, no files. Created on first user gesture.
let ctx = null;
export function blip(freq = 660, dur = 0.09, type = 'sine', gain = 0.05) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* sound is optional */ }
}
export function fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.16, 'triangle', 0.06), i * 110)); }
export function thud() { blip(120, 0.18, 'sawtooth', 0.04); }
