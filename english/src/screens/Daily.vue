<template>
  <div class="screen daily">
    <header class="top">
      <button type="button" class="round" aria-label="Quay lại" @click="$emit('back')">◀</button>
      <span class="title pill head">📅 Mỗi ngày · {{ part === 'words' ? '10 từ mới' : part === 'phrases' ? '5 câu giao tiếp' : 'Xong rồi!' }}</span>
      <span v-if="part !== 'end'" class="title pill right">{{ part === 'words' ? i + 1 : i - words.length + 1 }} / {{ part === 'words' ? words.length : phrases.length }}</span>
    </header>

    <main v-if="part !== 'end'" class="main">
      <section class="guide">
        <div class="bubble">{{ note }}</div>
        <Kid :mood="flipped ? 'cheer' : 'think'" class="kidimg" />
      </section>
      <section class="board">
        <button type="button" class="flash card choice" :class="{ flipped }" :key="i" @click="flip">
          <template v-if="part === 'words'">
            <span v-if="!flipped" class="face front">
              <Pic :word="cur.word" :emoji="cur.pic" size="13rem" />
              <span class="title fw">{{ cur.word }}</span>
              <span class="tapme">OK để lật thẻ ↻</span>
            </span>
            <span v-else class="face back">
              <Pic :word="cur.word" :emoji="cur.pic" size="7rem" />
              <span class="title fw sm">{{ cur.word }}</span>
              <span class="title fv">{{ cur.vi }}</span>
              <span class="spell">{{ cur.word.split('').join(' · ') }}</span>
            </span>
          </template>
          <template v-else>
            <span v-if="!flipped" class="face front">
              <span class="emo">{{ cur.pic }}</span>
              <span class="title fs">{{ cur.en }}</span>
              <span class="tapme">OK để xem nghĩa ↻</span>
            </span>
            <span v-else class="face back">
              <span class="emo sm">{{ cur.pic }}</span>
              <span class="title fs sm">{{ cur.en }}</span>
              <span class="title fv">{{ cur.vi }}</span>
            </span>
          </template>
        </button>
        <div class="actions">
          <button type="button" class="btn white" :disabled="i === 0" @click="go(-1)">◀ Trước</button>
          <button type="button" class="btn blue" @click="say">🔊 Nghe · đọc theo</button>
          <button type="button" class="btn primary" @click="go(1)">{{ i + 1 < total ? 'Tiếp ▶' : 'Xong ▶' }}</button>
        </div>
      </section>
    </main>

    <main v-else class="main end">
      <Kid mood="wow" class="kidimg" />
      <div class="endbox card">
        <span class="title big">Giỏi lắm! Xong bài Mỗi ngày 🎉</span>
        <span class="sub">Hôm nay đã học {{ words.length }} từ mới và {{ phrases.length }} câu giao tiếp.</span>
        <span class="sub mission" :class="{ ok: mission }">{{ mission ? '✅ Nhiệm vụ hôm nay đã xong (có bài 3 sao).' : '⭐ Nhiệm vụ hôm nay: làm 1 bài đạt 3 sao nhé!' }}</span>
        <div class="actions">
          <button type="button" class="btn white" @click="restart">↺ Xem lại</button>
          <button type="button" class="btn primary choice" @click="$emit('go', 'home')">Về trang chủ ▶</button>
        </div>
      </div>
    </main>
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import Pic from '../components/Pic.vue';
  import { Speech, en, vi, repeat3 } from '../lib/speech.js';
  import { todaySet, markDailyDone, missionDone } from '../lib/daily.js';
  import { sfx } from '../lib/sfx.js';
  export default {
    name: 'Daily',
    components: { Kid, Pic },
    emits: ['go', 'back'],
    data() {
      const t = todaySet();
      return { words: t.words, phrases: t.phrases, i: 0, flipped: false };
    },
    computed: {
      total() {
        return this.words.length + this.phrases.length;
      },
      part() {
        return this.i >= this.total ? 'end' : this.i < this.words.length ? 'words' : 'phrases';
      },
      cur() {
        return this.part === 'words' ? this.words[this.i] : this.phrases[this.i - this.words.length] || {};
      },
      note() {
        if (this.part === 'words') return this.flipped ? 'Nghĩa là "' + this.cur.vi + '". Đọc theo 3 lần nhé!' : 'Từ mới! Nhìn hình, nghe rồi lật thẻ xem nghĩa.';
        return this.flipped ? 'Nghe rồi nói theo 3 lần nhé!' : 'Câu giao tiếp hôm nay. Lật thẻ xem nghĩa nhé.';
      },
      mission() {
        return missionDone();
      },
    },
    mounted() {
      this.$nextTick(() => {
        this.focus();
        this.say();
      });
    },
    methods: {
      focus() {
        this.$nextTick(() => {
          const b = this.$el.querySelector('.choice');
          if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
        });
      },
      say() {
        if (this.part === 'end') return;
        const c = this.cur;
        if (this.part === 'words') Speech.say(this.flipped ? [vi(c.vi), ...repeat3([en(c.word, true)], 2200)] : [en(c.word, true)]);
        else Speech.say(this.flipped ? [vi(c.vi), ...repeat3([en(c.en, true)], 3200)] : [en(c.en, true)]);
      },
      flip() {
        this.flipped = !this.flipped;
        this.say();
      },
      go(d) {
        Speech.stop();
        this.i = Math.max(0, this.i + d);
        this.flipped = false;
        if (this.part === 'end') {
          markDailyDone();
          sfx.ok();
          Speech.say([vi('Giỏi lắm! Xong bài Mỗi ngày rồi.')]);
        } else this.say();
        this.focus();
      },
      restart() {
        this.i = 0;
        this.flipped = false;
        this.say();
        this.focus();
      },
    },
  };
