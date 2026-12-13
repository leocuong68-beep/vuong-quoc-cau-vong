// Đầu vào cho màn thi đua: mỗi bé một tay cầm PS4, bấm thẳng 1 trong 4 phím × ○ □ △ ứng với 4 đáp án.
// Trên TV (app Android): phím đến từ PadPlugin theo từng tay cầm (WebView gộp phím mọi tay cầm làm một).
// Trên trình duyệt: Gamepad API (nút 0–3), hoặc bàn phím: Tin = 1 2 3 4, Mia = 7 8 9 0 (để thử).
import { Capacitor, registerPlugin } from '@capacitor/core';

// Vị trí 4 phím mặt trên mọi tay cầm (PS4 không in ký hiệu, GameSir in A B X Y):
// nút 0 = dưới (✕ / A), 1 = phải (◯ / B), 2 = trái (▢ / X), 3 = trên (△ / Y).
// Ô đáp án xếp hình thoi đúng như vị trí phím, nên bé nhìn ô ở đâu thì bấm phím ở đó.
export const SLOTS = {
  2: [2, 1], // trái, phải
  3: [2, 3, 1], // trái, trên, phải
  4: [3, 2, 1, 0], // trên, trái, phải, dưới
};
export const POS = { 0: 'bottom', 1: 'right', 2: 'left', 3: 'top' };
export const BUTTONS = [
  // PS4 ✕ ◯ ▢ △ = tay cầm kiểu Xbox (GameSir…) A B X Y, cùng vị trí dưới / phải / trái / trên
  { id: 'cross', sym: '✕', alt: 'A', color: '#5b8def' },
  { id: 'circle', sym: '◯', alt: 'B', color: '#ff5b5b' },
  { id: 'square', sym: '▢', alt: 'X', color: '#e35bd8' },
  { id: 'triangle', sym: '△', alt: 'Y', color: '#2fbf8f' },
];
const INDEX = { cross: 0, circle: 1, square: 2, triangle: 3 };
const KB = { 1: ['kb1', 0], 2: ['kb1', 1], 3: ['kb1', 2], 4: ['kb1', 3], 7: ['kb2', 0], 8: ['kb2', 1], 9: ['kb2', 2], 0: ['kb2', 3] };

// tay cầm đã nhận cho từng bé, giữ suốt lúc app mở (đấu lại không phải nhận lại)
export const seats = { tin: null, mia: null };
export const resetSeats = () => {
  seats.tin = null;
  seats.mia = null;
};

const Pad = Capacitor.isNativePlatform() ? registerPlugin('Pad') : null;

// onPress(source, buttonIndex) — buttonIndex 0..3, hoặc -1 cho phím khác (vẫn dùng để nhận tay cầm)
export const listenPads = (onPress) => {
  const stops = [];
  if (Pad) {
    Pad.setCapture({ on: true }).catch(() => {});
    const h = Pad.addListener('padkey', (d) => {
      const i = d.name in INDEX ? INDEX[d.name] : -1;
      onPress('pad:' + (d.id || d.device), i);
    });
    stops.push(() => {
      Pad.setCapture({ on: false }).catch(() => {});
      Promise.resolve(h).then((x) => x && x.remove && x.remove());
    });
  }
  const onKey = (e) => {
    const k = KB[e.key];
    if (!k) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) onPress(k[0], k[1]);
  };
  window.addEventListener('keydown', onKey, true);
  stops.push(() => window.removeEventListener('keydown', onKey, true));
  // Gamepad API (trình duyệt máy tính); trên TV phím tay cầm đã được PadPlugin giữ lại nên không trùng
  let raf = 0;
  const held = {};
  const poll = () => {
    const pads = (navigator.getGamepads && [...navigator.getGamepads()].filter((p) => p && p.connected)) || [];
    pads.forEach((p) => {
      for (let b = 0; b < 4; b++) {
        const key = p.index + ':' + b;
        const on = p.buttons[b] && p.buttons[b].pressed;
        if (on && !held[key]) onPress('gp:' + p.index, b);
        held[key] = on;
      }
    });
    raf = requestAnimationFrame(poll);
  };
  raf = requestAnimationFrame(poll);
  stops.push(() => cancelAnimationFrame(raf));
  return () => stops.forEach((f) => f());
};
