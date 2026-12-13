// Trò chơi (13/12/2026, sếp duyệt): ý tưởng từ các repo MIT, viết lại trên dữ liệu vở của app.
// - Mưa chữ: nothans/alphabet-game (MIT, © 2025 Hans Scharler)
// - Cho quái vật ăn: curiouslearning/FeedTheMonsterJS (MIT, © 2022 Curious Learning) — chỉ lấy ý tưởng
// - Chữ còn thiếu: bence-toth/daniel-spelling-game (MIT, © 2021 Bence A. Tóth)
// - Lật thẻ, Ghép chữ: từ app Rainbow (vuong-quoc-cau-vong, MIT)
import VO from './vo-tieng-anh.json';
import { sample, shuffle, pick } from './helpers.js';

const WORD = VO.tu;
export const AZ = 'abcdefghijklmnopqrstuvwxyz'.split('');
const SKIP = ['eight', 'five', 'four', 'nine', 'one', 'seven', 'six', 'ten', 'three', 'two', 'zero', 'right', 'yes', 'hear', 'sat', 'sit', 'quiet', 'point', 'green', 'red', 'night', 'noise', 'hurt', 'year', 'air', 'quack'];
// từ có tranh, 3–5 chữ thường, đã thu giọng Anh
export const WORDS = Object.keys(WORD).filter((w) => WORD[w].hinh && /^[a-z]{3,5}$/.test(w) && !SKIP.includes(w));
export const picOf = (w) => (WORD[w] && WORD[w].hinh) || '';
export const viOf = (w) => (WORD[w] && WORD[w].vi) || '';
export const shortWords = (max = 4) => WORDS.filter((w) => w.length <= max && new Set(w).size === w.length);
export const pickWords = (n, max = 4) => sample(shortWords(max), n);
export const otherLetters = (not, n) => sample(AZ.filter((l) => !not.includes(l)), n);
export { shuffle, pick, sample };

export const GAMES = [
  { id: 'rain', name: 'Mưa chữ', sub: 'Nghe tên chữ, bắn đúng chữ rơi', img: 'img/thing/star.webp', color: '#3aa0ff', icon: '🌧️' },
  { id: 'monster', name: 'Cho quái vật ăn', sub: 'Nghe từ, đút từng chữ cho quái vật', img: '', color: '#5dd39e', icon: '👾' },
  { id: 'missing', name: 'Chữ còn thiếu', sub: 'Nhìn tranh, chọn chữ còn thiếu', img: '', color: '#ff9f43', icon: '🧩' },
  { id: 'memory', name: 'Lật thẻ tìm cặp', sub: 'Tìm cặp thẻ chữ và thẻ tranh', img: '', color: '#a66bff', icon: '🃏' },
  { id: 'build', name: 'Ghép chữ', sub: 'Nhìn tranh, xếp chữ thành từ', img: '', color: '#ff5fa2', icon: '🔤' },
];
export const INTRO = {
  rain: 'Nghe tên chữ cái rồi bắn đúng chữ đang rơi nhé.',
  monster: 'Nghe từ, rồi cho quái vật ăn từng chữ theo đúng thứ tự.',
  missing: 'Nhìn tranh, chọn chữ còn thiếu trong từ.',
  memory: 'Lật hai thẻ, tìm thẻ chữ và thẻ tranh giống nhau.',
  build: 'Nhìn tranh, chọn các chữ theo đúng thứ tự để ghép thành từ.',
};
