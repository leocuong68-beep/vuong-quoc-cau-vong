import { it, expect } from 'vitest';
import { segment, migrateOldPhonics, sheetFor, englishUnits } from '../../src/components/academy/curriculum/phonics.js';

it('tách từ thành âm để ghép', () => {
  expect(segment('ship')).toEqual(['sh', 'i', 'p']);
  expect(segment('night')).toEqual(['n', 'igh', 't']);
  expect(segment('book')).toEqual(['b', 'oo-ngan', 'k']);
  expect(segment('moon')).toEqual(['m', 'oo-dai', 'n']);
});

it('bài cũ đã qua được chuyển sang bài mới cùng âm, chỉ một lần', () => {
  const st = { best: { 'en-ph-1': 3, 'en-ph-2': 2, 'en-ph-abc1': 3 }, save() {} };
  expect(migrateOldPhonics(st, 'en-ph')).toBe(true);
  expect(st.best['en-ph-am1']).toBeGreaterThan(0); // s a t p
  expect(st.best['en-ph-am2']).toBeGreaterThan(0); // i n m d
  expect(st.best['en-ph-am3'] || 0).toBe(0); // g o c k chưa học
  expect(st.best['en-ph-gh1']).toBeGreaterThan(0); // sat tap map…
  expect(st.best['en-ph-abc1']).toBe(3);
  expect(migrateOldPhonics(st, 'en-ph')).toBe(false);
  const fresh = { best: {}, save() {} };
  expect(migrateOldPhonics(fresh, 'en-ph')).toBe(false);
  expect(Object.values(fresh.best).every((v) => !(v > 0))).toBe(true);
});

it('mỗi bé có trang vở riêng, bản công khai có phiếu chung', () => {
  const tin = englishUnits('tin', 'en-ph').flatMap((u) => u.lessons);
  const mia = englishUnits('mia', 'men-ph').flatMap((u) => u.lessons);
  const ag1 = tin.find((l) => l.id === 'en-ph-ag1');
  expect(sheetFor(ag1, 'tintin')).toBe('worksheets/vo/tintin/ph-ag1.pdf');
  expect(sheetFor(ag1, 'hoc')).toBe('worksheets/ph-ag1.pdf');
  expect(sheetFor(mia.find((l) => l.id === 'men-ph-ag1'), 'mia')).toBe('worksheets/vo/mia/ph-ag1.pdf');
  expect(tin.length).toBeGreaterThan(35);
});
