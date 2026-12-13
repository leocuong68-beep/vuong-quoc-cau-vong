import { it } from 'vitest';
import fs from 'fs';
import { SUBJECTS, MIA_SUBJECTS } from '../../src/components/academy/curriculum/index.js';
import { pickText } from '../../src/components/academy/curriculum/en.js';
import { lineId, splitGreek } from '../../src/components/academy/academySpeech.js';

// Not a test (13/12/2026): every line of the English course (theo 2 bộ vở) that has no recording yet,
// per voice folder. Copy to tests/unit, run `npx vitest run tests/unit/collect-vo-lines.spec.js`,
// then scripts/tts_vo.py on the Mac mini reads /tmp/vo-lines.json.
it('collect missing English-course lines', () => {
  const load = (d) => JSON.parse(fs.readFileSync('public/sounds/' + d + '/manifest.json'));
  const man = { academy: load('academy'), academy_mia: load('academy_mia'), academy_anh: load('academy_anh') };
  const out = new Map();
  const want = (dir, lang, text) => {
    if (!text) return;
    for (const p of splitGreek({ lang, text })) {
      // English is shared (sounds/academy/en); Vietnamese of the English course: one Southern voice (sounds/academy_anh)
      const d = p.lang === 'en' ? 'academy' : p.lang === 'vi' ? 'academy_anh' : dir;
      const key = lineId(p.lang, p.text);
      if ((man[d][p.lang] || []).includes(key)) continue;
      out.set(d + '|' + key, { dir: d, key, lang: p.lang, text: p.text });
    }
  };
  const spaces = [
    ['academy', SUBJECTS, ['vi', 'en', 'el']],
    ['academy_pub', SUBJECTS, ['vi']],
    ['academy_mia', MIA_SUBJECTS, ['vi', 'en', 'el']],
  ];
  for (const [dir, subs, langs] of spaces) {
    const english = subs.find((s) => s.id === 'english');
    for (const l of english.lessons) {
      for (let r = 0; r < 120; r++)
        for (const q of l.make()) {
          for (const lang of langs) {
            want(dir, lang, pickText(q.ask, lang));
            want(dir, lang, pickText(q.explain, lang));
          }
          [...(q.target || []), ...(q.explainSay || [])].forEach((p) => p && p.text && want(dir, p.lang, p.text));
          q.choices.forEach((c) => (c.say || []).forEach((p) => p && p.text && want(dir, p.lang, p.text)));
        }
      if (l.teach) for (const s of l.teach()) s.say.forEach((p) => p && p.text && langs.includes(p.lang) && want(dir, p.lang, p.text));
    }
  }
  const list = [...out.values()];
  fs.writeFileSync('/tmp/vo-lines.json', JSON.stringify(list, null, 1));
  const count = {};
  list.forEach((l) => (count[l.dir + '/' + l.lang] = (count[l.dir + '/' + l.lang] || 0) + 1));
  console.log('missing lines', list.length, count);
});
