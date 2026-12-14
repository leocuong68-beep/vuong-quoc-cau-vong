import { en, vi, phon } from './speech.js';
import { build, choicesFrom, pick, shuffle } from './helpers.js';
import VO from './vo-tieng-anh.json';

// Tiếng Anh cho Tin Tin, Mia và bản công khai (13/12/2026): bám đúng 2 bộ vở tập tô in sẵn.
// Lộ trình sếp chốt: bảng chữ cái → phiên âm → ghép âm → từ vựng và đọc.
// Nội dung (chữ, âm, từ, câu, trang vở) nằm ở vo-tieng-anh.json, dùng chung với app Vườn Từ Nhí.
// Tin Tin và bản công khai: 4 đáp án, đủ 5 từ mỗi chữ. Mia: 3 đáp án, 3 từ đầu mỗi chữ.
// Mỗi bài 10 câu, đúng 8/10 mới qua; bài có trang vở thì ba mẹ duyệt trang in (mã 6868).

// ---------- dữ liệu ----------

const WORD = VO.tu;
const picOf = (w) => (WORD[w] && WORD[w].hinh) || '';
const viOf = (w) => (WORD[w] && WORD[w].vi) || '';
const LETTERS = VO.chu_cai; // a → z, trang vở Bộ 1
const PAIRS = VO.am_ghep; // 23 âm ghép, trang vở Bộ 2
const AZ = LETTERS.map((c) => c.chu);
const letterOf = (l) => LETTERS.find((c) => c.chu === l);
const ABC_GROUPS = [AZ.slice(0, 7), AZ.slice(7, 14), AZ.slice(14, 21), AZ.slice(21)];
// Phiên âm theo thứ tự Letters and Sounds (sếp chốt 13/12/2026): ghép được từ ngay sau nhóm đầu.
const SOUND_GROUPS = [['s', 'a', 't', 'p'], ['i', 'n', 'm', 'd'], ['g', 'o', 'c', 'k'], ['e', 'u', 'r', 'h', 'b'], ['f', 'l', 'j', 'v', 'w'], ['x', 'y', 'z', 'q']];
const groupTitle = (g) => g[0].toUpperCase() + ' – ' + g[g.length - 1].toUpperCase();

// Âm của chữ / cặp chữ (giọng Anh–Anh) — hiện trên bảng.
const IPA = {
  a: 'æ', b: 'b', c: 'k', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', i: 'ɪ', j: 'dʒ', k: 'k', l: 'l', m: 'm',
  n: 'n', o: 'ɒ', p: 'p', q: 'kw', r: 'r', s: 's', t: 't', u: 'ʌ', v: 'v', w: 'w', x: 'ks', y: 'j', z: 'z',
  ck: 'k', ff: 'f', ll: 'l', ss: 's', zz: 'z', qu: 'kw', ch: 'tʃ', sh: 'ʃ', th: 'θ / ð', ng: 'ŋ', ai: 'eɪ',
  ee: 'iː', igh: 'aɪ', oa: 'əʊ', 'oo-dai': 'uː', 'oo-ngan': 'ʊ', ar: 'ɑː', or: 'ɔː', ur: 'ɜː', ow: 'aʊ',
  oi: 'ɔɪ', ear: 'ɪə', air: 'eə', ure: 'ʊə', er: 'ə',
};

// File âm thu sẵn (giọng Anh, buzzphonics): oo = oo dài (moon), ooo = oo ngắn (book).
const SOUND_FILE = {
  a: 'a', b: 'b', c: 'c', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', i: 'i', j: 'j', k: 'c', l: 'l', m: 'm',
  n: 'n', o: 'o', p: 'p', q: 'qu', r: 'r', s: 's', t: 't', u: 'u', v: 'v', w: 'w', x: 'x', y: 'y', z: 'z',
  ck: 'c', ff: 'f', ll: 'l', ss: 's', zz: 'z', qu: 'qu', ch: 'ch', sh: 'sh', th: 'th', ng: 'ng', ai: 'ai',
  ee: 'ee', igh: 'igh', oa: 'oa', oo: 'oo', 'oo-dai': 'oo', 'oo-ngan': 'ooo', ar: 'ar', or: 'or', ur: 'ur',
  ow: 'ow', oi: 'oi', ear: 'ear', air: 'air', ure: 'ure', er: 'er',
};
const soundOf = (g) => (SOUND_FILE[g] ? phon(SOUND_FILE[g]) : null);
const pairLabel = (id) => (id === 'oo-dai' ? 'oo (moon)' : id === 'oo-ngan' ? 'oo (book)' : id);

// Tách từ thành âm để ghép: s-a-t, sh-i-p, b-oa-t (cặp chữ dài trước).
const GRAPHEMES = ['igh', 'ear', 'air', 'ck', 'll', 'ss', 'ff', 'ch', 'sh', 'th', 'ng', 'qu', 'ai', 'ee', 'oa', 'oo', 'ar', 'or', 'ur', 'ow', 'oi', 'er'];
const SHORT_OO = ['book', 'cook', 'foot', 'wood', 'hook', 'look'];
export const segment = (word) => {
  const out = [];
  let i = 0;
  while (i < word.length) {
    const g = GRAPHEMES.find((x) => word.startsWith(x, i)) || word[i];
    out.push(g === 'oo' ? (SHORT_OO.includes(word) ? 'oo-ngan' : 'oo-dai') : g);
    i += g.length;
  }
  return out;
};
const shown = (g) => (g.startsWith('oo-') ? 'oo' : g);
const blendText = (w) => segment(w).map(shown).join(' · ');

// ---------- lời hỏi (vi + en, có sẵn file giọng cho các câu cũ) ----------

