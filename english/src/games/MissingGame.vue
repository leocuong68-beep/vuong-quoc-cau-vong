<template>
  <div class="missing">
    <section class="card show">
      <Pic :word="q.word" :emoji="emoji" size="12rem" />
      <div class="word title">
        <span v-for="(ch, k) in q.word.split('')" :key="k" class="ch" :class="{ gap: k === q.at, ok: k === q.at && winner }">{{ k === q.at && !winner ? '?' : ch }}</span>
      </div>
      <button type="button" class="ear" @click="say">🔊 <small>gạt lên nghe lại</small></button>
    </section>
    <section class="opts">
      <div
        v-for="(c, k) in q.choices"
        :key="k"
        class="opt card title"
        :class="{ right: winner && c === q.letter, bad: bad[k], ...curCls(k) }"
        @click="pickWith(players[0], k)"
      >
        {{ c }}
        <span v-for="p in curOn(k)" :key="p" class="tag" :class="p === 'tin' ? 'tt' : 'tm'">{{ p === 'tin' ? 'Tin' : 'Mia' }}</span>
      </div>
    </section>
  </div>
</template>
<script>
  import Pic from '../components/Pic.vue';
  import { WORDS, picOf, otherLetters, sample, shuffle } from '../lib/games.js';
  import { soundOf } from '../lib/phonics.js';
  import { Speech, en, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';

  const ROUNDS = 10;
  const VOWELS = 'aeiou';
  const make = (word, k) => {
    // lượt đầu thiếu chữ đầu (dễ), sau đó thiếu nguyên âm giữa, cuối cùng thiếu chữ bất kỳ
    let at = 0;
    if (k >= 3 && k < 7) at = Math.max(0, [...word].findIndex((c, j) => j > 0 && VOWELS.includes(c)));
    else if (k >= 7) at = Math.floor(Math.random() * word.length);
    const letter = word[at];
    return { word, at, letter, choices: shuffle([letter, ...otherLetters(word, 3)]) };
  };

  export default {
    name: 'MissingGame',
    components: { Pic },
    props: { players: { type: Array, required: true } },
    emits: ['point', 'done', 'progress'],
    data() {
      const words = sample(WORDS.filter((w) => w.length <= 5), ROUNDS);
      return { qs: words.map(make), i: 0, cur: { tin: 0, mia: 3 }, lock: { tin: false, mia: false }, bad: {}, winner: null, live: false };
    },
    computed: {
      q() {
        return this.qs[this.i];
      },
      emoji() {
        return picOf(this.q.word);
      },
    },
    mounted() {
      if (this.players.length === 1) this.cur[this.players[0]] = 0;
      this.$emit('progress', 'Câu 1 / ' + ROUNDS);
    },
    beforeUnmount() {
      clearTimeout(this.timer);
    },
    methods: {
      begin() {
        this.live = true;
        this.say();
      },
      say() {
        Speech.say([en(this.q.word)]);
      },
      curOn(k) {
        return this.players.filter((p) => this.cur[p] === k && !this.lock[p] && this.live);
      },
      curCls(k) {
        const on = this.curOn(k);
        return { 'cur-t': on.includes('tin'), 'cur-m': on.includes('mia') };
      },
      press(who, a) {
        if (a === 'up') return this.say();
        if (!this.live || this.lock[who]) return;
        const n = this.q.choices.length;
        if (a === 'left') this.cur[who] = Math.max(0, this.cur[who] - 1);
        else if (a === 'right') this.cur[who] = Math.min(n - 1, this.cur[who] + 1);
        else if (a === 'ok') this.pickWith(who, this.cur[who]);
      },
      pickWith(who, k) {
        if (!this.live || this.lock[who]) return;
        const c = this.q.choices[k];
        if (c === this.q.letter) {
          this.live = false;
          this.winner = who;
          this.$emit('point', who);
          sfx.ok();
          const s = soundOf(c);
          Speech.say([...(s ? [s] : []), en(this.q.word), ...(this.players.length > 1 ? [vi((who === 'tin' ? 'Tin Tin' : 'Mia') + ' được 1 điểm!')] : [])]).then(() => {
            this.timer = setTimeout(() => this.next(), 600);
          });
        } else {
          this.bad = { ...this.bad, [k]: true };
          sfx.bad();
          this.lock[who] = true;
          setTimeout(() => (this.lock[who] = false), 1500);
        }
      },
      next() {
        this.i++;
        if (this.i >= ROUNDS) {
          this.i = ROUNDS - 1;
          return this.$emit('done');
        }
        this.$emit('progress', 'Câu ' + (this.i + 1) + ' / ' + ROUNDS);
        this.bad = {};
        this.winner = null;
        this.begin();
      },
    },
  };
</script>
<style scoped>
  .missing { display: flex; flex-direction: column; gap: 1.4rem; }
  .show { display: flex; align-items: center; justify-content: center; gap: 2.4rem; padding: 1rem 2rem; flex-grow: 1; }
  .word { display: flex; gap: 0.5rem; font-size: 6rem; }
  .ch.gap { min-width: 5rem; text-align: center; color: var(--orange); border-bottom: 0.5rem solid var(--orange); }
  .ch.ok { color: var(--green); border-color: var(--green); }
  .ear { border: none; border-radius: 999px; background: var(--blue); color: #fff; font-size: 1.8rem; padding: 0.5rem 1.2rem; }
  .ear small { font-size: 0.9rem; }
  .opts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.4rem; }
  .opt { position: relative; height: 10rem; display: flex; align-items: center; justify-content: center; font-size: 6rem; cursor: pointer; }
  .opt.cur-t { outline: 0.5rem solid var(--blue); outline-offset: 0.2rem; }
  .opt.cur-m { box-shadow: 0 0 0 0.5rem var(--pink), 0 0 0 1rem rgba(255, 95, 162, 0.25); }
  .opt.cur-t.cur-m { outline-offset: 1rem; }
  .opt.right { background: #dff6e8; outline: 0.45rem solid var(--green); }
  .opt.bad { background: #ffe1e1; opacity: 0.6; }
  .tag { position: absolute; top: -0.9rem; padding: 0.1rem 0.8rem; border-radius: 999px; color: #fff; font-weight: 800; font-size: 1rem; font-family: 'Be Vietnam Pro', sans-serif; }
  .tag.tt { left: 0.8rem; background: var(--blue); }
  .tag.tm { right: 0.8rem; background: var(--pink); }
</style>
