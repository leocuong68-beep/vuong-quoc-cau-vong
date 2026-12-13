<template>
  <div class="screen games">
    <header class="top">
      <button type="button" class="round" aria-label="Quay lại" @click="back">◀</button>
      <h1 class="title head pill">🎮 Trò chơi</h1>
      <span class="pill hint">Chọn trò, rồi chọn 1 bạn hay 2 bạn</span>
    </header>
    <section class="list">
      <div v-for="(g, k) in GAMES" :key="g.id" class="game card" :style="{ '--c': g.color }">
        <span class="icon">{{ g.icon }}</span>
        <span class="title name">{{ g.name }}</span>
        <span class="sub">{{ g.sub }}</span>
        <div class="btns">
          <button type="button" class="btn one" :class="{ choice: k === 0 }" @click="$emit('go', 'game/' + g.id + '-1')">1 bạn</button>
          <button v-if="!MIA_ONLY" type="button" class="btn two" @click="$emit('go', 'game/' + g.id + '-2')">2 bạn 🎮🎮</button>
        </div>
      </div>
    </section>
    <p class="credit">Ý tưởng trò chơi từ các dự án mã nguồn mở MIT: alphabet-game (Hans Scharler), FeedTheMonsterJS (Curious Learning), daniel-spelling-game (Bence A. Tóth). 2 bạn: mỗi bạn một tay cầm.</p>
  </div>
</template>
<script>
  import { GAMES } from '../lib/games.js';
  import { state } from '../lib/store.js';
  import { MIA_ONLY } from '../lib/edition.js';
  import { Speech, vi } from '../lib/speech.js';
  export default {
    name: 'Games',
    emits: ['go'],
    data() {
      return { GAMES, MIA_ONLY };
    },
    mounted() {
      Speech.say([vi('Chọn trò chơi, một bạn hay hai bạn.')]);
      this.$nextTick(() => {
        const b = this.$el.querySelector('.choice');
        if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
      });
    },
    methods: {
      back() {
        this.$emit('go', state.current || MIA_ONLY ? 'home' : 'duo');
      },
    },
  };
</script>
<style scoped>
  .top { display: flex; align-items: center; gap: 1.2rem; }
  .head { font-size: 2.4rem; margin: 0; }
  .list { flex-grow: 1; display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.2rem; align-items: stretch; }
  .game { display: flex; flex-direction: column; align-items: center; gap: 0.6rem; padding: 1.4rem 1rem; border-top: 0.6rem solid var(--c); text-align: center; }
  .icon { font-size: 6rem; line-height: 1.1; }
  .name { font-size: 1.9rem; }
  .sub { font-size: 1.05rem; color: var(--soft); font-weight: 600; flex-grow: 1; }
  .btns { display: flex; flex-direction: column; gap: 0.8rem; width: 100%; }
  .btn { font-size: 1.5rem; padding: 0.7rem 1rem; }
  .btn.one { background: var(--blue); box-shadow: 0 0.38rem 0 var(--blue-d); }
  .credit { margin: 0; font-size: 0.85rem; color: var(--soft); text-align: center; }
  html.portrait .list { grid-template-columns: 1fr 1fr; }
</style>
