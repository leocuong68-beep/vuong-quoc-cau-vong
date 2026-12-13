<template>
  <div class="memory">
    <p v-if="players.length > 1" class="turnline title" :class="who === 'tin' ? 't' : 'm'">Lượt của {{ who === 'tin' ? 'Tin' : 'Mia' }} — tìm được cặp thì chơi tiếp</p>
    <section class="grid">
      <div v-for="(c, k) in cards" :key="c.id" class="cardx" :class="{ open: c.open || c.done, done: c.done, cur: cur === k && live, t: who === 'tin', m: who === 'mia' }" @click="flip(k)">
        <div class="back">?</div>
        <div class="face">
          <Pic v-if="c.kind === 'pic'" :word="c.word" :emoji="c.emoji" size="6.4rem" />
          <span v-else class="title wd">{{ c.word }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
<script>
  import Pic from '../components/Pic.vue';
  import { WORDS, picOf, sample, shuffle } from '../lib/games.js';
  import { Speech, en, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';

  const PAIRS = 6;
  const COLS = 4;
  let uid = 0;

  export default {
    name: 'MemoryGame',
    components: { Pic },
    props: { players: { type: Array, required: true } },
    emits: ['point', 'done', 'progress', 'turn'],
    data() {
      const words = sample(WORDS.filter((w) => w.length <= 5), PAIRS);
      const cards = shuffle(words.flatMap((w) => [
        { id: ++uid, word: w, kind: 'word', open: false, done: false },
        { id: ++uid, word: w, kind: 'pic', emoji: picOf(w), open: false, done: false },
      ]));
      return { cards, cur: 0, who: this.players[0], first: -1, live: false, found: 0 };
    },
    mounted() {
      this.$emit('progress', 'Tìm 6 cặp');
      this.$emit('turn', this.players.length > 1 ? this.who : null);
    },
    beforeUnmount() {
      clearTimeout(this.timer);
    },
    methods: {
      begin() {
        this.live = true;
      },
      press(p, a) {
        if (!this.live || p !== this.who) return;
        const n = this.cards.length;
        if (a === 'left' && this.cur % COLS > 0) this.cur--;
        else if (a === 'right' && this.cur % COLS < COLS - 1) this.cur++;
        else if (a === 'up' && this.cur - COLS >= 0) this.cur -= COLS;
        else if (a === 'down' && this.cur + COLS < n) this.cur += COLS;
        else if (a === 'ok') this.flip(this.cur);
      },
      flip(k) {
        const c = this.cards[k];
        if (!this.live || !c || c.open || c.done) return;
        c.open = true;
        sfx.tap();
        Speech.say([en(c.word)]);
        if (this.first < 0) {
          this.first = k;
          return;
        }
        const a = this.cards[this.first];
        this.first = -1;
        if (a.word === c.word) {
          a.done = c.done = true;
          this.found++;
          this.$emit('point', this.who);
          this.$emit('progress', 'Đã tìm ' + this.found + ' / ' + PAIRS + ' cặp');
          setTimeout(() => sfx.ok(), 300);
          if (this.found === PAIRS) {
            this.live = false;
            this.timer = setTimeout(() => this.$emit('done'), 1200);
          }
        } else {
          this.live = false;
          this.timer = setTimeout(() => {
            a.open = c.open = false;
            if (this.players.length > 1) {
              this.who = this.who === 'tin' ? 'mia' : 'tin';
              this.$emit('turn', this.who);
              Speech.say([vi('Tới lượt ' + (this.who === 'tin' ? 'Tin Tin' : 'Mia') + '.')]);
            }
            this.live = true;
          }, 1300);
        }
      },
    },
  };
</script>
<style scoped>
  .memory { display: flex; flex-direction: column; gap: 0.6rem; }
  .turnline { margin: 0; text-align: center; font-size: 1.6rem; }
  .turnline.t { color: var(--blue); }
  .turnline.m { color: var(--pink); }
  .grid { flex-grow: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 1fr; gap: 1rem; }
  .cardx { position: relative; border-radius: 1.6rem; cursor: pointer; perspective: 60rem; }
  .back, .face { position: absolute; inset: 0; border-radius: 1.6rem; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; transition: transform 0.35s; box-shadow: var(--shadow); }
  .back { background: linear-gradient(135deg, #b38cff, #ff8cc6); color: #fff; font-size: 4rem; font-family: var(--title); font-weight: 800; }
  .face { background: #fff; transform: rotateY(180deg); }
  .cardx.open .back { transform: rotateY(180deg); }
  .cardx.open .face { transform: rotateY(360deg); }
  .cardx.done .face { background: #dff6e8; }
  .cardx.cur.t { outline: 0.5rem solid var(--blue); outline-offset: 0.25rem; }
  .cardx.cur.m { outline: 0.5rem solid var(--pink); outline-offset: 0.25rem; }
  .wd { font-size: 3.6rem; }
</style>
