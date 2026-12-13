<template>
  <img :src="src" :alt="c.name" class="kid" draggable="false" />
</template>
<script>
  import { character, lead, CHARACTERS } from '../lib/store.js';
  export default {
    name: 'Kid',
    props: { mood: { type: String, default: 'idle' } },
    computed: {
      c() {
        const c = character();
        return c.pair ? CHARACTERS[lead.who] : c;
      },
      src() {
        return this.c.img[this.mood] || this.c.img.idle;
      },
    },
  };
</script>
<style scoped>
  .kid { display: block; pointer-events: none; user-select: none; }
</style>
