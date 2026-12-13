<template>
  <div class="screen pick">
    <h1 class="title head pill">Chọn <span>bạn đồng hành</span> nhé!</h1>
    <div class="row">
      <button v-for="c in list" :key="c.id" type="button" class="kidcard card" :class="['k-' + c.id, { choice: c.id === first }]" @click="choose(c.id)">
        <span class="stage"><img :src="c.img.cheer" :alt="c.name" /></span>
        <span class="title name">{{ c.name }}</span>
        <span class="who">{{ c.id === 'tin' ? 'Bạn trai' : 'Bạn gái' }}</span>
        <span class="stars"><Star size="1.6rem" /> {{ starsOf(c.id) }} sao</span>
      </button>
      <button type="button" class="kidcard card k-duo" @click="$emit('go', 'duo')">
        <span class="stage pair"><img src="img/tin/cheer.webp" alt="Tin" /><img src="img/mia/cheer.webp" alt="Mia" /></span>
        <span class="title name small">Tin &amp; Mia</span>
        <span class="who">Thi đua 2 tay cầm</span>
        <span class="stars vs">🏆 Thi đua</span>
      </button>
    </div>
    <p class="hint pill foot">◀ ▶ chọn · OK vào học · Mỗi bạn có lộ trình, sao và ví quà riêng</p>
  </div>
</template>
<script>
  import Star from '../components/Star.vue';
  import { CHARACTERS, state } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  export default {
    name: 'Pick',
    components: { Star },
    emits: ['go'],
    data() {
      return { list: [CHARACTERS.tin, CHARACTERS.mia], first: state.current === 'mia' ? 'mia' : 'tin' };
    },
    mounted() {
      Speech.say([vi('Chọn bạn đồng hành nhé!')]);
      // đặt sẵn ô sáng vào bé đang dùng, để OK không vào nhầm bạn kia
      this.$nextTick(() => {
        const b = this.$el.querySelector('.kidcard.choice');
        if (b) {
          document.documentElement.classList.add('tv-nav');
          b.focus({ preventScroll: true });
        }
      });
    },
    methods: {
      starsOf(id) {
        const p = state.profiles[id];
        return p ? p.stars - p.spent : 0;
      },
      choose(id) {
        state.current = id;
        window.__kidName = CHARACTERS[id].kidName;
        this.$emit('go', 'home', true);
      },
    },
  };
</script>
<style scoped>
  .pick { align-items: center; justify-content: center; gap: 2rem; }
  .head { font-size: 3.1rem; margin: 0; padding: 0.3rem 2.2rem; }
  .head span { color: var(--pink); }
  .row { display: flex; gap: 2.4rem; flex-wrap: wrap; justify-content: center; }
  .kidcard { width: 23rem; border: none; border-radius: 2.8rem; padding: 1.2rem 1.2rem 1.4rem; display: flex; flex-direction: column; align-items: center; gap: 0.4rem; }
  .stage { width: 100%; height: 19rem; border-radius: 2.1rem; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; }
  .k-tin .stage { background: linear-gradient(180deg, #cfe8ff, #9ed0ff); }
  .k-mia .stage { background: linear-gradient(180deg, #ffe0ee, #ffb8d6); }
  .stage img { height: 18rem; }
  .k-duo .stage { background: linear-gradient(180deg, #e6dcff, #c9b6ff); }
  .pair img { height: 15rem; margin: 0 -1.6rem; }
  .name.small { font-size: 2.9rem; }
  .vs { background: #efe7ff; }
  .name { font-size: 3.4rem; }
  .who { font-size: 1.2rem; font-weight: 700; color: var(--soft); }
  .stars { display: flex; align-items: center; gap: 0.4rem; font-family: var(--title); font-weight: 800; font-size: 1.5rem; background: #fff4d6; padding: 0.2rem 1.1rem; border-radius: 999px; }
  .foot { margin: 0; }
</style>
