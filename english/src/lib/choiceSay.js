// Bé chọn đáp án nào thì đọc to đáp án đó (sếp yêu cầu 13/12/2026).
import { picOf, soundOf } from './phonics.js';
import { vi, en } from './speech.js';
import VO from './vo-tieng-anh.json';

let byEmoji = null;
const wordOfEmoji = (e) => {
  if (!byEmoji) {
    byEmoji = {};
    Object.keys(VO.tu).forEach((w) => {
      const p = picOf(w);
      if (p && !byEmoji[p]) byEmoji[p] = w;
    });
  }
  return byEmoji[e] || null;
};
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const VIET = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

// Đáp án nhiễu kiểu "từ giả" (pap, sbar…) không có file thu sẵn thì bỏ qua, không đọc bằng giọng máy.
const only = (parts) => parts.map((p) => (p && p.text ? { ...p, onlyRecorded: true } : p));
export const choiceSay = (q, c) => only(rawSay(q, c));
const rawSay = (q, c) => {
  if (!c) return [];
  if (c.say && c.say.length) return c.say;
  const label = String(c.label || '').trim();
  if (!label) return [];
  if (q.choiceStyle === 'emoji') {
    const w = (c.correct && q.word && /^[a-z ]+$/i.test(q.word) && q.word) || wordOfEmoji(label);
    return w ? [en(w)] : [];
  }
  if (/^[a-z]$/i.test(label)) return [en(label.toUpperCase(), true)];
  if (/^(10|[0-9])$/.test(label)) return [en(NUM[Number(label)])];
  const pair = label.match(/^[a-z]+ \(([a-z]+)\)$/i); // "oo (book)": đọc từ ví dụ
  if (pair) return [en(pair[1])];
  if (q.choiceStyle === 'big' && /^[a-z]{2,4}$/.test(label)) {
    const s = soundOf(label);
    if (s) return [s];
  }
  if (VIET.test(label)) return [vi(label)];
  return [en(label)];
};
