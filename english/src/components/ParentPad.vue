<template>
  <!-- Ba mẹ nhập mã (bấm được bằng remote TV) -->
  <div class="veil" role="dialog" aria-modal="true">
    <div class="box card pop">
      <p class="title t">{{ title }}</p>
      <p class="sub">{{ sub }}</p>
      <div class="code">
        <span v-for="i in 4" :key="i" :class="{ on: typed.length >= i, bad: wrong }">{{ typed.length >= i ? '●' : '' }}</span>
      </div>
      <div class="keys">
        <button v-for="k in keys" :key="k" type="button" class="key" :class="{ choice: k === '1' }" @click="press(k)">{{ k }}</button>
      </div>
      <button type="button" class="btn soft cancel" @click="$emit('close')">Để sau</button>
    </div>
  </div>
</template>
<script>
  import { PARENT_CODE } from '../lib/store.js';
  export default {
    name: 'ParentPad',
    props: { title: { type: String, default: 'Ba mẹ xác nhận' }, sub: { type: String, default: 'Nhập mã của ba mẹ' } },
    emits: ['ok', 'close'],
    data() {
      return { typed: '', wrong: false, keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'] };
    },
    mounted() {
      this.$nextTick(() => {
        const b = this.$el.querySelector('.key');
        if (b) b.focus();
      });
    },
    methods: {
      press(k) {
        this.wrong = false;
        if (k === '⌫') this.typed = this.typed.slice(0, -1);
        else if (k === 'OK') this.check();
        else if (this.typed.length < 4) {
          this.typed += k;
          if (this.typed.length === 4) this.check();
        }
      },
      check() {
        if (this.typed === PARENT_CODE) this.$emit('ok');
        else {
          this.wrong = true;
          this.typed = '';
        }
      },
    },
  };
</script>
<style scoped>
  .veil { position: fixed; inset: 0; background: rgba(59, 42, 90, 0.45); display: flex; align-items: center; justify-content: center; z-index: 50; }
  .box { padding: 1.6rem 2.2rem; display: flex; flex-direction: column; align-items: center; gap: 0.8rem; min-width: 26rem; }
  .t { font-size: 2rem; margin: 0; }
  .sub { margin: 0; color: var(--soft); font-size: 1.1rem; }
  .code { display: flex; gap: 0.8rem; }
  .code span { width: 3rem; height: 3.4rem; border-radius: 1rem; background: var(--line); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; color: var(--pink); }
  .code .bad { background: #ffd6d6; }
  .keys { display: grid; grid-template-columns: repeat(3, 5.2rem); gap: 0.7rem; }
  .key { height: 4rem; border: none; border-radius: 1.3rem; background: #fff; box-shadow: 0 0.3rem 0 #d8cae8; font-family: var(--title); font-weight: 800; font-size: 1.8rem; }
  .cancel { font-size: 1.3rem; padding: 0.6rem 1.6rem; }
</style>
