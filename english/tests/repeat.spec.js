import { describe, it, expect } from 'vitest';
import { allLessons } from '../src/lib/course.js';

// Sếp báo 13/12: bài hay lặp. Mỗi bài 10 câu: đếm câu trùng hẳn (cùng sig).
describe('ít lặp câu', () => {
  it('mỗi bài gần như không có câu trùng', () => {
    let worst = 0;
    let total = 0;
    const bad = [];
    allLessons().forEach((l) => {
      for (let r = 0; r < 5; r++) {
        const qs = l.make();
        const sigs = qs.map((q) => q.sig).filter(Boolean);
        const dup = sigs.length - new Set(sigs).size;
        total += dup;
        if (dup > worst) worst = dup;
        if (dup > 1) bad.push(l.id + ':' + dup);
      }
    });
    console.log('trùng tổng', total, 'tệ nhất', worst, [...new Set(bad)].slice(0, 15).join(' '));
    expect(worst).toBeLessThanOrEqual(3);
  });
});
