// Tiến độ, sao và ví quà — lưu trên máy (localStorage), mỗi nhân vật một hồ sơ riêng.
// Luật sếp chốt 13/12/2026:
//  - 8/9/10 câu đúng = 1/2/3 sao.
//  - Chỉ cộng phần vượt kỷ lục của bài: 2 → 3 sao cộng 1; bài đã 3 sao làm lại không cộng.
//  - Bài có trang vở: tô vở xong, ba mẹ nhập mã thì sao mới vào ví.
//  - 1 sao = 1 cent (10 sao = 10 cent, 100 sao = 1 €). Đủ 2 € (200 sao) bé chọn quà hoặc để dành.
import { reactive, watch } from 'vue';
import { MIA_ONLY } from './edition.js';

export const PARENT_CODE = '6868';
export const GIFT_AT = 200;
export const CHARACTERS = {
  tin: { id: 'tin', name: 'Tin', kidName: 'Tin Tin', vo: 'tintin', color: '#3AA0FF', img: { idle: 'img/tin/idle.webp', cheer: 'img/tin/cheer.webp', wow: 'img/tin/wow.webp', think: 'img/tin/think.webp', oops: 'img/tin/oops.webp' } },
  mia: { id: 'mia', name: 'Mia', kidName: 'Mia', vo: 'mia', color: '#FF5FA2', img: { idle: 'img/mia/think.webp', cheer: 'img/mia/cheer.webp', wow: 'img/mia/wow.webp', think: 'img/mia/think.webp', oops: 'img/mia/oops.webp' } },
};
// Tài khoản chung (sếp chốt 13/12/2026 tối): Tin và Mia cùng học một lộ trình, một ví sao.
// Hai bạn thay phiên dẫn bài (mỗi câu một bạn). Hồ sơ riêng cũ vẫn giữ trong máy, không xoá.
CHARACTERS.both = { ...CHARACTERS.tin, id: 'both', name: 'Tin & Mia', kidName: 'Tin Tin và Mia', vo: 'tintin', color: '#A66BFF', pair: true };


const KEY = 'english-steps-v1';
const blank = () => ({ best: {}, pending: {}, stars: 0, spent: 0, log: [], gifts: [] });
const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.profiles) return s;
  } catch (e) {
    // dữ liệu hỏng: làm lại từ đầu
  }
  return { current: null, profiles: { tin: blank(), mia: blank() } };
};

// gộp sao + tiến độ của 2 hồ sơ riêng vào hồ sơ chung (chạy 1 lần)
const merge = (s) => {
  if (s.profiles.both) return;
  const t = s.profiles.tin || blank();
  const m = s.profiles.mia || blank();
  const b = blank();
  [t, m].forEach((p) => {
    Object.entries(p.best || {}).forEach(([k, v]) => (b.best[k] = Math.max(Number(b.best[k]) || 0, Number(v) || 0)));
    Object.entries(p.pending || {}).forEach(([k, v]) => {
      if (!b.pending[k] || (v && v.got > b.pending[k].got)) b.pending[k] = v;
    });
    b.stars += p.stars || 0;
    b.spent += p.spent || 0;
    b.log.push(...(p.log || []));
    b.gifts.push(...(p.gifts || []));
  });
  Object.keys(b.pending).forEach((k) => b.best[k] && delete b.pending[k]);
  b.log.sort((x, y) => (y.at || 0) - (x.at || 0)).splice(20);
  s.profiles.both = b;
};
const loaded = load();
merge(loaded);
// 13/12 22:00 sếp đổi lại: trên TV vẫn 2 tài khoản riêng Tin và Mia (hồ sơ chung 'both' để dành, không dùng)
// Sếp chốt 13/12 22:15: phần học chung tối 13/12 (hồ sơ 'both') cộng cho cả Tin và Mia (chạy 1 lần).
const splitBoth = (st) => {
  const b = st.profiles.both;
  if (!b || st.bothSplit) return;
  const t = st.profiles.tin;
  const m = st.profiles.mia;
  const extra = Math.max(0, b.stars - b.spent - ((t.stars - t.spent) + (m.stars - m.spent)));
  [t, m].forEach((p) => {
    Object.entries(b.best || {}).forEach(([k, v]) => (p.best[k] = Math.max(Number(p.best[k]) || 0, Number(v) || 0)));
    Object.entries(b.pending || {}).forEach(([k, v]) => {
      if (!p.best[k] && (!p.pending[k] || v.got > p.pending[k].got)) p.pending[k] = v;
    });
    if (extra) {
      p.stars += extra;
      p.log.unshift({ lesson: 'Học chung tối 13/12', note: 'Tin và Mia cùng học', plus: extra, at: Date.now() });
    }
  });
  st.bothSplit = true;
};
if (!MIA_ONLY) splitBoth(loaded);
if (MIA_ONLY) loaded.current = 'mia';
else if (loaded.current === 'both') loaded.current = null;
try {
  localStorage.setItem(KEY, JSON.stringify(loaded));
} catch (e) {
  // hết chỗ lưu
}
export const state = reactive(loaded);
// bạn đang dẫn bài trong tài khoản chung: đổi mỗi câu
export const lead = reactive({ who: 'tin' });
export const nextLead = () => (lead.who = lead.who === 'tin' ? 'mia' : 'tin');
watch(state, (s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {
    // hết chỗ lưu
  }
}, { deep: true });

