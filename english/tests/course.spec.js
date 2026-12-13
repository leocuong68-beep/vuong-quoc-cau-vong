import { describe, it, expect } from 'vitest';
import { course } from '../src/lib/course.js';
import { skillOf } from '../src/lib/session.js';

describe('lộ trình', () => {
  it('4 chặng, mỗi bài 10 câu hợp lệ', () => {
    const c = course();
    expect(c.length).toBe(4);
    for (const s of c)
      for (const l of s.lessons)
        for (let k = 0; k < 20; k++) {
          const qs = l.make();
          expect(qs.length).toBe(10);
          for (const q of qs) {
            if (q.kind === 'speak' || q.kind === 'build') expect(q.word).toBeTruthy();
            else {
              expect(q.choices.filter((x) => x.correct).length).toBe(1);
              expect(new Set(q.choices.map((x) => x.label)).size).toBe(q.choices.length);
            }
          }
        }
  });
  it('bài học thường có đủ nghe, nói, đọc, viết (trừ bài không có hình/chữ ngắn)', () => {
    const miss = [];
    for (const s of course())
      for (const l of s.lessons) {
        const seen = new Set();
        for (let k = 0; k < 10; k++) l.make().forEach((q) => seen.add(skillOf(q)));
        if (seen.size < 4) miss.push(l.id + ':' + [...seen].join(','));
      }
    console.log('thiếu kỹ năng:', miss.join(' | '));
    expect(miss.length).toBeLessThan(6);
  });
  it('bài có vở chặng 2, 3 trỏ đúng trang', () => {
    const c = course();
    expect(c[1].lessons[0].vo).toEqual({ bo: 1, pages: [19, 1, 20, 16] });
    expect(c[2].lessons[0].vo).toEqual({ bo: 3, pages: [1] });
  });
});