const ASK = {
  hearLetter: { vi: 'Nghe tên chữ cái rồi chọn chữ đúng.', el: 'Άκου και διάλεξε το γράμμα.' },
  hearLetterMia: { vi: 'Nghe tên chữ cái tiếng Anh rồi chạm vào chữ đúng.', el: 'Άκου το γράμμα.' },
  upToLow: { vi: 'Chữ in hoa này, viết thường là chữ nào?', el: 'Ποιο είναι το μικρό γράμμα;' },
  upToLowMia: { vi: 'Chữ to này giống chữ nhỏ nào?', el: 'Βρες το μικρό γράμμα.' },
  lowToUp: { vi: 'Chữ thường này, viết in hoa là chữ nào?', el: 'Ποιο είναι το κεφαλαίο γράμμα;' },
  hearSound: { vi: 'Nghe và chọn vần đúng.', el: 'Άκου και διάλεξε τη συλλαβή.' },
  start: { vi: 'Từ này bắt đầu bằng chữ nào?', el: 'Με ποιο γράμμα αρχίζει;' },
  hearWord: { vi: 'Nghe và chọn từ đúng.', el: 'Άκου και διάλεξε τη λέξη.' },
  readPic: { vi: 'Tự đọc từ này, rồi chọn hình đúng.', el: 'Διάβασε και διάλεξε την εικόνα.' },
  spell: { vi: 'Nghe và chọn cách viết đúng.', el: 'Ποια γράφεται σωστά;' },
  blend: { vi: 'Ghép các âm lại, đó là từ nào? Chọn hình đúng.', el: 'Ένωσε τους ήχους.' },
  picWord: { vi: 'Nhìn hình, chọn từ đúng.', el: 'Δες την εικόνα, διάλεξε τη λέξη.' },
  digitWord: { vi: 'Số này viết bằng chữ tiếng Anh là gì?', el: 'Πώς γράφεται ο αριθμός;' },
  hearDigit: { vi: 'Nghe số tiếng Anh rồi chọn số đúng.', el: 'Άκου τον αριθμό.' },
  dayVi: { vi: 'Ngày này tiếng Việt là ngày nào?', el: 'Ποια μέρα είναι;' },
  nextDay: { vi: 'Ngày tiếp theo là ngày nào?', el: 'Ποια μέρα ακολουθεί;' },
  readSentence: { vi: 'Tự đọc câu này, rồi chọn hình đúng.', el: 'Διάβασε την πρόταση.' },
  speak: { vi: 'Nghe mẫu rồi nói theo nhé.', el: 'Άκου και πες το.' },
  build: { vi: 'Nghe từ, rồi chọn chữ ghép thành từ.', el: 'Άκου και γράψε τη λέξη.' },
};
// Mia chỉ có giọng bé cho vài câu hỏi: câu khác thì giọng giáo viên đọc.
const MIA_TAP = { vi: 'Nghe và chạm vào chữ đúng nhé.', el: 'Άκου και άγγιξε το γράμμα.' };

// ---------- dạng câu hỏi ----------

const opts = (correct, pool, n) => choicesFrom(correct, pool, n).map((c) => ({ label: c.value, correct: c.correct }));
const withPic = (list) => list.filter((w) => picOf(w));
// ảnh nhiễu: hình của từ khác, không trùng hình đúng
const picChoices = (w, pool, n) => {
  let pics = withPic(pool).filter((x) => x !== w).map(picOf).filter((p) => p !== picOf(w));
  if (pics.length < n - 1) pics = pics.concat(Object.values(WORD).map((x) => x.hinh).filter((p) => p && p !== picOf(w)));
  return opts(picOf(w), pics, n);
};

const hearLetter = (set, pool, n, mia) => () => {
  const l = pick(set);
  return {
    sig: 'abc-hear-' + l,
    ask: mia ? ASK.hearLetterMia : ASK.hearLetter,
    target: [en(l.toUpperCase(), true)],
    show: { kind: 'listen' },
    choiceStyle: 'big',
    choices: opts(mia ? l.toUpperCase() : l, pool.map((x) => (mia ? x.toUpperCase() : x)), n),
  };
};
const upToLow = (set, pool, n, mia) => () => {
  const l = pick(set);
  return {
    sig: 'abc-case-' + l,
    ask: mia ? ASK.upToLowMia : ASK.upToLow,
    target: [en(l.toUpperCase())],
    show: { kind: 'big', value: l.toUpperCase() },
    choiceStyle: 'big',
    choices: opts(l, pool, n),
  };
};
const lowToUp = (set, pool, n) => () => {
  const l = pick(set);
  return {
    sig: 'abc-up-' + l,
    ask: ASK.lowToUp,
    target: [en(l.toUpperCase())],
    show: { kind: 'big', value: l },
    choiceStyle: 'big',
    choices: opts(l.toUpperCase(), pool.map((x) => x.toUpperCase()), n),
  };
};

// Nghe âm thu sẵn (/s/, /sh/…) → chọn chữ hoặc cặp chữ. Không để hai đáp án cùng một âm (c/k, ck).
const hearSound = (set, pool, n, mia) => () => {
  const g = pick(set.filter((x) => SOUND_FILE[x]));
  const same = (x) => SOUND_FILE[x] === SOUND_FILE[g];
  const others = pool.filter((x) => SOUND_FILE[x] && !same(x));
  return {
    sig: 'ph-snd-' + g,
    ask: mia ? MIA_TAP : ASK.hearSound,
    target: [soundOf(g), soundOf(g)],
    show: { kind: 'listen' },
    choiceStyle: 'big',
    choices: choicesFrom(g, others, n).map((c) => ({ label: pairLabel(c.value), correct: c.correct, say: [soundOf(c.value)] })),
  };
};

