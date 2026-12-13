<template>
  <div class="spell" :class="{ two: players.length > 1 }">
    <section v-for="p in players" :key="p" class="lane card" :class="[p === 'tin' ? 't' : 'm', { won: winner === p }]">
      <div class="head">
        <div v-if="variant === 'monster'" class="monster" :class="{ chomp: chomp[p], sad: sad[p], happy: winner === p }">
          <span class="eye l" /><span class="eye r" />
          <span class="mouth" />
        </div>
        <Pic v-else :word="word" :emoji="emoji" size="9rem" class="pic" />
        <button type="button" class="ear" @click="sayWord">🔊</button>
      </div>
      <div class="slots">
        <span v-for="(ch, k) in word.split('')" :key="k" class="slot title" :class="{ fill: k < got[p] }">{{ k < got[p] ? ch : '' }}</span>
      </div>
      <div class="tiles">
        <span
          v-for="(t, k) in tiles[p]"
          :key="t.id"
          class="tile title"
          :class="{ cur: cur[p] === k && !done, used: t.used, bad: t.bad }"
          @click="feed(p, k)"
        >{{ t.ch }}</span>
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

  const ROUNDS = 8;
  let uid = 0;

  export default {
    name: 'SpellGame',
    components: { Pic },
    props: { players: { type: Array, required: true }, variant: { type: String, default: 'monster' } },
    emits: ['point', 'done', 'progress'],
    data() {
      // độ khó tăng dần: từ 3 chữ trước, rồi 4, rồi 5 (Ghép chữ)
      const uniq = WORDS.filter((w) => new Set(w).size === w.length);
      const by = (n) => sample(uniq.filter((w) => w.length === n), 8);
      const max = this.variant === 'build' ? 5 : 4;
      const words = [...by(3).slice(0, 3), ...by(4).slice(0, max === 5 ? 3 : 5), ...(max === 5 ? by(5).slice(0, 2) : [])].slice(0, ROUNDS);
      return { words, i: 0, word: words[0], tiles: { tin: [], mia: [] }, cur: { tin: 0, mia: 0 }, got: { tin: 0, mia: 0 }, chomp: { tin: false, mia: false }, sad: { tin: false, mia: false }, winner: null, done: true };
    },
    computed: {
      emoji() {
        return picOf(this.word);
      },
    },
    mounted() {
      this.$emit('progress', 'Từ 1 / ' + this.words.length);
      this.setup();
    },
    beforeUnmount() {
      clearTimeout(this.timer);
    },
    methods: {
      begin() {
        this.done = false;
        this.sayWord();
      },
      setup() {
        this.word = this.words[this.i];
        const extra = this.variant === 'build' ? [] : otherLetters(this.word, this.word.length >= 4 ? 3 : 2);
        const base = shuffle([...this.word.split(''), ...extra]);
        this.players.forEach((p) => {
          this.tiles[p] = base.map((ch) => ({ id: ++uid, ch, used: false, bad: false }));
          this.cur[p] = 0;
          this.got[p] = 0;
        });
        this.winner = null;
      },
      sayWord() {
        Speech.say([en(this.word)]);
      },
      press(who, a) {
        if (a === 'up') return this.sayWord();
        if (this.done) return;
        const list = this.tiles[who];
        const step = (d) => {
          let k = this.cur[who];
          for (let n = 0; n < list.length; n++) {
            k = (k + d + list.length) % list.length;
            if (!list[k].used) break;
          }
          this.cur[who] = k;
        };
        if (a === 'left') step(-1);
        else if (a === 'right') step(1);
        else if (a === 'ok') this.feed(who, this.cur[who]);
      },
      feed(who, k) {
        if (this.done) return;
        const t = this.tiles[who][k];
        if (!t || t.used) return;
        const need = this.word[this.got[who]];
        if (t.ch === need) {
          t.used = true;
          this.got[who]++;
          this.chomp[who] = true;
          setTimeout(() => (this.chomp[who] = false), 350);
          const s = soundOf(t.ch);
          if (s) Speech.say([s]);
          sfx.tap();
          if (this.got[who] === this.word.length) return this.win(who);
          // ô chọn sang chữ còn lại gần nhất
          const list = this.tiles[who];
          if (list[this.cur[who]].used) {
            const free = list.map((x, j) => (x.used ? -1 : j)).filter((j) => j >= 0);
            this.cur[who] = free.reduce((b, j) => (Math.abs(j - k) < Math.abs(b - k) ? j : b), free[0]);
          }
        } else {
          t.bad = true;
          this.sad[who] = true;
          sfx.bad();
          setTimeout(() => {
            t.bad = false;
            this.sad[who] = false;
          }, 600);
        }
      },
      win(who) {
        this.done = true;
        this.winner = who;
        this.$emit('point', who);
        sfx.ok();
        Speech.say([en(this.word), ...(this.players.length > 1 ? [vi((who === 'tin' ? 'Tin Tin' : 'Mia') + ' được 1 điểm!')] : [])]).then(() => {
          this.timer = setTimeout(() => {
            this.i++;
            if (this.i >= this.words.length) return this.$emit('done');
            this.$emit('progress', 'Từ ' + (this.i + 1) + ' / ' + this.words.length);
            this.setup();
            this.begin();
          }, 700);
        });
      },
    },
  };
