<template>
  <div class="screen quiz">
    <header class="top card">
      <span class="tag title" :style="{ background: skill.color }">{{ skill.name.toUpperCase() }}</span>
      <div class="dots">
        <span v-for="(r, k) in qs" :key="k" :class="k < i ? (results[k] ? 'ok' : 'bad') : k === i ? 'now' : ''" />
      </div>
      <span class="title count">Câu {{ i + 1 }} / {{ qs.length }}</span>
      <button type="button" class="hintbtn" :class="{ on: hinted }" :disabled="answered && lastOk" @click="showHint">💡 Gợi ý</button>
    </header>

    <div class="prompt">
      <Kid :mood="mood" class="kidimg" />
      <div class="ask">
        <div class="bubble">{{ q.ask.vi }}</div>
        <span class="hint">{{ q.choices.length ? 'Chọn bằng ◀ ▶ ▲ ▼ rồi OK · Back để thoát bài' : '' }}</span>
      </div>
      <button v-if="q.target" type="button" class="speaker" aria-label="Nghe lại" @click="sayTarget">
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 010 7" /><path d="M18.5 5.5a9 9 0 010 13" /></svg>
      </button>
    </div>

    <main class="body" :key="i">
      <section v-if="q.show.kind !== 'listen' || q.kind" class="showbox card pop" :class="{ wide: !q.choices.length }">
        <template v-if="q.show.kind === 'emoji'">
          <Pic :word="q.show.sub || q.word || ''" :emoji="q.show.value" size="11rem" />
          <span v-if="q.show.sub && (q.kind === 'speak' || answered)" class="title sub">{{ q.show.sub }}</span>
        </template>
        <span v-else-if="q.show.kind === 'big'" class="letter-tile showbig">{{ q.show.value }}</span>
        <span v-else-if="q.show.kind === 'text'" class="title showtext" :class="{ long: (q.show.value || '').length > 14 }">{{ q.show.value }}</span>
        <span v-else class="title showtext">🔊</span>
        <span v-if="q.kind === 'speak'" class="title spell">{{ blend }}</span>
      </section>

      <section v-if="q.choices.length" class="choices" :class="['n' + q.choices.length, q.choiceStyle]">
        <button
          v-for="(c, k) in q.choices"
          :key="k"
          type="button"
          class="opt card"
          :class="{ choice: k === 0, right: answered && c.correct, hinted: hinted && !answered && c.correct, wrong: (answered && picked === k && !c.correct) || !!wrongSet[k] }"
          :disabled="answered || !!wrongSet[k]"
          @click="answer(k)"
        >
          <Pic v-if="q.choiceStyle === 'emoji'" :emoji="c.label" size="8rem" />
          <template v-else>
            <Pic v-if="choicePics && choicePic(c)" :word="choiceWord(c)" :emoji="choicePic(c)" size="4.2rem" class="optpic" />
            <span class="title lab" :class="{ big: q.choiceStyle === 'big' }">{{ c.label }}</span>
          </template>
        </button>
      </section>

      <section v-else-if="q.kind === 'speak'" class="task">
        <SpeakTask :key="'s' + i + '-' + tries" :text="q.word" @model="sayTarget" @done="taskDone" />
      </section>
      <section v-else-if="q.kind === 'build'" class="task">
        <SpellBuild :key="'b' + i + '-' + tries" :word="q.word" :tiles="q.tiles" :hint="hinted" @done="taskDone" />
      </section>
    </main>

    <div v-if="answered && lastOk && card" class="wordcard card pop">
      <Pic :word="card.word" :emoji="card.pic" size="7rem" />
      <div class="wc-text">
        <span class="title wc-en">{{ card.word }}</span>
        <span v-if="card.vi" class="wc-vi">{{ card.vi }}</span>
      </div>
    </div>
    <div v-if="answered" class="feedback pop" :class="lastOk ? 'good' : 'bad'">
      <span class="title">{{ lastOk ? (hinted ? 'Đúng rồi! (có gợi ý nên chưa tính điểm)' : tries ? 'Đúng rồi! Lần sau làm đúng ngay nhé' : 'Đúng rồi! 🎉') : 'Chưa đúng, làm lại nhé! (hoặc bấm 💡 Gợi ý)' }}</span>
      <button v-if="lastOk" type="button" class="btn white primary" @click="next">{{ i + 1 < qs.length ? 'Tiếp ▶' : 'Xem kết quả ▶' }}</button>
      <button v-else type="button" class="btn white primary" @click="retry">Làm lại ↺</button>
    </div>
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import Pic from '../components/Pic.vue';
  import SpeakTask from '../components/SpeakTask.vue';
  import SpellBuild from '../components/SpellBuild.vue';
  import { lessonById } from '../lib/course.js';
  import { segment } from '../lib/phonics.js';
  import { Speech, vi, en, repeat3 } from '../lib/speech.js';
  import { session, SKILLS, skillOf } from '../lib/session.js';
  import { indexEmoji } from '../lib/pics.js';
  import VO from '../lib/vo-tieng-anh.json';
  import { picOf } from '../lib/phonics.js';
  // mục 3 (sếp 13/12): mọi từ kèm hình + chữ + giọng
  const isWord = (w) => typeof w === 'string' && /^[a-z][a-z ]*[a-z]$/i.test(w.trim()) && w.trim().length > 1;
  const wordInfo = (w) => {
    if (!isWord(w)) return null;
    const k = w.trim().toLowerCase();
    const t = VO.tu[k];
    const pic = picOf(k);
    if (!t && !pic) return null;
    return { word: k, pic: (t && t.hinh) || pic || '', vi: (t && t.vi) || '' };
  };
  import { sfx } from '../lib/sfx.js';
  import { choiceSay } from '../lib/choiceSay.js';

  indexEmoji(Object.keys(VO.tu));
  const PRAISE = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!'];

  export default {
    name: 'Quiz',
    components: { Kid, Pic, SpeakTask, SpellBuild },
    props: { id: { type: String, required: true } },
    emits: ['go', 'back'],
    data() {
      const lesson = lessonById(this.id);
      return { lesson, qs: lesson ? lesson.make() : [], i: 0, results: [], answered: false, hinted: false, tries: 0, wrongSet: {}, picked: -1, lastOk: false, mood: 'idle', timer: null };
    },
    computed: {
      q() {
        return this.qs[this.i] || { ask: { vi: '' }, show: { kind: 'text' }, choices: [] };
      },
      skill() {
        const id = skillOf(this.q);
        return SKILLS.find((s) => s.id === id);
      },
      blend() {
        return this.q.word && /^[a-z]+$/.test(this.q.word) ? segment(this.q.word).map((g) => (g.startsWith('oo-') ? 'oo' : g)).join(' · ') : '';
      },
      card() {
        if (wordInfo(this.q.word)) return wordInfo(this.q.word);
        const byPic = (e) => Object.keys(VO.tu).find((k) => picOf(k) === e);
        if (this.q.show.kind === 'emoji') {
          const w = wordInfo(this.q.show.sub) || wordInfo(byPic(this.q.show.value));
          if (w) return w;
        }
        const c = this.q.choices.find((x) => x.correct);
        if (!c) return null;
        if (this.q.choiceStyle === 'emoji') {
          const w = Object.keys(VO.tu).find((k) => picOf(k) === c.label);
          return w ? wordInfo(w) : null;
        }
        return wordInfo(c.label);
      },
      // hình nhỏ trên đáp án chữ, chỉ khi đề không phải tranh và không phải bài nghe (để không lộ đáp án)
      choicePics() {
        return this.q.choiceStyle !== 'emoji' && this.q.show.kind !== 'emoji' && this.q.show.kind !== 'listen' && this.q.choices.every((c) => this.choicePic(c));
      },
      rightText() {
        if (this.q.kind) return this.q.word;
        const c = this.q.choices.find((x) => x.correct);
        return c && this.q.choiceStyle !== 'emoji' ? c.label : '';
      },
    },
    created() {
      if (!this.lesson) this.$emit('go', 'home', true);
    },
    mounted() {
      this.start();
    },
    beforeUnmount() {
      clearTimeout(this.timer);
    },
    methods: {
      choiceWord(c) {
        const w = wordInfo(c.label);
        return w ? w.word : '';
      },
      choicePic(c) {
        const w = wordInfo(c.label);
        return w ? w.pic : '';
      },
      start() {
        this.mood = 'idle';
        window.__esQ = this.q; // cho kiểm thử tự động
        window.__esTask = (ok) => this.taskDone(ok);
        // đọc theo: mẫu đọc 3 lần, có chỗ nghỉ cho bé đọc theo
        Speech.say([vi(this.q.ask.vi), ...(this.q.kind === 'speak' ? repeat3(this.q.target || []) : this.q.target || [])]);
        this.focusFirst();
      },
      focusFirst() {
        this.$nextTick(() => {
          if (!document.documentElement.classList.contains('tv-nav')) return;
          // ô sáng đặt ngẫu nhiên, để bấm OK ngay không mặc nhiên trúng một vị trí cố định
          const opts = [...this.$el.querySelectorAll('.body .opt:not([disabled])')];
          const b = opts.length ? opts[Math.floor(Math.random() * opts.length)] : this.$el.querySelector('.body button');
          if (b) b.focus();
        });
      },
      sayTarget() {
        Speech.say(this.q.kind === 'speak' ? repeat3(this.q.target || []) : this.q.target || []);
      },
      // nút Gợi ý (sếp thêm 13/12): sáng ô đáp án và đọc đáp án; câu đã xem gợi ý không tính đúng
      showHint() {
        if (this.answered && this.lastOk) return;
        if (this.answered) this.retry();
        this.hinted = true;
        const c = this.q.choices.find((x) => x.correct);
        if (c) Speech.say([vi('Đáp án là'), ...choiceSay(this.q, c)]);
        else if (this.q.word) Speech.say([vi('Đáp án là'), en(this.q.word)]);
        this.$nextTick(() => {
          const b = this.$el.querySelector('.opt.hinted');
          if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
        });
      },
      answer(k) {
        if (this.answered) return;
        this.picked = k;
        this.record(!!this.q.choices[k].correct, choiceSay(this.q, this.q.choices[k]));
      },
      taskDone(ok) {
        this.record(ok);
      },
      record(ok, picked = []) {
        this.answered = true;
        this.lastOk = ok;
        // chỉ lần trả lời đầu được tính; sai thì phải làm lại tới khi đúng (sếp chốt 13/12), xem gợi ý thì không tính
        if (this.results.length === this.i) this.results.push(ok && !this.hinted);
        if (!ok) {
          this.tries++;
          if (this.picked >= 0) this.wrongSet = { ...this.wrongSet, [this.picked]: true };
        }
        this.mood = ok ? 'cheer' : 'oops';
        if (ok) sfx.ok();
        else sfx.bad();
        const say = [...picked, ...(ok ? [vi(PRAISE[this.i % PRAISE.length]), ...(this.q.explainSay || (this.q.kind ? [en(this.q.word)] : [])), ...(this.card && this.card.vi ? [{ ...vi(this.card.vi), onlyRecorded: true }] : [])] : [vi('Chưa đúng rồi, nghe lại nhé.'), ...(this.q.target || [])])];
        // không tự sang câu sau (sếp báo 13/12: app tự chạy): bé bấm Tiếp ▶ khi sẵn sàng
        Speech.say(say);
        this.$nextTick(() => {
          const b = this.$el.querySelector('.feedback .btn');
          if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
        });
      },
      // làm lại câu vừa sai
      retry() {
        this.answered = false;
        this.picked = -1;
        this.mood = 'think';
        this.focusFirst();
      },
      next() {
        clearTimeout(this.timer);
        if (!this.answered || !this.lastOk) return;
        if (this.i + 1 >= this.qs.length) return this.finish();
        this.i++;
        this.answered = false;
        this.hinted = false;
        this.tries = 0;
        this.wrongSet = {};
        this.picked = -1;
        this.start();
      },
      finish() {
        const skills = {};
        this.qs.forEach((q, k) => {
          const s = skillOf(q);
          skills[s] = skills[s] || [0, 0];
          skills[s][1]++;
          if (this.results[k]) skills[s][0]++;
        });
        session.last = { id: this.id, score: this.results.filter(Boolean).length, total: this.qs.length, skills };
        this.$emit('go', 'result/' + this.id, true);
      },
    },
  };
