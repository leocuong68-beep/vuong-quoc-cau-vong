// Mục 7 + 8 (sếp 13/12/2026):
//  - Mỗi ngày: 10 từ mới dạng thẻ lật (hình + chữ + giọng) và 5 câu giao tiếp.
//  - Nhiệm vụ hôm nay: đạt 3 sao ở một bài bất kỳ. Trên TV, chưa xong nhiệm vụ thì YouTube / GeForce NOW bị khoá
//    (khoá ở phần Android, xem LockService.java); ba mẹ nhập mã 6868 để mở cho hôm nay.
import VO from './vo-tieng-anh.json';
import { PHRASES } from './phrases.js';
import { state, profile } from './store.js';

export const WORDS_PER_DAY = 10;
export const PHRASES_PER_DAY = 5;

export const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

// thứ tự từ cố định (xáo theo hạt giống) để mỗi ngày ra 10 từ khác nhau
const seeded = (arr, seed) => {
  const a = arr.slice();
  let x = seed;
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const SKIP = new Set([...VO.ngay, ...VO.so.flatMap((s) => s.tu), ...VO.tu_nho_mat_chu]);
export const WORD_POOL = seeded(
  Object.keys(VO.tu).filter((w) => VO.tu[w].hinh && VO.tu[w].vi && /^[a-z]{2,}$/.test(w) && !SKIP.has(w)).sort(),
  20261214,
);

const dayOf = (p) => {
  if (!p.daily) p.daily = { wi: 0, pi: 0 };
  const d = p.daily;
  if (d.date !== today()) {
    const words = [];
    for (let k = 0; k < WORDS_PER_DAY; k++) words.push(WORD_POOL[(d.wi + k) % WORD_POOL.length]);
    const phr = [];
    for (let k = 0; k < PHRASES_PER_DAY; k++) phr.push((d.pi + k) % PHRASES.length);
    d.wi = (d.wi + WORDS_PER_DAY) % WORD_POOL.length;
    d.pi = (d.pi + PHRASES_PER_DAY) % PHRASES.length;
    Object.assign(d, { date: today(), words, phrases: phr, done: false, three: false });
  }
  return d;
};
export const todaySet = () => {
  const d = dayOf(profile());
  return { words: d.words.map((w) => ({ word: w, pic: VO.tu[w].hinh, vi: VO.tu[w].vi })), phrases: d.phrases.map((i) => PHRASES[i]), done: d.done };
};
export const markDailyDone = () => {
  dayOf(profile()).done = true;
};
// gọi khi xong một bài: đạt 3 sao (kể cả bài đã từng 3 sao) thì xong nhiệm vụ hôm nay
export const markThree = () => {
  dayOf(profile()).three = true;
};
const doneFor = (p) => !!(p && p.daily && p.daily.date === today() && p.daily.three);
export const missionDone = () => doneFor(profile());
// TV dùng chung: một bạn xong nhiệm vụ hoặc ba mẹ nhập mã thì mở khoá cho hôm nay
export const tvUnlocked = () => state.parentUnlock === today() || ['tin', 'mia'].some((k) => doneFor(state.profiles[k]));
export const parentUnlock = () => {
  state.parentUnlock = today();
};
