<template>
  <div class="screen">
    <header class="top">
      <button type="button" class="round" aria-label="Quay lại" @click="$emit('back')">◀</button>
      <h1 class="title pill head" :style="{ color: s.color }">Chặng {{ s.n }} · <span>{{ s.name }}</span></h1>
      <span class="pill hint right">{{ doneCount }}/{{ s.lessons.length }} bài xong</span>
    </header>
    <section class="grid">
      <button
        v-for="l in rows"
        :key="l.id"
        type="button"
        class="lesson card"
        :class="{ locked: !l.open, choice: l.first, test: l.test }"
        :disabled="!l.open"
        @click="open(l)"
      >
        <span class="num title" :style="{ background: l.test ? '#8E6CFF' : s.color }">{{ l.test ? '★' : l.index }}</span>
        <span class="lt">{{ l.title }}</span>
        <span class="meta">
          <span class="stars"><Star v-for="k in 3" :key="k" :on="k <= l.best" size="1.4rem" /></span>
          <span v-if="l.pending" class="badge">Chờ tô vở</span>
          <span v-else-if="l.vo" class="vo">✍ vở</span>
          <span v-if="!l.open" class="lock">🔒</span>
        </span>
      </button>
    </section>
  </div>
</template>
<script>
  import Star from '../components/Star.vue';
  import { course, unlocked } from '../lib/course.js';
  import { bestOf, isDone, isPending } from '../lib/store.js';
  export default {
    name: 'Stage',
    components: { Star },
    props: { n: { type: Number, default: 1 } },
    emits: ['go', 'back'],
    computed: {
      s() {
        return course()[Math.min(Math.max(this.n, 1), 4) - 1];
      },
      doneCount() {
        return this.s.lessons.filter((l) => isDone(l.id)).length;
      },
      rows() {
        const ok = (id) => isDone(id) || isPending(id);
        let firstSet = false;
        return this.s.lessons.map((l) => {
          const open = unlocked(l, ok);
          const first = open && !isDone(l.id) && !firstSet;
          if (first) firstSet = true;
          return { ...l, open, first, best: bestOf(l.id), pending: isPending(l.id) };
        });
      },
    },
    methods: {
      open(l) {
        this.$emit('go', l.pending ? 'book/' + l.id : l.teach ? 'teach/' + l.id : 'quiz/' + l.id);
      },
    },
  };
</script>
<style scoped>
  .top { display: flex; align-items: center; gap: 1rem; }
  .head { margin: 0; font-size: 2.2rem; padding: 0.3rem 1.6rem; }
  .head span { color: var(--ink); }
  .right { margin-left: auto; font-size: 1.2rem; }
  .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; overflow: auto; padding: 0.8rem; margin: -0.8rem; }
  .lesson { border: none; border-radius: 1.6rem; padding: 0.9rem 1rem; display: flex; flex-direction: column; gap: 0.4rem; text-align: left; min-height: 8.4rem; }
  .lesson.locked { opacity: 0.55; }
  .num { width: 2.6rem; height: 2.6rem; border-radius: 50%; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; }
  .lt { font-weight: 700; font-size: 1.15rem; line-height: 1.25; }
  .meta { margin-top: auto; display: flex; align-items: center; gap: 0.5rem; }
  .stars { display: flex; gap: 0.1rem; }
  .badge { background: var(--sun); border-radius: 999px; padding: 0.1rem 0.6rem; font-size: 0.85rem; font-weight: 700; }
  .vo { font-size: 0.9rem; color: var(--soft); font-weight: 700; }
  .lock { margin-left: auto; }
  html.portrait .grid { grid-template-columns: 1fr 1fr; }
</style>