</script>
<style scoped>
  .top { display: flex; align-items: center; gap: 1rem; }
  .head { font-size: 1.7rem; padding: 0.3rem 1.4rem; }
  .right { margin-left: auto; font-size: 1.5rem; }
  .main { display: flex; gap: 1.6rem; flex-grow: 1; min-height: 0; }
  .guide { width: 22rem; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
  .kidimg { height: 24rem; }
  .board { flex-grow: 1; display: flex; flex-direction: column; gap: 1.2rem; min-width: 0; }
  .flash { flex-grow: 1; border: none; border-radius: 2.4rem; display: flex; align-items: center; justify-content: center; padding: 1rem; background: #fff; transition: transform 0.25s; }
  .flash.flipped { background: #fff8e1; }
  .face { display: flex; flex-direction: column; align-items: center; gap: 0.6rem; animation: flipin 0.3s ease; }
  @keyframes flipin { from { transform: rotateY(90deg); } to { transform: rotateY(0); } }
  .fw { font-size: 4.6rem; color: var(--ink, #3b2a5a); }
  .fw.sm { font-size: 3rem; }
  .fv { font-size: 3.4rem; color: #ff5fa2; text-align: center; }
  .fs { font-size: 3.6rem; text-align: center; color: var(--ink, #3b2a5a); }
  .fs.sm { font-size: 2.6rem; }
  .emo { font-size: 9rem; line-height: 1.1; }
  .emo.sm { font-size: 5rem; }
  .spell { font-size: 1.6rem; font-weight: 800; color: #7a5c9e; letter-spacing: 0.1rem; }
  .tapme { font-size: 1.2rem; font-weight: 700; color: #9a8ab0; }
  .actions { display: flex; gap: 1.1rem; }
  .actions .btn { flex-grow: 1; }
  .end { align-items: center; justify-content: center; }
  .endbox { display: flex; flex-direction: column; gap: 1rem; padding: 2rem 2.4rem; border-radius: 2rem; max-width: 46rem; }
  .endbox .big { font-size: 2.6rem; }
  .endbox .sub { font-size: 1.4rem; font-weight: 700; color: #7a5c9e; }
  .mission.ok { color: #2fbf71; }
</style>