// Nghe từ có hình → chọn chữ đầu (âm đơn).
const startLetter = (set, pool, n, mia) => () => {
  const l = pick(set.filter((x) => x !== 'x')); // fox không bắt đầu bằng x
  const c = letterOf(l);
  const w = pick(withPic([c.tu_khoa, ...c.tu]).filter((x) => x[0] === l && (l !== 'c' || x !== 'car')));
  return {
    sig: 'ph-start-' + w,
    ask: mia ? MIA_TAP : ASK.start,
    target: [en(w, true)],
    show: { kind: 'emoji', value: picOf(w), sub: w },
    choiceStyle: 'big',
    choices: opts(l, pool.filter((x) => x !== (l === 'c' ? 'k' : l === 'k' ? 'c' : '')), n),
    explainSay: [en(w)],
  };
};

// Nhìn hình (nghe từ) → chọn cặp chữ có trong từ (âm ghép).
const pairInWord = (set, pool, n, mia) => () => {
  const p = pick(set);
  const w = pick(withPic(p.tu));
  const wrong = pool.filter((x) => !w.includes(shown(x)) && shown(x) !== shown(p.id)).map(pairLabel);
  return {
    sig: 'ph-pair-' + w,
    ask: mia ? MIA_TAP : ASK.hearSound,
    target: [en(w, true)],
    show: { kind: 'emoji', value: picOf(w), sub: w },
    choiceStyle: 'big',
    choices: opts(pairLabel(p.id), wrong, n),
    explainSay: [en(w)],
  };
};

// Ghép âm: thấy c · a · t, nghe từng âm → chọn hình.
const blendQ = (list, pool, n) => () => {
  const w = pick(withPic(list));
  return {
    sig: 'ph-blend-' + w,
    ask: ASK.blend,
    target: segment(w).map(soundOf).filter(Boolean),
    show: { kind: 'text', value: blendText(w) },
    choiceStyle: 'emoji',
    choices: picChoices(w, pool, n),
    explainSay: [en(w)],
  };
};

// Nghe một từ → chọn từ viết đúng.
const hearWord = (list, pool, n, mia) => () => {
  const w = pick(list);
  const close = pool.filter((x) => x !== w && (x[0] === w[0] || x.slice(-1) === w.slice(-1)));
  return {
    sig: 'ph-hear-' + w,
    ask: mia ? MIA_TAP : ASK.hearWord,
    target: [en(w, true)],
    show: { kind: 'listen' },
    choiceStyle: 'text',
    choices: opts(w, shuffle(close).concat(shuffle(pool.filter((x) => x !== w))).slice(0, 12), n),
  };
};

// Tự đọc từ → chọn hình (không nghe trước).
const readPic = (list, pool, n) => () => {
  const w = pick(withPic(list));
  return {
    sig: 'ph-read-' + w,
    ask: ASK.readPic,
    target: null,
    show: { kind: 'text', value: w },
    choiceStyle: 'emoji',
    choices: picChoices(w, pool, n),
    explainSay: [en(w)],
  };
};

// Nhìn hình → chọn từ (nghe từ khi trả lời xong).
const picWord = (list, pool, n, mia) => () => {
  const w = pick(withPic(list));
  return {
    sig: 'ph-pic-' + w,
    ask: mia ? MIA_TAP : ASK.picWord,
    target: mia ? [en(w, true)] : null,
    show: { kind: 'emoji', value: picOf(w) },
    choiceStyle: 'text',
    choices: opts(w, pool.filter((x) => picOf(x) !== picOf(w)), n),
    explainSay: [en(w)],
  };
};

// Nghe từ → chọn cách viết đúng giữa các từ sai một chữ.
const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const misspell = (w) => {
  const out = new Set();
  [...w].forEach((ch, i) => {
    const swaps = VOWELS.includes(ch) ? VOWELS : ['b', 'd', 'p', 'm', 'n', 't', 'g', 'k', 's'];
    swaps.forEach((x) => x !== ch && out.add(w.slice(0, i) + x + w.slice(i + 1)));
  });
  out.delete(w);
  Object.keys(WORD).forEach((x) => out.delete(x));
  return [...out];
};
const spellQ = (list, n) => () => {
  const w = pick(list.filter((x) => x.length >= 3 && /^[a-z]+$/.test(x)));
  return {
    sig: 'ph-spell-' + w,
    ask: ASK.spell,
    target: [en(w, true)],
    show: { kind: 'listen' },
    choiceStyle: 'text',
    choices: opts(w, misspell(w), n),
  };
};

// Nói: app đọc mẫu, bé nói theo (máy nhận giọng hoặc ba mẹ chấm).
const speakQ = (list) => () => {
  const w = pick(list);
  const [text, emoji] = Array.isArray(w) ? w : [w, picOf(w)];
  return {
    sig: 'ph-speak-' + text,
    kind: 'speak',
    word: text,
    ask: ASK.speak,
    target: [en(text, true)],
    show: emoji ? { kind: 'emoji', value: emoji, sub: text } : { kind: 'text', value: text },
    choiceStyle: 'text',
    choices: [],
    explainSay: [en(text)],
  };
};

// Viết: nghe từ → chọn từng chữ ghép thành từ (thêm 2 chữ nhiễu).
const buildQ = (list) => () => {
  const w = pick(list.filter((x) => /^[a-z]{2,7}$/.test(x)));
  const extra = shuffle('abcdefghilmnoprstu'.split('').filter((c) => !w.includes(c))).slice(0, 2);
  return {
    sig: 'ph-build-' + w,
    kind: 'build',
    word: w,
    tiles: shuffle([...w.split(''), ...extra]),
    ask: ASK.build,
    target: [en(w, true)],
    show: picOf(w) ? { kind: 'emoji', value: picOf(w) } : { kind: 'listen' },
    choiceStyle: 'text',
    choices: [],
    explainSay: [en(w)],
  };
};