</script>
<style scoped>
  .quiz { gap: 1.1rem; }
  .top { display: flex; align-items: center; gap: 1.4rem; border-radius: 999px; padding: 0.7rem 1.8rem 0.7rem 0.9rem; }
  .tag { font-size: 1.6rem; color: #fff; padding: 0.2rem 1.6rem; border-radius: 999px; letter-spacing: 0.06rem; }
  .count { margin-left: auto; font-size: 1.5rem; }
  .hintbtn { border: none; border-radius: 999px; background: #fff3c4; box-shadow: 0 0.3rem 0 #e8c95a; font-family: var(--title); font-weight: 800; font-size: 1.3rem; padding: 0.35rem 1.1rem; }
  .hintbtn.on { background: var(--sun); }
  .hintbtn[disabled] { opacity: 0.5; }
  .opt.hinted { position: relative; background: #ffe9a8 !important; box-shadow: 0 0 0 0.5rem var(--sun), 0 0 2rem 0.6rem rgba(255, 201, 60, 0.7); }
  .opt.hinted::after { content: '💡 Đáp án'; position: absolute; top: -1rem; left: 50%; transform: translateX(-50%); background: var(--sun); border-radius: 999px; padding: 0.1rem 0.8rem; font-weight: 800; font-size: 1.1rem; white-space: nowrap; }
  .prompt { display: flex; align-items: flex-end; gap: 1.2rem; }
  .kidimg { height: 10.5rem; margin-bottom: -0.6rem; }
  .ask { display: flex; flex-direction: column; gap: 0.6rem; flex-grow: 1; }
  .speaker { width: 7.5rem; height: 7.5rem; border-radius: 50%; border: 0.45rem solid #fff; background: var(--blue); box-shadow: 0 0.45rem 0 var(--blue-d), 0 0.9rem 1.8rem rgba(58, 160, 255, 0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .speaker svg { width: 3.6rem; height: 3.6rem; }
  .body { display: flex; gap: 1.6rem; flex-grow: 1; min-height: 0; align-items: stretch; }
  .showbox { width: 24rem; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; padding: 1rem; }
  .showbox.wide { width: 26rem; }
  .sub { font-size: 3.6rem; }
  .showbig { width: 13rem; height: 13rem; font-size: 9rem; }
  .showtext { font-size: 4rem; text-align: center; }
  .showtext.long { font-size: 2.4rem; }
  .spell { font-size: 1.9rem; color: var(--muted); letter-spacing: 0.2rem; }
  .choices { flex-grow: 1; display: grid; gap: 1.2rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .choices.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .choices.n4.emoji, .choices.n4.big { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .choices.n6 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .opt { border: none; display: flex; align-items: center; justify-content: center; padding: 0.8rem; min-height: 7rem; }
  .opt.right { background: #dff6e8; outline: 0.4rem solid var(--green); }
  .opt.wrong { background: #ffe1e1; outline: 0.4rem solid #ff8a8a; }
  .opt[disabled] { opacity: 1; }
  .lab { font-size: 2.8rem; }
  .lab.big { font-size: 5rem; }
  .task { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; }
  .feedback { position: fixed; left: 50%; bottom: 1.6rem; transform: translateX(-50%); display: flex; align-items: center; gap: 1.4rem; padding: 0.8rem 0.9rem 0.8rem 2rem; border-radius: 999px; color: #fff; font-size: 2rem; box-shadow: var(--shadow); z-index: 20; }
  .wordcard { position: fixed; left: 50%; bottom: 7.4rem; transform: translateX(-50%); display: flex; align-items: center; gap: 1.2rem; padding: 0.6rem 1.8rem 0.6rem 0.8rem; z-index: 19; }
  .wordcard .wc-text { display: flex; flex-direction: column; }
  .wordcard .wc-en { font-size: 2.6rem; color: var(--ink, #333); }
  .wordcard .wc-vi { font-size: 1.6rem; color: #6a6a8a; }
  .opt .optpic { display: block; margin: 0 auto 0.2rem; }
  .feedback.good { background: #2fbf71; }
  .feedback.bad { background: #ff7a7a; }
  .fix { background: rgba(255, 255, 255, 0.25); padding: 0 1rem; border-radius: 999px; }
  .feedback .btn { font-size: 1.6rem; padding: 0.6rem 1.4rem; }
  html.portrait .body { flex-direction: column; }
  html.portrait .showbox { width: auto; }
  html.portrait .kidimg { height: 7rem; }
  html.portrait .choices.n4.emoji, html.portrait .choices.n4.big, html.portrait .choices.n6, html.portrait .choices.n3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
</style>
