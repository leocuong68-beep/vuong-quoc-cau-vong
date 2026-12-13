// Gom mọi câu app sẽ đọc (để thu giọng): COLLECT=1 npx vitest run tests/collect-lines.spec.js
import { it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { course } from '../src/lib/course.js';
import { choiceSay } from '../src/lib/choiceSay.js';

const UI_VI = [
  'Chọn bạn đồng hành nhé!', 'Chào Tin Tin! Hôm nay mình học tiếp nhé.', 'Chào Mia! Hôm nay mình học tiếp nhé.',
  'Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Chưa đúng rồi, nghe lại nhé.',
  'Cố lên nhé!', 'Khá lắm! 1 sao', 'Giỏi lắm! 2 sao', 'Xuất sắc! 3 sao',
  'Giỏi quá! Giờ lấy vở ra tô nhé. Tô xong mới hoàn thành bài!', 'Hoàn thành bài rồi! Sao đã vào ví.',
  'Tin Tin và Mia thi đua! Chọn chặng nhé.', 'Tin Tin được 1 điểm!', 'Mia được 1 điểm!', 'Chưa ai đúng. Đáp án là',
  'Tin Tin thắng rồi!', 'Mia thắng rồi!', 'Hòa rồi! Cả hai đều giỏi!',
  'Đủ 2 euro rồi! Chọn quà hay để dành tiếp?', 'Học thêm bài nữa để đủ 2 euro chọn quà nhé!', 'Chúc mừng! Ba mẹ sẽ tặng quà cho con.',
];

import VO from '../src/lib/vo-tieng-anh.json';
const REAL = new Set(Object.keys(VO.tu).map((w) => w.toLowerCase()));

it('collect', () => {
  if (!process.env.COLLECT) return;
  const lines = new Map();
  const add = (p) => p && p.text && lines.set(p.lang + '|' + p.text, { lang: p.lang, text: p.text });
  for (const kid of ['Tin Tin', 'Mia']) {
    globalThis.window = { __kidName: kid };
    for (const s of course()) {
      for (const l of s.lessons) {
        if (l.teach) l.teach().forEach((sl) => { (sl.say || []).forEach(add); sl.words.forEach((w) => { add({ lang: 'en', text: w.word }); if (w.vi) add({ lang: 'vi', text: w.vi }); }); });
        for (let k = 0; k < 60; k++)
          l.make().forEach((q) => {
            add({ lang: 'vi', text: q.ask.vi });
            (q.target || []).forEach(add);
            (q.explainSay || []).forEach(add);
            if (q.kind) add({ lang: 'en', text: q.word });
            // đáp án nhiễu là "từ giả" (pap, sbar…) thì không thu: app bỏ qua khi bé chọn
            q.choices.forEach((c) => choiceSay(q, c).forEach((p) => (c.correct || !p.text || !/^[a-z]+$/.test(p.text) || REAL.has(p.text.toLowerCase())) && add(p)));
          });
      }
    }
  }
  UI_VI.forEach((t) => add({ lang: 'vi', text: t }));
  fs.writeFileSync('/tmp/es-lines.json', JSON.stringify([...lines.values()], null, 0));
});
