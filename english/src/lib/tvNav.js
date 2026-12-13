// Điều khiển bằng remote TV (D-pad + OK) hoặc tay cầm game (13/12/2026).
// Phím mũi tên / D-pad / cần trái: chuyển ô sáng sang nút gần nhất theo hướng bấm.
// OK / Enter / nút A: bấm. Back / Esc / nút B: quay lại trang trước.
// Chuột và cảm ứng vẫn dùng như cũ; khung sáng chỉ hiện khi đang điều khiển bằng phím.

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

const visible = (el) => {
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return false;
  const st = window.getComputedStyle(el);
  return st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) > 0.05;
};
// Hộp thoại đang mở (menu ba mẹ…): chỉ đi trong hộp thoại.
const scope = () => {
  const modals = [...document.querySelectorAll('[role="dialog"], .parents-back, .sheet-box')].filter(visible);
  return modals[modals.length - 1] || document;
};
const candidates = () => [...scope().querySelectorAll(FOCUSABLE)].filter(visible);
const center = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
};

export const move = (key) => {
  const [dx, dy] = DIRS[key];
  const list = candidates();
  if (!list.length) return false;
  const cur = document.activeElement;
  if (!cur || cur === document.body || !list.includes(cur)) {
    // chưa chọn gì: lấy nút trên cùng bên trái, ưu tiên đáp án / nút chính
    const main = list.find((el) => el.matches('.choice, .primary, .next, .tile:not(.locked)')) || list[0];
    focus(main);
    return true;
  }
  // Màn hình có thể chỉ định ô kế tiếp: data-nav-up=".avatar" (tương tự down/left/right)
  const hint = cur.dataset && cur.dataset['nav' + key.slice(5)];
  if (hint) {
    const t = list.find((el) => el.matches(hint));
    if (t) {
      focus(t);
      return true;
    }
  }
  const a = center(cur);
  let best = null;
  let bestScore = Infinity;
  for (const el of list) {
    if (el === cur) continue;
    const b = center(el);
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const along = vx * dx + vy * dy; // khoảng cách theo hướng bấm
    if (along <= 4) continue;
    // lệch sang ngang: tính khoảng hở giữa hai ô (0 nếu hai ô chồng nhau theo chiều ngang/dọc)
    const gap = dy
      ? Math.max(0, b.r.left - a.r.right, a.r.left - b.r.right)
      : Math.max(0, b.r.top - a.r.bottom, a.r.top - b.r.bottom);
    const across = Math.abs(vx * dy) + Math.abs(vy * dx);
    const score = along + across * (gap > 0 ? 2.5 : 0.3);
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  if (best) focus(best);
  return !!best;
};

const focus = (el) => {
  document.documentElement.classList.add('tv-nav');
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
};

const press = () => {
  const el = document.activeElement;
  if (!el || el === document.body) return move('ArrowDown');
  // nút thật tự bấm bằng Enter; thẻ div có tabindex thì bấm hộ
  if (!el.matches('button, a, input, select, textarea')) el.click();
  return true;
};
const back = () => {
  window.dispatchEvent(new Event('app-back'));
};

const isTyping = () => {
  const el = document.activeElement;
  return el && (el.matches('textarea') || (el.matches('input') && !['button', 'checkbox', 'radio'].includes(el.type)));
};

const onKey = (e) => {
  if (window.__tvNavOff) return; // màn thi đua tự điều khiển phím và tay cầm
  if (DIRS[e.key]) {
    if (isTyping() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    // luôn chặn phím mũi tên: để WebView tự chuyển ô thì khung sáng lệch với ô thật được chọn
    move(e.key);
    e.preventDefault();
  } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Select') {
    if (isTyping()) return;
    const el = document.activeElement;
    if (!el || el === document.body || !el.matches('button, a')) {
      press();
      e.preventDefault();
    }
  } else if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || (e.key === 'Backspace' && !isTyping())) {
    back();
    e.preventDefault();
  }
};

// Tay cầm: D-pad (nút 12–15) hoặc cần trái; A (0) = bấm, B (1) = quay lại. Giữ thì lặp sau 400 ms.
const PAD = { 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const held = {};
const pollPads = (t) => {
  const pads = (navigator.getGamepads && [...navigator.getGamepads()].filter(Boolean)) || [];
  const now = {};
  for (const p of pads) {
    Object.entries(PAD).forEach(([i, key]) => p.buttons[i] && p.buttons[i].pressed && (now[key] = true));
    const [x = 0, y = 0] = p.axes;
    if (y < -0.6) now.ArrowUp = true;
    if (y > 0.6) now.ArrowDown = true;
    if (x < -0.6) now.ArrowLeft = true;
    if (x > 0.6) now.ArrowRight = true;
    if (p.buttons[0] && p.buttons[0].pressed) now.A = true;
    if (p.buttons[1] && p.buttons[1].pressed) now.B = true;
  }
  if (window.__tvNavOff) {
    Object.keys(held).forEach((k) => delete held[k]);
    requestAnimationFrame(pollPads);
    return;
  }
  for (const key of Object.keys(now)) {
    const h = held[key];
    if (!h || (DIRS[key] && t - h.at > (h.rep ? 160 : 400))) {
      held[key] = { at: t, rep: !!h };
      if (DIRS[key]) move(key);
      else if (key === 'A') {
        if (Date.now() - lastOk < 400) continue;
        lastOk = Date.now();
        const el = document.activeElement;
        if (el && el !== document.body) el.click();
        else move('ArrowDown');
      } else if (key === 'B') back();
    }
  }
  Object.keys(held).forEach((k) => !now[k] && delete held[k]);
  if (pads.length) requestAnimationFrame(pollPads);
  else polling = false;
};
let polling = false;
const startPads = () => {
  if (!polling) {
    polling = true;
    requestAnimationFrame(pollPads);
  }
};

// Giữ nút OK trên remote thì Android gửi Enter lặp lại: một lần giữ vừa chọn đáp án vừa bấm luôn "Tiếp".
// Chặn phím OK lặp và OK bấm dồn trong 400 ms (sếp báo 13/12: app tự chạy).
// Cách chặn chắc nhất: đã nhận OK thì bỏ qua mọi OK tiếp theo cho tới khi nút được nhả ra (keyup).
let lastOk = 0;
let okHeld = false;
const isOk = (e) => e.key === 'Enter' || e.key === ' ' || e.key === 'Select';
const guardOk = (e) => {
  if (!isOk(e)) return;
  const now = Date.now();
  if (e.repeat || (okHeld && now - lastOk < 5000) || (!window.__tvNavOff && now - lastOk < 400)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return;
  }
  okHeld = true;
  lastOk = now;
};
const releaseOk = (e) => {
  if (isOk(e)) okHeld = false;
};

export const installTvNav = () => {
  if (typeof window === 'undefined') return;
  window.addEventListener('keydown', guardOk, true);
  window.addEventListener('keyup', releaseOk, true);
  window.addEventListener('keydown', onKey);
  window.addEventListener('gamepadconnected', startPads);
  // chuột / chạm thì tắt khung sáng
  window.addEventListener('pointerdown', () => document.documentElement.classList.remove('tv-nav'));
  const st = document.createElement('style');
  st.textContent =
    '.tv-nav :focus{outline:7px solid #FFC93C !important;outline-offset:5px;box-shadow:0 0 0 14px rgba(255,201,60,.35) !important;z-index:5}';
  document.head.appendChild(st);
  // trên TV: hiện khung chọn ngay từ đầu (không đợi lần bấm phím đầu tiên)
  try {
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) document.documentElement.classList.add('tv-nav');
  } catch (e) {
    // không phải app
  }
};
