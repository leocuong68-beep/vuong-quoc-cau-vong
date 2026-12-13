import { Academy, MiaAcademy } from '../academyState.js';
import { GREEK } from './greek.js';
import { ENGLISH } from './english.js';
import { MATH } from './math.js';
import { PHYSICS } from './physics.js';
import { MIA_GREEK } from './mia/greek.js';
import { MIA_ENGLISH } from './mia/english.js';
import { MIA_MATH } from './mia/math.js';
import { MIA_SCIENCE } from './mia/science.js';
import { migrateOldPhonics } from './phonics.js';

// Each subject also gets a flat `lessons` list: a lesson opens when the one before it is passed.
const prepare = (list, icon) =>
  list.map((s) => ({
    ...s,
    icon: icon(s),
    lessons: s.units.flatMap((u, unitIndex) => u.lessons.map((l) => ({ ...l, unitIndex }))),
  }));

// Tin Tin (Β΄ Δημοτικού): the four subjects in the order they show on his home screen (English first, 23/11/2026).
export const SUBJECTS = prepare(
  [ENGLISH, GREEK, MATH, PHYSICS],
  (s) => 'img/academy/block_' + s.id + '.webp'
);
// Mia (pre-school): the same four subjects, easier.
export const MIA_SUBJECTS = prepare(
  [MIA_ENGLISH, MIA_GREEK, MIA_MATH, MIA_SCIENCE],
  (s) => 'img/academy/mia_block_' + s.icon + '.webp'
);

export const subjectById = (id) => SUBJECTS.find((s) => s.id === id);

Academy.subjectIds = SUBJECTS.map((s) => s.id);
MiaAcademy.subjectIds = MIA_SUBJECTS.map((s) => s.id);
// 13/12/2026: tiếng Anh đổi sang khung theo 2 bộ vở; bài cũ đã qua được chuyển sang bài mới cùng âm.
migrateOldPhonics(Academy, 'en-ph');
migrateOldPhonics(MiaAcademy, 'men-ph');
