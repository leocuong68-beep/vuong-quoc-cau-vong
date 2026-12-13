<template>
  <!-- Viết: bé chọn từng chữ để ghép thành từ vừa nghe (remote TV / tay cầm / chạm) -->
  <div class="spell">
    <div class="slots">
      <span v-for="(ch, i) in target" :key="i" class="slot title" :class="{ filled: typed[i], bad: done && typed[i] !== ch, ok: done && typed.join('') === word, ghost: hint && !typed[i] }">{{ typed[i] || (hint ? ch : '') }}</span>
    </div>
    <div class="tiles">
      <button v-for="(t, i) in tiles" :key="i" type="button" class="tile title" :class="['c' + (i % 5), { choice: i === 0, hinted: hint && i === nextTile }]" :disabled="used[i] || done" @click="put(t, i)">{{ t }}</button>
      <button type="button" class="tile title undo" :disabled="!typed.length || done" aria-label="Xoá chữ cuối" @click="undo">⌫</button>
    </div>
  </div>
</template>
<script>
  export default {
    name: 'SpellBuild',
    props: { word: { type: String, required: true }, tiles: { type: Array, required: true }, hint: { type: Boolean, default: false } },
    emits: ['done', 'letter'],
    data() {
      return { typed: [], used: [], order: [], done: false };
    },
    computed: {
      target() {
        return this.word.split('');
      },
      // Gợi ý: ô chữ cần chọn tiếp theo
      nextTile() {
        const need = this.target[this.typed.length];
        return this.tiles.findIndex((t, i) => t === need && !this.used[i]);
      },
    },
    methods: {
      put(t, i) {
        if (this.done) return;
        this.typed.push(t);
        this.used[i] = true;
        this.order.push(i);
        this.$emit('letter', t);
        if (this.typed.length === this.target.length) {
          this.done = true;
          this.$emit('done', this.typed.join('') === this.word);
        } else
          this.$nextTick(() => {
            const next = this.$el.querySelector('.tile:not([disabled])');
            if (next && document.documentElement.classList.contains('tv-nav') && document.activeElement && document.activeElement.disabled) next.focus();
          });
      },
      undo() {
        const i = this.order.pop();
        if (i === undefined) return;
        this.typed.pop();
        this.used[i] = false;
      },
    },
  };
</script>
<style scoped>
  .spell { display: flex; flex-direction: column; align-items: center; gap: 1.6rem; }
  .slots { display: flex; gap: 1rem; }
  .slot { width: 6.4rem; height: 7rem; border-radius: 1.8rem; background: rgba(255, 255, 255, 0.6); border: 0.3rem dashed var(--orange); font-size: 5rem; display: flex; align-items: center; justify-content: center; }
  .slot.filled { background: #fff; border: none; box-shadow: 0 0.45rem 0 #e2d4f1; }
  .slot.bad { background: #ffd6d6; }
  .slot.ok { background: #dff6e8; }
  .slot.ghost { color: rgba(59, 42, 90, 0.28); }
  .tile.hinted { outline: 0.5rem solid var(--sun); outline-offset: 0.25rem; transform: scale(1.08); }
  .tile.hinted::after { content: '💡'; position: absolute; top: -1.2rem; right: -0.6rem; font-size: 1.6rem; }
  .tile { position: relative; }
  .tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; }
  .tile { width: 6.2rem; height: 6.2rem; border: none; border-radius: 1.8rem; font-size: 4rem; color: #fff; box-shadow: 0 0.4rem 0 rgba(0, 0, 0, 0.15); }
  .c0 { background: #ff8fc0; } .c1 { background: #ffc93c; } .c2 { background: #7cc8ff; } .c3 { background: #8fe0b5; } .c4 { background: #c9a8ff; }
  .tile:disabled { background: #ede3f7; color: #b9a8d0; box-shadow: 0 0.4rem 0 #d8cae8; }
  .undo { background: #fff; color: var(--muted); font-size: 2.8rem; box-shadow: 0 0.4rem 0 #d8cae8; }
</style>
