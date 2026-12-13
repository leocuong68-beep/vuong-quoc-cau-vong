<template>
  <div class="screen duo">
    <header class="top">
      <button type="button" class="round" aria-label="Về chọn bạn" @click="$emit('go', 'pick')">◀</button>
      <h1 class="title head pill"><span class="t">Tin</span> &amp; <span class="m">Mia</span> thi đua</h1>
      <button type="button" class="gbtn btn blue" @click="$emit('go', 'games')">🎮 Trò chơi</button>
      <div class="board card">
        <span class="title t">Tin {{ d.tin }}</span>
        <span class="vs">trận thắng</span>
        <span class="title m">{{ d.mia }} Mia</span>
      </div>
    </header>

    <div class="kids">
      <img src="img/tin/cheer.webp" alt="" class="kid" />
      <div class="rules card">
        <p class="title">Cách chơi</p>
        <p>Mỗi bạn một tay cầm. Lúc bắt đầu, <b class="t">Tin bấm một nút trước</b>, rồi tới <b class="m">Mia</b>.</p>
        <p>Gạt <b>cần điều khiển hoặc D-pad</b> để di chuyển ô màu của mình, bấm <b>nút dưới (A)</b> để chọn. Ai đúng trước được 1 điểm. Chọn sai thì bấm <b>nút phải (B)</b> để chọn lại một lần. <b>Nút trên (Y)</b> chơi lại từ đầu, <b>nút trái (X)</b> thoát ra.</p>
        <p class="small">10 câu một trận. Thi đua không cộng sao vào ví. <button type="button" class="reset" @click="reset">Đổi tay cầm</button></p>
      </div>
      <img src="img/mia/cheer.webp" alt="" class="kid" />
    </div>

    <p class="title pick-head">Chọn chặng để thi đua</p>
    <div class="stages">
      <button v-for="(s, k) in stages" :key="s.n" type="button" class="stage card" :class="{ choice: k === 0 }" :style="{ '--c': s.color }" @click="$emit('go', 'duel/' + s.n)">
        <img :src="s.img" alt="" />
        <span class="n">CHẶNG {{ s.n }}</span>
        <span class="title name">{{ s.name }}</span>
      </button>
    </div>
  </div>
</template>
<script>
  import { course } from '../lib/course.js';
  import { duo } from '../lib/store.js';
  import { resetSeats, seats } from '../lib/duelPads.js';
  import { Speech, vi } from '../lib/speech.js';
  export default {
    name: 'Duo',
    emits: ['go'],
    data() {
      return { stages: course(), d: duo() };
    },
    methods: {
      reset() {
        resetSeats();
        Speech.say([vi('Vào trận, Tin bấm một phím trước nhé.')]);
      },
    },
    mounted() {
      Speech.say([vi('Tin Tin và Mia thi đua! Chọn chặng nhé.')]);
      this.$nextTick(() => {
        const b = this.$el.querySelector('.stage');
        if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
      });
    },
  };
</script>
<style scoped>
  .duo { gap: 1.2rem; }
  .top { display: flex; align-items: center; gap: 1.2rem; }
  .round { width: 4.2rem; height: 4.2rem; border-radius: 50%; border: none; background: #fff; font-size: 1.8rem; box-shadow: var(--shadow); }
  .head { margin: 0; font-size: 2.6rem; padding: 0.2rem 1.8rem; }
  .t { color: var(--blue); }
  .m { color: var(--pink); }
  .gbtn { margin-left: auto; font-size: 1.5rem; padding: 0.6rem 1.4rem; }
  .board { display: flex; align-items: center; gap: 1rem; border-radius: 999px; padding: 0.5rem 1.6rem; }
  .board .title { font-size: 2rem; }
  .vs { font-size: 1.1rem; font-weight: 700; color: var(--soft); }
  .kids { display: flex; align-items: flex-end; justify-content: center; gap: 1.4rem; }
  .kid { height: 13rem; }
  .rules { max-width: 40rem; padding: 1rem 1.8rem; border-radius: 2rem; font-size: 1.25rem; line-height: 1.45; }
  .rules p { margin: 0.2rem 0; }
  .rules .title { font-size: 1.7rem; }
  .rules .small { font-size: 1rem; color: var(--soft); }
  .reset { border: none; background: #efe7ff; border-radius: 999px; padding: 0.15rem 0.9rem; font-weight: 800; color: var(--ink); margin-left: 0.6rem; }
  .pick-head { margin: 0; font-size: 1.7rem; text-align: center; }
  .stages { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.2rem; }
  .stage { border: none; border-top: 0.6rem solid var(--c); border-radius: 1.8rem; padding: 0.9rem 1rem 1.1rem; display: flex; flex-direction: column; align-items: center; gap: 0.2rem; }
  .stage img { height: 4.4rem; }
  .n { font-size: 1rem; font-weight: 800; letter-spacing: 0.1rem; color: var(--soft); }
  .name { font-size: 1.7rem; text-align: center; }
  html.portrait .stages { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  html.portrait .kid { height: 7rem; }
</style>
