import { describe, it, expect, beforeEach } from 'vitest';
import { state, finishLesson, confirmBook, wallet, redeemGift } from '../src/lib/store.js';

describe('sao và ví', () => {
  beforeEach(() => {
    state.current = 'tin';
    state.profiles.tin = { best: {}, pending: {}, stars: 0, spent: 0, log: [], gifts: [] };
  });
  it('bài có vở: chờ ba mẹ xác nhận mới cộng sao', () => {
    const r = finishLesson('am1', 'Âm s a t p', 9, true);
    expect(r.waiting).toBe(true);
    expect(wallet().stars).toBe(0);
    expect(confirmBook('am1')).toBe(2);
    expect(wallet().stars).toBe(2);
  });
  it('2 sao làm lại đạt 3 sao chỉ cộng 1; đã 3 sao không cộng', () => {
    finishLesson('x', 'X', 9, false);
    expect(wallet().stars).toBe(2);
    expect(finishLesson('x', 'X', 10, false).plus).toBe(1);
    expect(finishLesson('x', 'X', 10, false).plus).toBe(0);
    expect(finishLesson('x', 'X', 8, false).plus).toBe(0);
    expect(wallet().stars).toBe(3);
  });
  it('dưới 8 câu không có sao; đổi quà khi đủ 200 sao', () => {
    expect(finishLesson('y', 'Y', 7, false).got).toBe(0);
    expect(redeemGift()).toBe(false);
    state.profiles.tin.stars = 205;
    expect(redeemGift()).toBe(true);
    expect(wallet().stars).toBe(5);
  });
});