// Số: nhìn chữ số → chọn từ; nghe từ → chọn chữ số.
const NUM_WORDS = VO.so.flatMap((s) => s.tu);
const digitWord = (set, n) => () => {
  const k = pick(set);
  return {
    sig: 'num-w-' + k,
    ask: ASK.digitWord,
    target: null,
    show: { kind: 'big', value: String(k) },
    choiceStyle: 'text',
    choices: opts(NUM_WORDS[k - 1], NUM_WORDS, n),
    explainSay: [en(NUM_WORDS[k - 1])],
  };
};
const hearDigit = (set, n, mia) => () => {
  const k = pick(set);
  return {
    sig: 'num-h-' + k,
    ask: mia ? MIA_TAP : ASK.hearDigit,
    target: [en(NUM_WORDS[k - 1], true)],
    show: { kind: 'listen' },
    choiceStyle: 'big',
    choices: opts(String(k), NUM_WORDS.map((_, i) => String(i + 1)), n),
  };
};

// Ngày trong tuần.
const DAYS = VO.ngay;
const dayVi = (n) => () => {
  const d = pick(DAYS);
  return {
    sig: 'day-vi-' + d,
    ask: ASK.dayVi,
    target: [en(d, true)],
    show: { kind: 'text', value: d },
    choiceStyle: 'text',
    choices: opts(viOf(d), DAYS.map(viOf), n),
  };
};
const nextDay = (n) => () => {
  const i = Math.floor(Math.random() * 7);
  const d = DAYS[(i + 1) % 7];
  return {
    sig: 'day-next-' + i,
    ask: ASK.nextDay,
    target: [en(DAYS[i], true)],
    show: { kind: 'text', value: DAYS[i] + ' → ?' },
    choiceStyle: 'text',
    choices: opts(d, DAYS.filter((x) => x !== DAYS[i]), n),
    explainSay: [en(DAYS[i]), en(d)],
  };
};

// Câu: tự đọc câu → chọn hình.
const SENT_PIC = {
  'I can see a cat.': '🐱', 'The dog is big.': '🐕', 'My name is NAME.': '🙋', 'I like red.': '🟥',
  'We go to school.': '🏫', 'Can a fish swim?': '🐟', 'I have a hat and a bag.': '🎩', 'Mum and Dad can sing.': '🎤',
  'Is it hot today?': '🥵', 'The sun is up.': '🌅',
};
// "My name is …": tên bé đang học (bản công khai không có tên nên bỏ câu này).
const kidName = () => {
  try {
    return window.__kidName || 'Tin Tin';
  } catch (e) {
    return 'Tin Tin';
  }
};
const sentencesOf = (k) =>
  VO.cau[k]
    .map((s) => s.replace('<tên bé>', 'NAME'))
    .map((s) => [s, SENT_PIC[s]])
    .filter(([s]) => !s.includes('NAME') || kidName())
    .map(([s, p]) => [s.replace('NAME', kidName() || ''), p]);
const PAIR_SENTENCES = PAIRS.map((p) => [p.cau, picOf(p.tu_khoa)]);
const sentenceQ = (list, n) => () => {
  const [text, emoji] = pick(list);
  const others = PAIR_SENTENCES.map((s) => s[1]).filter((p) => p !== emoji);
  return {
    sig: 'ph-sent-' + text,
    ask: ASK.readSentence,
    target: null,
    show: { kind: 'text', value: text },
    choiceStyle: 'emoji',
    choices: opts(emoji, others, n),
    explainSay: [en(text)],
  };
};

// Từ nhớ mặt chữ: nghe → chọn từ.
const TRICKY = VO.tu_nho_mat_chu;
const TRICKY_PAGES = [TRICKY.slice(0, 12), TRICKY.slice(12, 23), TRICKY.slice(23, 34), TRICKY.slice(34)];
const trickyQ = (list, pool, n, mia) => () => {
  const w = pick(list);
  return {
    sig: 'ph-tricky-' + w,
    ask: mia ? MIA_TAP : ASK.hearWord,
    target: [en(w, true)],
    show: { kind: 'listen' },
    choiceStyle: 'text',
    choices: opts(w, pool, n),
  };
};

// ---------- bài giảng (ba/mẹ dạy trên bảng) ----------

const slide = (o) => {
  const parts = [];
  if (o.letterName) parts.push(en(o.letterName, true));
  if (o.sound && soundOf(o.sound)) parts.push(soundOf(o.sound), soundOf(o.sound));
  if (o.blend) o.blend.forEach((g) => soundOf(g) && parts.push(soundOf(g)));
  (o.words || []).forEach((w) => {
    parts.push(en(w, true));
    if (viOf(w)) parts.push(vi(viOf(w)));
  });
  if (o.sentence) parts.push(en(o.sentence, true));
  (o.extra || []).forEach((p) => parts.push(p));
  return {
    big: o.big,
    ipa: o.ipa ? '/' + o.ipa + '/' : '',
    words: (o.words || []).map((w) => ({ word: w, pic: picOf(w), vi: viOf(w) })),
    sentence: o.sentence || '',
    pic: o.pic || '',
    note: o.note || null,
    say: parts,
  };
};

// ---------- các chặng ----------
// Mỗi bài: id (cố định, dùng cho tiến độ), tên, sinh câu hỏi, bài giảng, trang vở (nếu có).

const wordsOfLetter = (l, mia) => {
  const c = letterOf(l);
  const list = [...new Set([c.tu_khoa, ...c.tu])];
  return mia ? list.slice(0, 3) : list;
};
// mục 10 (sếp 13/12): thêm từ mẫu mỗi chữ cái, ngoài vở (field "them")
const extraOfLetter = (l, mia) => {
  const list = (letterOf(l).them || []).filter((w) => WORD[w]);
  return mia ? list.slice(0, 3) : list;
};
const wordsOfPair = (p, mia) => (mia ? p.tu.slice(0, 3) : p.tu);

