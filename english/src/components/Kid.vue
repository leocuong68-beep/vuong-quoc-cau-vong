<template>
  <span v-if="pair" class="kid pair">
    <img :src="srcOf('tin')" alt="Tin" draggable="false" />
    <img :src="srcOf('mia')" alt="Mia" draggable="false" />
  </span>
  <img v-else :src="srcOf(c.id)" :alt="c.name" class="kid" draggable="false" />
</template>
<script>
  import { character, CHARACTERS } from '../lib/store.js';
  // Tài khoản chung: luôn hiện cả Tin và Mia cùng lúc (sếp chốt 13/12/2026 tối).
  export default {
    name: 'Kid',
    inheritAttrs: true,
    props: { mood: { type: String, default: 'idle' } },
    computed: {
      c() {
        return character();
      },
      pair() {
        return !!this.c.pair;
      },
    },
    methods: {
      srcOf(id) {
        const c = CHARACTERS[id] || this.c;
        return c.img[this.mood] || c.img.idle;
      },
    },
  };
</script>
<style scoped>
  .kid { display: block; pointer-events: none; user-select: none; }
  .pair { display: flex; align-items: flex-end; }
  .pair img { height: 100%; width: auto; margin-right: -1.2rem; }
</style>
