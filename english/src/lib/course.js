// Lộ trình 4 chặng (dữ liệu và bài tập ở phonics.js, theo 2 bộ vở in + vở ghép âm mới).
import { stages } from './phonics.js';
import { MIA_ONLY } from './edition.js';

const STAGE_LOOK = [
  { color: '#5DD39E', img: 'img/thing/book.webp', sub: 'a → z, chữ hoa và thường' },
  { color: '#FF5FA2', img: 'img/thing/bee.webp', sub: 's a t p, i n m d … và âm ghép' },
  { color: '#3AA0FF', img: 'img/thing/sprout.webp', sub: 'c-a-t → cat, sh-i-p → ship' },
  { color: '#FF9F43', img: 'img/thing/apple.webp', sub: 'từ có hình, số, ngày, câu' },
];
const SHORT = ['Bảng chữ cái', 'Phiên âm', 'Ghép âm', 'Từ vựng và đọc'];

let cache = null;
export const course = () => {
  if (cache) return cache;
  cache = stages(MIA_ONLY ? 'mia' : 'tin').map((s, i) => ({
    n: i + 1,
    name: SHORT[i],
    title: s.title.vi,
    ...STAGE_LOOK[i],
    lessons: s.lessons.map((l, k) => ({
      id: l.id,
      stage: i + 1,
      index: k + 1,
      title: l.title.vi,
      test: !!l.test,
      make: l.make,
      teach: l.teach || null,
      vo: l.vo || null,
    })),
  }));
  return cache;
};
export const allLessons = () => course().flatMap((s) => s.lessons);
export const lessonById = (id) => allLessons().find((l) => l.id === id);
// Trang vở của bài cho nhân vật đang học: vo/<tintin|mia>/ph-<bài>.pdf, ảnh xem trước .jpg
export const bookOf = (lesson, voDir) =>
  lesson && lesson.vo ? { pdf: 'vo/' + voDir + '/ph-' + lesson.id + '.pdf', img: 'vo/' + voDir + '/ph-' + lesson.id + '.jpg', label: bookLabel(lesson) } : null;
const bookLabel = (l) => {
  const v = l.vo;
  if (v.bo === 1) return 'Vở Bộ 1, trang ' + v.pages.join(', ');
  if (v.bo === 2) return 'Vở Bộ 2, trang ' + v.pages.join(', ');
  return 'Vở ghép âm, bài ' + v.pages.join(', ');
};
// Sếp chốt 13/12: các chặng mở sẵn; trong mỗi chặng, bài mở khi bài trước của chặng đó đã xong
// (hoặc đang chờ ba mẹ xác nhận vở). Bài đầu mỗi chặng luôn mở.
export const unlocked = (lesson, doneOrPending) => {
  const st = course()[lesson.stage - 1];
  const k = st.lessons.indexOf(lesson);
  return k <= 0 || doneOrPending(st.lessons[k - 1].id);
};
