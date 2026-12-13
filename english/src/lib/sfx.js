// Tiếng đúng / sai ngắn bằng WebAudio (không cần file).
let ctx = null;
const tone = (freqs, dur = 0.12, type = 'sine', gain = 0.12) => {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    let t = ctx.currentTime;
    freqs.forEach((f) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur);
      t += dur * 0.9;
    });
  } catch (e) {
    // không có âm thanh
  }
};
export const sfx = {
  ok: () => tone([660, 880, 1320], 0.11, 'triangle'),
  bad: () => tone([300, 220], 0.16, 'sawtooth', 0.06),
  star: () => tone([784, 988, 1175, 1568], 0.12, 'triangle'),
  tap: () => tone([520], 0.05, 'sine', 0.05),
};
