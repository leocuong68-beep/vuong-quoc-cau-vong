<template>
  <img v-if="img" :src="img" :alt="word || ''" class="pic-img" :style="{ width: size, height: size }" />
  <span v-else class="emoji" :style="{ fontSize: 'calc(' + size + ' * 0.8)', lineHeight: size, height: size }">{{ emoji }}</span>
</template>
<script>
  import { imgOf, imgOfEmoji } from '../lib/pics.js';
  export default {
    name: 'Pic',
    props: { word: { type: String, default: '' }, emoji: { type: String, default: '' }, size: { type: String, default: '6rem' } },
    computed: {
      img() {
        return (this.word && imgOf(this.word)) || (this.emoji && imgOfEmoji(this.emoji)) || null;
      },
    },
  };
</script>
<style scoped>
  .emoji { display: inline-flex; align-items: center; justify-content: center; }
</style>
