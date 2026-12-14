<template>
  <div class="screen">
    <header class="top">
      <button type="button" class="round" aria-label="Quay lại" @click="$emit('back')">◀</button>
      <span class="title pill head">Bài giảng · {{ lesson.title }}</span>
      <span class="title pill right">{{ i + 1 }} / {{ slides.length }}</span>
    </header>
    <main class="main">
      <section class="guide">
        <div class="bubble">{{ note }}</div>
        <Kid mood="think" class="kidimg" />
      </section>
      <section class="board">
        <div class="card hero pop" :key="i">
          <span v-if="slide.big" class="letter-tile bigtile" :class="{ long: slide.big.length > 3 }">{{ slide.big }}</span>
          <div class="ipa">
            <span v-if="slide.ipa" class="title ipa-t">{{ slide.ipa }}</span>
            <span v-if="slide.sentence" class="title sentence">{{ slide.sentence }}</span>
          </div>
          <Pic v-if="heroWord || slide.pic" :word="heroWord" :emoji="heroWord ? '' : slide.pic" size="8.5rem" class="heropic" />
        </div>
        <div v-if="slide.words.length" class="words" :class="{ many: slide.words.length > 4 }">
          <button v-for="w in slide.words" :key="w.word" type="button" class="word card" @click="sayWord(w)">
            <Pic :word="w.word" :emoji="w.pic" :size="slide.words.length > 4 ? '4.2rem' : '5.4rem'" />
            <span class="title ww" v-html="mark(w.word)" />
            <span class="vi">{{ w.vi }}</span>
          </button>
        </div>
        <div class="actions">
          <button type="button" class="btn blue" @click="replay">🔊 Nghe lại</button>
          <button v-if="i > 0" type="button" class="btn soft" @click="prev">◀ Trước</button>
          <button type="button" class="btn next primary" @click="nextSlide">{{ i + 1 < slides.length ? 'Tiếp ▶' : 'Làm bài tập ▶' }}</button>
        </div>
      </section>
    </main>
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import Pic from '../components/Pic.vue';
  import { lessonById } from '../lib/course.js';
  import { Speech, en, vi, repeat3 } from '../lib/speech.js';
  export default {
    name: 'Teach',
    components: { Kid, Pic },
    props: { id: { type: String, required: true } },
    emits: ['go', 'back'],
    data() {
      const lesson = lessonById(this.id);
      return { lesson, slides: lesson && lesson.teach ? lesson.teach() : [], i: 0 };
    },
    computed: {
      slide() {
        return this.slides[this.i] || { big: '', words: [], say: [] };
      },
      heroWord() {
        return this.slide.words.length === 1 ? this.slide.words[0].word : '';
      },
      note() {
        if (this.slide.note && this.slide.note.vi) return this.slide.note.vi;
        if (this.slide.ipa) return 'Nghe âm ' + this.slide.ipa + ' rồi đọc theo nhé!';
        if (this.slide.sentence) return 'Nghe rồi đọc theo câu này nhé!';
        return 'Nghe rồi đọc theo nhé!';
      },
    },
    created() {
      if (!this.lesson) this.$emit('go', 'home', true);
      else if (!this.slides.length) this.$emit('go', 'quiz/' + this.id, true);
    },
    mounted() {
      this.replay();
    },
    methods: {
      replay() {
        Speech.say(this.slide.say);
      },
      sayWord(w) {
        Speech.say([...repeat3([en(w.word, true)], 2200), ...(w.vi ? [vi(w.vi)] : [])]);
      },
      mark(word) {
        const b = (this.slide.big || '').split(/\s+/)[0];
        if (b && b.length <= 3 && /^[a-z]+$/.test(b) && word.includes(b)) {
          const k = word.indexOf(b);
          return word.slice(0, k) + '<b>' + b + '</b>' + word.slice(k + b.length);
        }
        return word;
      },
      prev() {
        this.i--;
        this.replay();
      },
      nextSlide() {
        if (this.i + 1 < this.slides.length) {
          this.i++;
          this.replay();
        } else this.$emit('go', 'quiz/' + this.id, true);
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
  .board { flex-grow: 1; display: flex; flex-direction: column; gap: 1.2rem; }
  .hero { display: flex; align-items: center; gap: 1.6rem; padding: 1.3rem 1.9rem; min-height: 11rem; }
  .bigtile { min-width: 10rem; height: 10rem; padding: 0 1.2rem; font-size: 7.5rem; }
  .bigtile.long { font-size: 3.6rem; min-width: 0; }
  .ipa { display: flex; flex-direction: column; gap: 0.4rem; flex-grow: 1; }
  .ipa-t { font-size: 4rem; color: var(--pink); }
  .sentence { font-size: 2.6rem; }
  .heropic { margin-left: auto; }
  .words { display: flex; gap: 1.1rem; flex-wrap: wrap; }
  .word { flex: 1 1 10rem; border: none; border-radius: 1.8rem; padding: 0.8rem; display: flex; flex-direction: column; align-items: center; }
  .ww { font-size: 2.4rem; }
  .words.many { flex-wrap: nowrap; gap: 0.8rem; }
  .words.many .word { flex: 1 1 0; min-width: 0; padding: 0.6rem 0.3rem; }
  .words.many .ww { font-size: 1.7rem; }
  .ww :deep(b) { color: var(--pink); }
  .vi { font-size: 1.05rem; color: var(--soft); }
  .actions { display: flex; gap: 1.1rem; margin-top: auto; }
  .actions .btn { flex-grow: 1; }
  html.portrait .main { flex-direction: column; }
  html.portrait .guide { width: auto; flex-direction: row; }
  html.portrait .kidimg { height: 9rem; }
</style>