// Chặng 3: từ để ghép âm, theo những âm đã học.
const BLEND = [
  { id: 'gh1', vi: 'Ghép âm: s a t p i n m d', en: 'Blending: s a t p i n m d', words: 'sat tap map pan dad pin sit man mat tin nap' },
  { id: 'gh2', vi: 'Ghép âm: thêm g o c k e u r h b', en: 'Blending: g o c k e u r h b', words: 'cat dog pig bed hen bug bus cup sun hat rat red cap pot hut bin net' },
  { id: 'gh3', vi: 'Ghép âm: f l j v w x y z, ck ll ss', en: 'Blending: f l j v w x y z, ck ll ss', words: 'fox box six leg log jet van web zip yes fan duck sock bell doll kiss hill quiz' },
  { id: 'gh4', vi: 'Ghép âm: ch, sh, th, ng', en: 'Blending: ch, sh, th, ng', words: 'chick chips chess fish ship shell bath king ring sing' },
  { id: 'gh5', vi: 'Ghép âm: vần dài', en: 'Blending: long vowels', words: 'rain train snail tree bee feet light night boat goat coat moon spoon zoo book cook foot car star park fork corn' },
  { id: 'gh6', vi: 'Ghép âm: ur, ow, oi, ear, air, er', en: 'Blending: ur, ow, oi, ear, air, er', words: 'purse nurse hurt cow owl town crown coin oil ear hear hair fair letter hammer' },
  { id: 'gh7', vi: 'Ghép âm: cụm phụ âm', en: 'Blending: consonant clusters', words: 'frog drum gift hand tent grass glass clock dress spring storm star' },
];
const words = (s) => s.split(' ').filter(Boolean);

const PAIR_GROUPS = [
  ['ck', 'll', 'ss', 'ff'],
  ['ch', 'sh', 'th', 'ng', 'qu'],
  ['ai', 'ee', 'igh', 'oa'],
  ['oo-dai', 'oo-ngan', 'ar', 'or'],
  ['ur', 'ow', 'oi'],
  ['ear', 'air', 'er'],
].map((ids) => ids.map((id) => PAIRS.find((p) => p.id === id)));

// Trang vở cho từng bài: Bộ 1 trang 1–26 = a–z; Bộ 2 trang 1–23 = âm ghép, 24–25 số, 26 ngày, 27–30 từ nhớ, 31–32 câu.
const vo = (bo, pages) => ({ bo, pages });

