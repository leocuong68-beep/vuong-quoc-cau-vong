// Đầu vào cho màn thi đua (sếp chốt 13/12/2026): mỗi bé một tay cầm, dùng cần điều khiển / D-pad
// di chuyển ô của mình, nút dưới (A / ✕) xác nhận, nút phải (B / ◯) bỏ ra chọn lại.
// Trên TV (app Android): phím đến từ PadPlugin theo từng tay cầm (WebView gộp phím mọi tay cầm làm một).
// Trên trình duyệt: Gamepad API, hoặc bàn phím để thử: Tin = mũi tên + Enter + Delete, Mia = W A S D + Space + Q.
import { Capacitor, registerPlugin } from '@capacitor/core';

// tay cầm đã nhận cho từng bé, giữ suốt lúc app mở (đấu lại không phải nhận lại)
export const seats = { tin: null, mia: null };
export const resetSeats = () => {
  seats.tin = null;
  seats.mia = null;
};

const native = Capacitor.isNativePlatform();
const Pad = native ? registerPlugin('Pad') : null;
const KB = {
  ArrowUp: ['kb1', 'up'], ArrowDown: ['kb1', 'down'], ArrowLeft: ['kb1', 'left'], ArrowRight: ['kb1', 'right'], Enter: ['kb1', 'ok'], Delete: ['kb1', 'cancel'], Home: ['kb1', 'reset'], End: ['kb1', 'exit'],
  w: ['kb2', 'up'], s: ['kb2', 'down'], a: ['kb2', 'left'], d: ['kb2', 'right'], ' ': ['kb2', 'ok'], q: ['kb2', 'cancel'], e: ['kb2', 'reset'], z: ['kb2', 'exit'],
};

// onPress(source, action) — action: up | down | left | right | ok | cancel | reset (Y) | exit (X) | other
// Số màn đang nghe tay cầm: chỉ tắt bắt phím khi không còn màn nào (màn mới có thể mở trước khi màn cũ đóng).
let users = 0;
const capture = () => Pad && Pad.setCapture({ on: users > 0 }).catch(() => {});
if (Pad) {
  // TV tắt màn / app quay lại: bật lại bắt phím nếu đang chơi (sếp báo tay cầm mất tác dụng sau một lúc)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && capture());
  window.addEventListener('focus', capture);
}
export const listenPads = (onPress) => {
  const stops = [];
  if (Pad) {
    users++;
    capture();
    const h = Pad.addListener('padkey', (d) => onPress('pad:' + d.id, d.action));
    stops.push(() => {
      users = Math.max(0, users - 1);
      capture();
      Promise.resolve(h).then((x) => x && x.remove && x.remove());
    });
  } else {
    // bàn phím chỉ để thử trên máy tính; trên TV phím remote không điều khiển người chơi
    const onKey = (e) => {
      const k = KB[e.key] || KB[e.key.toLowerCase && e.key.toLowerCase()];
      if (!k) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) onPress(k[0], k[1]);
    };
    window.addEventListener('keydown', onKey, true);
    stops.push(() => window.removeEventListener('keydown', onKey, true));
    let raf = 0;
    const held = {};
    const poll = () => {
      const pads = (navigator.getGamepads && [...navigator.getGamepads()].filter((p) => p && p.connected)) || [];
      pads.forEach((p) => {
        const b = (n) => p.buttons[n] && p.buttons[n].pressed;
        const [x = 0, y = 0] = p.axes;
        const now = { up: b(12) || y < -0.6, down: b(13) || y > 0.6, left: b(14) || x < -0.6, right: b(15) || x > 0.6, ok: b(0), cancel: b(1), exit: b(2), reset: b(3) };
        Object.entries(now).forEach(([a, on]) => {
          const key = p.index + a;
          if (on && !held[key]) onPress('gp:' + p.index, a);
          held[key] = on;
        });
      });
      raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
    stops.push(() => cancelAnimationFrame(raf));
  }
  return () => stops.forEach((f) => f());
};