export const profile = () => state.profiles[state.current] || state.profiles.tin;
export const character = () => CHARACTERS[state.current] || CHARACTERS.tin;
export const starsFor = (score) => (score >= 10 ? 3 : score >= 9 ? 2 : score >= 8 ? 1 : 0);
export const wallet = () => {
  const p = profile();
  return { stars: p.stars - p.spent, euro: (p.stars - p.spent) / 100 };
};
export const euro = (stars) => (stars / 100).toFixed(2).replace('.', ',') + ' €';

const credit = (p, lessonId, title, got) => {
  const before = Number(p.best[lessonId]) || 0;
  const plus = Math.max(0, got - before);
  if (got > before) p.best[lessonId] = got;
  p.stars += plus;
  p.log.unshift({ lesson: title, note: before ? before + ' → ' + got + ' sao' : 'lần đầu ' + got + ' sao', plus, at: Date.now() });
  p.log.splice(20);
  return plus;
};

// Kết quả một lần làm bài. needsBook: bài có trang vở → giữ chờ ba mẹ xác nhận.
// Trả về số sao sẽ cộng (ngay, hoặc sau khi xác nhận).
export const finishLesson = (lessonId, title, score, needsBook) => {
  const p = profile();
  const got = starsFor(score);
  const before = Math.max(Number(p.best[lessonId]) || 0, (p.pending[lessonId] && p.pending[lessonId].got) || 0);
  if (!got) return { got, plus: 0, waiting: false };
  if (needsBook && !p.best[lessonId]) {
    // chưa từng hoàn thành bài này: phải tô vở trước
    if (got > before || !p.pending[lessonId]) p.pending[lessonId] = { got: Math.max(got, before), title };
    return { got, plus: Math.max(0, got - (Number(p.best[lessonId]) || 0)), waiting: true };
  }
  return { got, plus: credit(p, lessonId, title, got), waiting: false };
};
export const confirmBook = (lessonId) => {
  const p = profile();
  const w = p.pending[lessonId];
  if (!w) return 0;
  delete p.pending[lessonId];
  return credit(p, lessonId, w.title, w.got);
};
export const isDone = (lessonId) => (Number(profile().best[lessonId]) || 0) > 0;
export const bestOf = (lessonId) => Number(profile().best[lessonId]) || 0;
export const isPending = (lessonId) => !!profile().pending[lessonId];
export const redeemGift = (what) => {
  const p = profile();
  if (p.stars - p.spent < GIFT_AT) return false;
  p.spent += GIFT_AT;
  p.gifts.unshift({ what: what || 'Quà 2 €', at: Date.now() });
  p.log.unshift({ lesson: 'Đổi quà', note: what || 'quà 2 €', plus: -GIFT_AT, at: Date.now() });
  return true;
};

// Chế độ "Tin & Mia thi đua" (sếp yêu cầu 13/12/2026): 2 bé chơi chung, mỗi bé một tay cầm.
// Chỉ ghi số trận thắng, không cộng sao vào ví riêng của từng bé.
export const duo = () => {
  if (!state.duo) state.duo = { tin: 0, mia: 0, draw: 0, played: 0 };
  return state.duo;
};
export const recordDuel = (tin, mia) => {
  const d = duo();
  d.played++;
  if (tin > mia) d.tin++;
  else if (mia > tin) d.mia++;
  else d.draw++;
};