const buildStages = (level) => {
  const mia = level === 'mia';
  const n = mia ? 3 : 4;
  const nA = 3; // chặng 1 dễ: 3 đáp án
  const nT = mia ? 4 : 6; // bài kiểm tra chặng: 6 đáp án
  const allLetterWords = AZ.flatMap((l) => wordsOfLetter(l, mia));
  const allPairWords = PAIRS.flatMap((p) => wordsOfPair(p, mia));
  const allBlend = BLEND.flatMap((b) => words(b.words));
  const PAIR_IDS = PAIRS.map((p) => p.id);

  const abc = (set, pool, k = nA) =>
    mia
      ? [hearLetter(set, pool, k, true), upToLow(set, pool, k, true)]
      : [hearLetter(set, pool, k), upToLow(set, pool, k), speakQ(pageStart(set)), lowToUp(set, pool, k), picWord(withPic(pageStart(set)), AZ.flatMap((l) => letterOf(l).tu), k), buildQ(pageStart(set).filter((w) => /^[a-z]{2,5}$/.test(w)))];
  // mục 4 (sếp 13/12): đọc/nói dùng đúng các từ trên trang vở của chữ đó (từ bắt đầu bằng chữ đó)
  const pageStart = (set) => [...new Set(set.flatMap((l) => [letterOf(l).tu_khoa, ...letterOf(l).tu].filter((w) => w[0] === l)))];
  const abcSlides = (set) =>
    set.map((l) => {
      const c = letterOf(l);
      return slide({ big: l + '  ' + l.toUpperCase(), ipa: IPA[l], letterName: l.toUpperCase(), sound: l, words: [...new Set([c.tu_khoa, ...c.tu].filter((w) => w[0] === l))].slice(0, 4) });
    });

  const stage1 = {
    title: { vi: 'Chặng 1 · Bảng chữ cái', el: 'Αλφάβητο', en: 'Stage 1 · The alphabet' },
    lessons: [
      ...ABC_GROUPS.map((g, i) => ({
        id: 'abc' + (i + 1),
        title: { vi: 'Chữ ' + groupTitle(g), el: groupTitle(g), en: 'Letters ' + groupTitle(g) },
        make: () => build(10, abc(g, g)),
        teach: () => abcSlides(g),
        vo: vo(1, g.map((l) => AZ.indexOf(l) + 1)),
      })),
      { id: 'abc-all', title: { vi: 'Ôn cả bảng chữ cái', el: 'Όλο το αλφάβητο', en: 'The whole alphabet' }, make: () => build(10, abc(AZ, AZ, 4)) },
    ],
  };

  const letterSoundSlides = (g) =>
    g.map((l) => {
      const ws = wordsOfLetter(l, mia).filter((w) => w[0] === l).slice(0, 2);
      return slide({ big: l, ipa: IPA[l], sound: l, words: ws.length ? ws : [letterOf(l).tu_khoa] });
    });
  const pairSlides = (group) =>
    group.map((p) =>
      slide({
        big: shown(p.id),
        ipa: IPA[p.id],
        sound: p.id,
        words: wordsOfPair(p, mia).slice(0, mia ? 2 : 3),
        note: { vi: p.goi_y_vi + '.', en: 'Say the sound, then read the words.' },
      })
    );
  const stage2 = {
    title: { vi: 'Chặng 2 · Phiên âm', el: 'Ήχοι', en: 'Stage 2 · Letter sounds' },
    lessons: [
      ...SOUND_GROUPS.map((g, i) => ({
        id: 'am' + (i + 1),
        title: { vi: 'Âm ' + g.join(' '), el: 'Ήχοι ' + g.join(' '), en: 'Sounds ' + g.join(' ') },
        make: () => build(10, [hearSound(g, g, n, mia), startLetter(g, AZ, n, mia), speakQ(g.flatMap((l) => wordsOfLetter(l, mia).filter((w) => w[0] === l).slice(0, 2))), readPic(g.flatMap((l) => wordsOfLetter(l, mia)), allLetterWords, n), buildQ(g.flatMap((l) => wordsOfLetter(l, mia)).filter((w) => /^[a-z]{2,5}$/.test(w)))]),
        teach: () => letterSoundSlides(g),
        vo: vo(1, g.map((l) => AZ.indexOf(l) + 1)),
      })),
      ...PAIR_GROUPS.map((group, i) => {
        const ids = group.map((p) => p.id);
        const label = ids.map(shown).filter((x, k, a) => a.indexOf(x) === k).join(', ');
        return {
          id: 'ag' + (i + 1),
          title: { vi: 'Âm ghép: ' + label, el: 'Ζευγάρια: ' + label, en: 'Sound pairs: ' + label },
          make: () => build(10, [hearSound(ids, PAIR_IDS, n, mia), pairInWord(group, PAIR_IDS, n, mia), speakQ(group.map((p) => p.tu_khoa)), readPic(group.flatMap((p) => wordsOfPair(p, mia)), allPairWords, n), buildQ(group.flatMap((p) => wordsOfPair(p, mia)).filter((w) => /^[a-z]{2,6}$/.test(w)))]),
          teach: () => pairSlides(group),
          vo: vo(2, group.map((p) => p.vo.trang)),
        };
      }),
      {
        id: 'am-kt',
        test: true,
        title: { vi: 'Kiểm tra chặng 2: các âm', el: 'Έλεγχος ήχων', en: 'Stage 2 check: sounds' },
        make: () => build(10, [hearSound(AZ, AZ, nT, mia), startLetter(AZ, AZ, nT, mia), speakQ(PAIRS.map((p) => p.tu_khoa)), readPic(allPairWords, allPairWords, nT), hearSound(PAIR_IDS, PAIR_IDS, nT, mia), pairInWord(PAIRS, PAIR_IDS, nT, mia), buildQ(allPairWords.filter((w) => /^[a-z]{3,6}$/.test(w)))]),
      },
    ],
  };

  const blendSlides = (ws) =>
    ws.slice(0, mia ? 4 : 6).map((w) => slide({ big: blendText(w), blend: segment(w), words: [w] }));
  const blendGens = (ws, pool, k = n) => {
    const g = [blendQ(ws, pool, k), hearWord(ws, pool, k, mia), speakQ(ws), buildQ(mia ? ws.filter((w) => w.length <= 4) : ws)];
    if (!mia) g.push(readPic(ws, pool, k), spellQ(ws, k));
    return g;
  };
  const stage3 = {
    title: { vi: 'Chặng 3 · Ghép âm', el: 'Ένωση ήχων', en: 'Stage 3 · Blending' },
    lessons: [
      ...BLEND.map((b) => {
        const all = words(b.words);
        const ws = mia ? all.filter((_, k) => k % 2 === 0) : all;
        return {
          id: b.id,
          title: { vi: b.vi, el: b.en, en: b.en },
          make: () => build(10, blendGens(ws, ws)),
          teach: () => blendSlides(ws),
          vo: vo(3, [Number(b.id.slice(2))]),
        };
      }),
      { id: 'gh-kt', test: true, title: { vi: 'Kiểm tra chặng 3: ghép âm', el: 'Έλεγχος', en: 'Stage 3 check: blending' }, make: () => build(10, blendGens(allBlend, allBlend, nT)) },
    ],
  };

  const vocabGens = (ws, pool) => {
    const g = [picWord(ws, pool, n, mia), hearWord(ws, pool, n, mia), speakQ(withPic(ws))];
    const short = ws.filter((w) => /^[a-z]{2,6}$/.test(w) && (!mia || w.length <= 4));
    if (short.length >= 2) g.push(buildQ(short));
    if (!mia) g.push(readPic(ws, pool, n));
    return g;
  };
  const letterVocabSlides = (g) => g.map((l) => slide({ big: l + '  ' + l.toUpperCase(), words: wordsOfLetter(l, mia).slice(0, mia ? 3 : 4) }));
  const pairVocabSlides = (ps) => ps.map((p) => slide({ big: shown(p.id), words: wordsOfPair(p, mia).slice(0, mia ? 3 : 4), sentence: mia ? '' : p.cau }));
  const half = Math.ceil(PAIRS.length / 2);
  const numSet = (k) => (k === 0 ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]);
  const numGens = (set) => [...(mia ? [hearDigit(set, n, true), digitWord(set, n)] : [digitWord(set, n), hearDigit(set, n)]), speakQ(set.map((d) => NUM_WORDS[d - 1])), buildQ(set.map((d) => NUM_WORDS[d - 1]))];
  const stage4 = {
    title: { vi: 'Chặng 4 · Từ vựng và đọc', el: 'Λεξιλόγιο και ανάγνωση', en: 'Stage 4 · Words and reading' },
    lessons: [
      ...ABC_GROUPS.map((g, i) => {
        const ws = g.flatMap((l) => wordsOfLetter(l, mia));
        return {
          id: 'tv' + (i + 1),
          title: { vi: 'Từ vựng chữ ' + groupTitle(g), el: 'Λέξεις ' + groupTitle(g), en: 'Words ' + groupTitle(g) },
          make: () => build(10, vocabGens(ws, ws)),
          teach: () => letterVocabSlides(g),
        };
      }),
      ...ABC_GROUPS.map((g, i) => {
        const ws = [...new Set(g.flatMap((l) => extraOfLetter(l, mia)))];
        const pool = [...new Set([...ws, ...g.flatMap((l) => wordsOfLetter(l, mia))])];
        return {
          id: 'tm' + (i + 1),
          title: { vi: 'Thêm từ mới chữ ' + groupTitle(g), el: 'Νέες λέξεις ' + groupTitle(g), en: 'More words ' + groupTitle(g) },
          make: () => build(10, vocabGens(ws, pool)),
          teach: () => g.filter((l) => extraOfLetter(l, mia).length).map((l) => slide({ big: l + '  ' + l.toUpperCase(), words: extraOfLetter(l, mia) })),
        };
      }),
      ...[PAIRS.slice(0, half), PAIRS.slice(half)].map((ps, i) => {
        const ws = [...new Set(ps.flatMap((p) => wordsOfPair(p, mia)))];
        const sent = ps.map((p) => [p.cau, picOf(p.tu_khoa)]);
        return {
          id: 'tv-ag' + (i + 1),
          title: { vi: 'Từ vựng âm ghép ' + (i + 1) + '/2', el: 'Λέξεις ' + (i + 1), en: 'Sound pair words ' + (i + 1) + '/2' },
          make: () => build(10, mia ? vocabGens(ws, ws) : [...vocabGens(ws, ws), sentenceQ(sent, n)]),
          teach: () => pairVocabSlides(ps),
        };
      }),
      ...[0, 1].map((k) => ({
        id: 'so' + (k + 1),
        title: { vi: 'Số đếm ' + (k ? '6 – 10' : '1 – 5'), el: 'Αριθμοί ' + (k ? '6–10' : '1–5'), en: 'Numbers ' + (k ? '6 – 10' : '1 – 5') },
        make: () => build(10, numGens(numSet(k))),
        teach: () => numSet(k).map((d) => slide({ big: String(d), words: [NUM_WORDS[d - 1]] })),
        vo: vo(2, [24 + k]),
      })),
      {
        id: 'ngay',
        title: { vi: 'Các ngày trong tuần', el: 'Οι μέρες', en: 'Days of the week' },
        make: () => build(10, mia ? [hearWord(DAYS, DAYS, n, true), speakQ(DAYS)] : [dayVi(n), speakQ(DAYS), () => ({ ...nextDay(n)(), target: null, sig: 'day-read-' + Math.random() }), hearWord(DAYS, DAYS, n), buildQ(['sun', 'day', 'week', 'today'])]),
        teach: () => [
          ...DAYS.map((d) => slide({ big: d, words: [], extra: [en(d, true), vi(viOf(d))], note: { vi: d + ' là ' + viOf(d) + '.', en: d } })),
          slide({ big: '', sentence: 'Today is Monday.', pic: '📅' }),
        ],
        vo: vo(2, [26]),
      },
      ...TRICKY_PAGES.map((page, k) => {
        const ws = mia ? page.filter((_, j) => j % 2 === 0) : page;
        return {
          id: 'nho' + (k + 1),
          title: { vi: 'Từ nhớ mặt chữ ' + (k + 1) + '/4', el: 'Λέξεις ' + (k + 1) + '/4', en: 'Tricky words ' + (k + 1) + '/4' },
          make: () => build(10, [trickyQ(ws, ws, n, mia), speakQ(ws), buildQ(ws.filter((w) => /^[a-z]{2,6}$/.test(w)))]),
          teach: () => [
            {
              big: ws.slice(0, 6).join('  '),
              ipa: '',
              words: [],
              sentence: '',
              pic: '⭐',
              note: { vi: 'Từ khó: không ghép âm được, nhìn và nhớ cả từ.', en: 'Tricky words: look and remember the whole word.' },
              say: ws.slice(0, 6).map((w) => en(w, true)),
            },
            ...(ws.length > 6
              ? [{ big: ws.slice(6).join('  '), ipa: '', words: [], sentence: '', pic: '⭐', note: null, say: ws.slice(6).map((w) => en(w, true)) }]
              : []),
          ],
          vo: vo(2, [27 + k]),
        };
      }),
      ...[0, 1].map((k) => ({
        id: 'cau' + (k + 1),
        title: { vi: 'Đọc câu ' + (k + 1) + '/2', el: 'Προτάσεις ' + (k + 1), en: 'Reading sentences ' + (k + 1) + '/2' },
        make: () => {
          const ws = [...new Set(sentencesOf(k).flatMap(([t]) => t.toLowerCase().replace(/[.?!]/g, '').split(' ')))].filter((w) => /^[a-z]{3,6}$/.test(w) && w !== 'name' && w !== 'mia');
          return build(10, [sentenceQ(sentencesOf(k), n), speakQ(sentencesOf(k)), hearWord(ws, ws, n), buildQ(ws)]);
        },
        teach: () => sentencesOf(k).map(([s, p]) => slide({ big: '', sentence: s, pic: p })),
        vo: vo(2, [31 + k]),
      })),
      {
        id: 'cuoi-khoa',
        test: true,
        title: { vi: 'Kiểm tra cuối khóa', el: 'Τελικός έλεγχος', en: 'Final check' },
        make: () =>
          build(10, [
            ...vocabGens(allLetterWords, allLetterWords).map((g, i) => (i === 0 ? picWord(allLetterWords, allLetterWords, nT, mia) : g)),
            ...vocabGens(allPairWords, allPairWords).slice(0, 1),
            trickyQ(TRICKY, TRICKY, n, mia),
            ...(mia ? [] : [sentenceQ(sentencesOf(0).concat(sentencesOf(1)), n)]),
          ]),
      },
    ],
  };
  return [stage1, stage2, stage3, stage4];
};

