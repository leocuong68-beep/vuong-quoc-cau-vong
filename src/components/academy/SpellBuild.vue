<template>
  <!-- Viết: bé chọn từng chữ để ghép thành từ vừa nghe (dùng được cả remote TV / tay cầm) — 13/12/2026 -->
  <div class="spell" data-test="spell">
    <div class="slots">
      <span v-for="(ch, i) in target" :key="i" class="slot" :class="{ filled: typed[i], bad: done && typed[i] !== ch }">
        {{ typed[i] || '' }}
      </span>
    </div>
    <div class="tiles">
      <button
        v-for="(t, i) in tiles"
        :key="i"
        type="button"
        class="tile"
        :disabled="used[i] || done"
        :data-letter="t"
        @click="put(t, i)"
      >
        {{ t }}
      </button>
      <button type="button" class="tile undo" :disabled="!typed.length || done" aria-label="Xoá chữ cuối" @click="undo">⌫</button>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'SpellBuild',
    props: {
      word: { type: String, required: true },
      tiles: { type: Array, required: true },
    },
    emits: ['done', 'letter'],
    data() {
      return { typed: [], used: [], order: [], done: false };
    },
    computed: {
      target() {
        return this.word.split('');
      },
    },
    watch: {
      word() {
        this.typed = [];
        this.used = [];
        this.order = [];
        this.done = false;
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
        }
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

<style scoped lang="scss">
  .spell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
  }
  .slots {
    display: flex;
    gap: 0.5rem;
  }
  .slot {
    width: 3.2rem;
    height: 3.8rem;
    border-bottom: 5px solid #0d0c10;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 8px 8px 0 0;
    font-size: 2.6rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1f2a44;
    &.bad {
      background: #fecaca;
    }
  }
  .tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
  }
  .tile {
    min-width: 3.6rem;
    min-height: 3.6rem;
    font-size: 2rem;
    font-weight: 800;
    background: #8b8b93;
    color: #fff;
    border: 4px solid #0d0c10;
    box-shadow: 0 5px 0 #0d0c10;
    cursor: pointer;
    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
    &.undo {
      background: #64748b;
    }
  }
</style>
