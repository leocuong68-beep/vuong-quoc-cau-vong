<template>
  <div class="screen result">
    <section class="left">
      <div class="stars">
        <span v-for="k in 3" :key="k" class="st pop" :style="{ transform: 'rotate(' + (k - 2) * 14 + 'deg) translateY(' + (k === 2 ? 0 : 1.1) + 'rem)', animationDelay: k * 0.15 + 's' }"><Star :on="k <= got" size="7.8rem" /></span>
      </div>
      <div class="card scorebox">
        <h1 class="title score">{{ r.score }} / {{ r.total }}</h1>
        <span class="title say">{{ headline }}</span>
      </div>
      <Kid :mood="got ? 'cheer' : 'oops'" class="kidimg" />
      <img v-if="got === 3" src="img/thing/pony.webp" alt="" class="pony bob" />
    </section>
    <section class="right card">
      <span class="k">ĐIỂM THEO KỸ NĂNG</span>
      <div v-for="s in skills" :key="s.id" class="sk">
        <span class="title sn">{{ s.name }}</span>
        <span class="bar sb"><i :style="{ width: s.pct + '%', background: s.color }" /></span>
        <span class="title sc">{{ s.txt }}</span>
      </div>
      <span class="rule">8 câu đúng = 1 sao · 9 câu = 2 sao · 10 câu = 3 sao</span>
      <div class="note" :class="noteClass">{{ note }}</div>
      <div class="actions">
        <button v-if="outcome.waiting" type="button" class="btn primary" @click="$emit('go', 'book/' + id, true)">Viết vào vở ▶</button>
        <button v-else-if="got" type="button" class="btn primary" @click="nextLesson">Bài tiếp ▶</button>
        <button type="button" class="btn soft" :class="{ primary: !got }" @click="$emit('go', 'quiz/' + id, true)">Làm lại</button>
        <button type="button" class="btn white" @click="$emit('go', 'home', true)">Trang chủ</button>
      </div>
    </section>
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import Star from '../components/Star.vue';
  import { lessonById, allLessons } from '../lib/course.js';
  import { finishLesson, isDone, isPending, starsFor } from '../lib/store.js';
  import { session, SKILLS } from '../lib/session.js';
  import { Speech, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';
  import { markThree } from '../lib/daily.js';
  export default {
    name: 'Result',
    components: { Kid, Star },
    props: { id: { type: String, required: true } },
    emits: ['go'],
    data() {
      const lesson = lessonById(this.id);
      const r = session.last && session.last.id === this.id ? session.last : null;
      // ghi kết quả đúng một lần khi vào màn
      const outcome = r && lesson ? finishLesson(this.id, lesson.title, r.score, !!lesson.vo) : { got: 0, plus: 0, waiting: false };
      if (outcome.got === 3) markThree(); // nhiệm vụ hôm nay
      if (session.last && session.last.id === this.id) session.last = { ...session.last, consumed: true, id: '' };
      return { lesson, r: r || { score: 0, total: 10, skills: {} }, outcome };
    },
    computed: {
      got() {
        return starsFor(this.r.score);
      },
      headline() {
        return ['Cố lên nhé!', 'Khá lắm! 1 sao', 'Giỏi lắm! 2 sao', 'Xuất sắc! 3 sao'][this.got];
      },
      skills() {
        return SKILLS.filter((s) => this.r.skills[s.id]).map((s) => {
          const [ok, all] = this.r.skills[s.id];
          return { ...s, pct: Math.round((ok / all) * 100), txt: ok + '/' + all };
        });
      },
      note() {
        if (!this.got) return 'Cần 8 câu đúng để qua bài. Mình làm lại nhé!';
        if (this.outcome.waiting) return 'Còn bước cuối: tô vở. Ba mẹ xác nhận xong, ' + this.got + ' sao mới vào ví.';
        if (this.outcome.plus) return '+' + this.outcome.plus + ' sao vào ví (= ' + this.outcome.plus + ' cent)' + (this.got < 3 ? ' · Làm lại đạt 3 sao được thêm sao còn thiếu.' : '');
        return this.got === 3 ? 'Bài này đã đủ 3 sao rồi, làm lại không tính thêm sao.' : 'Chưa vượt kết quả cũ nên chưa thêm sao. Cố lên!';
      },
      noteClass() {
        return !this.got ? 'red' : this.outcome.waiting ? 'yellow' : 'green';
      },
    },
    mounted() {
      if (this.got) sfx.star();
      Speech.say([vi(this.headline)]);
      this.$nextTick(() => {
        const b = this.$el.querySelector('.primary');
        if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
      });
    },
    methods: {
      nextLesson() {
        const all = allLessons();
        const n = all.slice(all.indexOf(this.lesson) + 1).find((l) => !isDone(l.id)) || all.find((l) => !isDone(l.id) && !isPending(l.id));
        if (!n) return this.$emit('go', 'home', true);
        this.$emit('go', (n.teach ? 'teach/' : 'quiz/') + n.id, true);
      },
    },
  };
</script>
<style scoped>
  .result { flex-direction: row; gap: 1.9rem; }
  .left { width: 32rem; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; position: relative; }
  .stars { display: flex; gap: 0.3rem; }
  .st { display: inline-block; animation-fill-mode: both; }
  .scorebox { padding: 0.5rem 2.5rem; text-align: center; display: flex; flex-direction: column; }
  .score { margin: 0; font-size: 4.5rem; color: var(--pink); }
  .say { font-size: 2rem; }
  .kidimg { position: absolute; bottom: -2rem; left: 4rem; height: 19rem; }
  .pony { position: absolute; bottom: 0; right: 1rem; height: 12rem; }
  .right { flex-grow: 1; padding: 1.7rem 2rem; display: flex; flex-direction: column; gap: 0.9rem; }
  .k { font-size: 1rem; font-weight: 700; letter-spacing: 0.12rem; color: var(--muted); }
  .sk { display: flex; align-items: center; gap: 1rem; }
  .sn { width: 5.5rem; font-size: 1.75rem; }
  .sb { flex-grow: 1; height: 1.4rem; }
  .sc { width: 3.5rem; text-align: right; font-size: 1.6rem; }
  .rule { font-size: 1.05rem; color: var(--soft); }
  .note { border-radius: 1.5rem; padding: 0.8rem 1.2rem; font-size: 1.15rem; font-weight: 600; }
  .note.green { background: #dff6e8; color: #1f5a3a; }
  .note.yellow { background: #fff4d6; }
  .note.red { background: #ffe1e1; }
  .actions { display: flex; gap: 1rem; margin-top: auto; }
  .actions .btn { flex-grow: 1; font-size: 1.6rem; }
  html.portrait .result { flex-direction: column; }
  html.portrait .left { width: auto; min-height: 22rem; }
  html.portrait .actions { flex-wrap: wrap; }
</style>