// ---------- trang vở in ----------
// Tin Tin và Mia: trang vở in riêng (có tên, ảnh bé) ở worksheets/vo/<bé>/<bài>.pdf.
// Bản công khai: phiếu chung không tên ở worksheets/<bài>.pdf (scripts/worksheets.py).
export const worksheetKey = (lessonId) => lessonId.replace(/^m?en-/, '');

// prefix: 'en-ph' cho Tin Tin và bản công khai, 'men-ph' cho Mia (tiến độ riêng).
export const englishUnits = (level, prefix) =>
  buildStages(level).map((u) => ({
    title: u.title,
    lessons: u.lessons.map((l) => {
      const key = 'ph-' + l.id;
      const out = { id: prefix + '-' + l.id, title: l.title, make: l.make };
      if (l.teach) out.teach = l.teach;
      if (l.vo) {
        out.sheet =
          level === 'mia'
            ? { mia: 'worksheets/vo/mia/' + key + '.pdf' }
            : { tintin: 'worksheets/vo/tintin/' + key + '.pdf', hoc: 'worksheets/' + key + '.pdf' };
        out.vo = l.vo;
      }
      return out;
    }),
  }));
// Trang in của bài cho hồ sơ đang học (tintin, mia, hoc).
export const sheetFor = (lesson, profileId) => {
  const s = lesson && lesson.sheet;
  if (!s) return null;
  if (typeof s === 'string') return s;
  return s[profileId] || s.hoc || s.tintin || s.mia || null;
};

