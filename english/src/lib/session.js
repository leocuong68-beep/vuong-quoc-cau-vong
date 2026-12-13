// Kết quả lần làm bài vừa xong (để màn Kết quả và Tô vở đọc).
export const session = { last: null };
export const SKILLS = [
  { id: 'nghe', name: 'Nghe', color: '#3AA0FF' },
  { id: 'noi', name: 'Nói', color: '#FF5FA2' },
  { id: 'doc', name: 'Đọc', color: '#5DD39E' },
  { id: 'viet', name: 'Viết', color: '#FF9F43' },
];
export const skillOf = (q) => {
  if (q.kind === 'speak') return 'noi';
  if (q.kind === 'build' || /^ph-spell/.test(q.sig || '')) return 'viet';
  if (!q.target) return 'doc';
  return 'nghe';
};