</script>
<style scoped>
  .spell { display: flex; gap: 1.2rem; }
  .lane { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-around; padding: 1rem; border: 0.35rem solid transparent; }
  .lane.t { border-color: #9ed0ff; }
  .lane.m { border-color: #ffb8d6; }
  .lane.won { background: #e9fbf0; }
  .head { display: flex; align-items: center; gap: 1.2rem; }
  .ear { width: 4.4rem; height: 4.4rem; border-radius: 50%; border: 0.3rem solid #fff; background: var(--blue); font-size: 1.8rem; }
  .monster { position: relative; width: 11rem; height: 10rem; border-radius: 50% 50% 42% 42%; background: radial-gradient(circle at 35% 30%, #a8f0c8, #5dd39e 60%, #33a874); box-shadow: var(--shadow); transition: transform 0.15s; }
  .monster.happy { transform: scale(1.1) rotate(-4deg); }
  .monster.sad { animation: shake 0.3s 2; }
  .eye { position: absolute; top: 2.2rem; width: 2.6rem; height: 2.6rem; border-radius: 50%; background: #fff; box-shadow: inset 0.6rem 0.4rem 0 0.35rem #2b2140; }
  .eye.l { left: 2.4rem; }
  .eye.r { right: 2.4rem; }
  .mouth { position: absolute; left: 50%; bottom: 1.6rem; width: 5rem; height: 1.6rem; transform: translateX(-50%); border-radius: 0 0 3rem 3rem; background: #6b1d3a; transition: height 0.15s; }
  .monster.chomp .mouth { height: 3.8rem; }
  .slots { display: flex; gap: 0.6rem; }
  .slot { width: 4.6rem; height: 5.4rem; border-bottom: 0.5rem solid #cdbfe6; display: flex; align-items: flex-end; justify-content: center; font-size: 4rem; color: var(--ink); }
  .slot.fill { border-color: var(--green); }
  .tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.8rem; }
  .tile { width: 5.4rem; height: 5.4rem; border-radius: 1.3rem; background: #fff7d6; box-shadow: 0 0.35rem 0 #e8c95a; display: flex; align-items: center; justify-content: center; font-size: 3.4rem; cursor: pointer; transition: transform 0.1s; }
  .tile.used { visibility: hidden; }
  .tile.bad { background: #ffe1e1; box-shadow: 0 0.35rem 0 #ff8a8a; }
  .t .tile.cur { outline: 0.45rem solid var(--blue); outline-offset: 0.2rem; transform: scale(1.1); }
  .m .tile.cur { outline: 0.45rem solid var(--pink); outline-offset: 0.2rem; transform: scale(1.1); }
  .spell:not(.two) .lane { max-width: 60rem; margin: 0 auto; }
  @keyframes shake { 25% { transform: translateX(-0.6rem); } 75% { transform: translateX(0.6rem); } }
</style>