export const stages = buildStages;
export { BLEND, SOUND_GROUPS, ABC_GROUPS, AZ, letterOf, picOf, viOf, soundOf };
export const PHONICS_LESSON_COUNT = buildStages('tin').reduce((k, u) => k + u.lessons.length, 0);

// Dữ liệu cho script tách trang vở + phiếu chung (scripts/make-worksheets.mjs).
export const worksheetSpecs = () => {
  const out = [];
  for (const level of ['tin', 'mia']) {
    buildStages(level).forEach((u) =>
      u.lessons
        .filter((l) => l.vo)
        .forEach((l) => {
          const slides = l.teach ? l.teach() : [];
          const ws = [...new Set(slides.flatMap((s) => s.words.map((w) => w.word)))];
          const tricky = l.id.startsWith('nho') ? TRICKY_PAGES[Number(l.id.slice(3)) - 1] : [];
          const letters = l.id.startsWith('abc') ? ABC_GROUPS[Number(l.id.slice(3)) - 1] : [];
          const isDays = l.id === 'ngay';
          const list = tricky.length ? tricky : isDays ? DAYS : letters.length ? letters.map((x) => letterOf(x).tu_khoa) : ws;
          out.push({
            key: 'ph-' + l.id,
            level,
            vo: l.vo,
            // phiếu chung cho bản công khai (scripts/worksheets.py)
            kind: letters.length ? 'letters' : 'words',
            title: l.title.vi,
            letters,
            words: letters.length ? letters.map((x) => letterOf(x).tu_khoa) : list,
            vi: letters.length
              ? letters.map((x) => viOf(letterOf(x).tu_khoa))
              : Object.fromEntries(list.map((w) => [w, viOf(w)])),
            tin: list,
            mia: list.slice(0, 2),
            sounds: l.id.startsWith('ag') ? slides.map((s) => s.big) : [],
            tricky: [],
            sentences: slides.map((s) => s.sentence).filter(Boolean),
          });
        })
    );
  }
  return out;
};

// ---------- chuyển tiến độ từ khung cũ (32 bài Letters and Sounds, trước 13/12/2026) ----------
// Bài cũ đã qua → âm đã học; bài mới nào chỉ dùng các âm đó thì tính là đã qua. Sao trong ví giữ nguyên.
const OLD_SOUNDS = {
  1: 's a t p', 2: 'i n m d', 3: 'g o c k', 4: 'ck e u r', 5: 'h b', 6: 'f ff l ll ss',
  9: 'j v w x', 10: 'y z zz qu', 11: 'ch sh', 12: 'th ng', 15: 'ai ee', 16: 'igh oa', 17: 'oo-dai oo-ngan',
  18: 'ar or', 19: 'ur ow oi', 20: 'ear air ure er',
};
const OLD_BLEND = { 23: 'tent hand', 25: 'frog stop crab' }; // cụm phụ âm đã học
export const migrateOldPhonics = (state, prefix) => {
  const best = state.best;
  const flag = prefix + '-khung-2026-12';
  if (best[flag]) return false;
  const oldIds = Object.keys(best).filter((id) => new RegExp('^' + prefix + '-\\d').test(id));
  const learned = new Set();
  const stars = [];
  for (const id of oldIds) {
    if (!(Number(best[id]) > 0)) continue;
    const k = parseInt(id.slice(prefix.length + 1), 10);
    stars.push(Number(best[id]));
    (OLD_SOUNDS[k] || '').split(' ').filter(Boolean).forEach((g) => learned.add(g));
    if (OLD_BLEND[k]) learned.add('cum');
  }
  if (!stars.length) {
    best[flag] = -1; // đánh dấu đã xét (giá trị âm không tính là qua bài)
    return false;
  }
  const s = Math.max(1, Math.round(stars.reduce((a, b) => a + b, 0) / stars.length));
  const pass = (id) => {
    if (!(Number(best[prefix + '-' + id]) > 0)) best[prefix + '-' + id] = s;
  };
  const has = (gs) => gs.every((g) => learned.has(g));
  SOUND_GROUPS.forEach((g, i) => has(g.map((l) => (l === 'q' ? 'qu' : l))) && pass('am' + (i + 1)));
  PAIR_GROUPS.forEach((group, i) => has(group.map((p) => p.id)) && pass('ag' + (i + 1)));
  BLEND.forEach((b) => {
    const need = new Set(words(b.words).flatMap(segment));
    if (b.id === 'gh7' ? learned.has('cum') : has([...need].filter((g) => g !== 'x' && g !== 'q'))) pass(b.id);
  });
  best[flag] = -1;
  state.save();
  return true;
};
