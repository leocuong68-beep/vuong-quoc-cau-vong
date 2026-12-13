<template>
  <div class="rain card">
    <button type="button" class="ear" :class="{ hot: anyUp }" @click="sayTarget">🔊 <span>Nghe lại (gạt lên)</span></button>
    <div class="field">
      <div v-for="(d, k) in drops" :key="d.key" class="drop" :class="{ boom: d.boom, miss: d.miss }" :style="{ left: colX(d.col), top: d.y + '%' }">
        <span class="title">{{ d.ch }}</span>
      </div>
      <div v-for="p in players" :key="p" class="gun" :class="[p === 'tin' ? 't' : 'm', { stun: stun[p] }]" :style="{ left: gunX(p) }">
        <span class="beam" v-if="shot[p]" />
        <span class="tank">{{ p === 'tin' ? 'Tin' : 'Mia' }}</span>
      </div>
      <div v-if="reveal" class="reveal title">{{ reveal }}</div>
    </div>
  </div>
</template>
<script>
  import { AZ, sample } from '../lib/games.js';
  import { Speech, en, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';

  const COLS = 6;
  const ROUNDS = 10;
  let uid = 0;

  export default {
    name: 'RainGame',
    props: { players: { type: Array, required: true } },
    emits: ['point', 'done', 'progress'],
    data() {
      return { targets: sample(AZ, ROUNDS), i: 0, drops: [], pos: { tin: 1, mia: 4 }, stun: { tin: false, mia: false }, shot: { tin: false, mia: false }, live: false, reveal: '', anyUp: false };
    },
    computed: {
      target() {
        return this.targets[this.i];
      },
    },
    mounted() {
      if (this.players.length === 1) this.pos[this.players[0]] = 2;
      this.$emit('progress', 'Lượt 1 / ' + ROUNDS);
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    },
    beforeUnmount() {
      cancelAnimationFrame(this.raf);
      clearTimeout(this.timer);
    },
    methods: {
      colX(c) {
        return ((c + 0.5) * 100) / COLS + '%';
      },
      gunX(p) {
        const both = this.players.length > 1 && this.pos.tin === this.pos.mia;
        return `calc(${this.colX(this.pos[p])} + ${both ? (p === 'tin' ? '-2.6rem' : '2.6rem') : '0rem'})`;
      },
      begin() {
        this.newRound();
      },
      newRound() {
        if (this.i >= ROUNDS) return this.$emit('done');
        this.$emit('progress', 'Lượt ' + (this.i + 1) + ' / ' + ROUNDS);
        this.reveal = '';
        // độ khó tăng dần: rơi nhanh hơn theo lượt
        this.speed = 9 + this.i * 1.3; // % chiều cao mỗi giây
        const cols = sample([...Array(COLS).keys()], COLS);
        const others = sample(AZ.filter((l) => l !== this.target), COLS - 1);
        this.drops = cols.map((col, k) => ({ key: ++uid, col, ch: k === 0 ? this.target : others[k - 1], y: -12 - Math.random() * 40, boom: false, miss: false }));
        this.live = true;
        this.sayTarget();
      },
      sayTarget() {
        if (this.target) Speech.say([en(this.target.toUpperCase(), true)]);
      },
      tick(now) {
        const dt = Math.min(0.1, (now - this.last) / 1000);
        this.last = now;
        if (this.live) {
          this.drops.forEach((d) => {
            if (d.boom || d.miss) return;
            d.y += this.speed * dt;
            if (d.y > 82) {
              // chạm đất: chữ khác rơi lại từ trên (chữ đúng luôn còn trên màn)
              d.y = -14 - Math.random() * 20;
              if (d.ch !== this.target) d.ch = sample(AZ.filter((l) => l !== this.target && !this.drops.some((x) => x.ch === l)), 1)[0];
              d.key = ++uid;
            }
          });
        }
        this.raf = requestAnimationFrame(this.tick);
      },
      press(who, a) {
        if (a === 'up') {
          this.anyUp = true;
          setTimeout(() => (this.anyUp = false), 300);
          return this.sayTarget();
        }
        if (!this.live || this.stun[who]) return;
        if (a === 'left') this.pos[who] = Math.max(0, this.pos[who] - 1);
        else if (a === 'right') this.pos[who] = Math.min(COLS - 1, this.pos[who] + 1);
        else if (a === 'ok') this.fire(who);
      },
      fire(who) {
        this.shot[who] = true;
        setTimeout(() => (this.shot[who] = false), 180);
        const d = this.drops.filter((x) => x.col === this.pos[who] && !x.boom && !x.miss && x.y > -4).sort((a, b) => b.y - a.y)[0];
        if (!d) return sfx.tap();
        if (d.ch === this.target) {
          d.boom = true;
          this.live = false;
          sfx.ok();
          this.$emit('point', who);
          Speech.say([en(d.ch.toUpperCase(), true), ...(this.players.length > 1 ? [vi((who === 'tin' ? 'Tin Tin' : 'Mia') + ' được 1 điểm!')] : [])]);
          this.next(1500);
        } else {
          d.miss = true;
          sfx.bad();
          Speech.say([en(d.ch.toUpperCase(), true)]);
          this.stun[who] = true;
          setTimeout(() => {
            this.stun[who] = false;
            d.miss = false;
            d.y = -16;
            d.key = ++uid;
          }, 1200);
        }
      },
      next(ms) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          this.i++;
          this.newRound();
        }, ms);
      },
    },
  };
</script>
<style scoped>
  .rain { position: relative; display: flex; flex-direction: column; padding: 0.8rem; background: linear-gradient(#e6f4ff, #fff6fb); }
  .ear { align-self: center; border: none; border-radius: 999px; background: var(--blue); color: #fff; font-family: var(--title); font-weight: 800; font-size: 1.6rem; padding: 0.4rem 1.4rem; }
  .ear span { font-size: 1rem; opacity: 0.9; }
  .ear.hot { transform: scale(1.08); background: var(--sun); color: var(--ink); }
  .field { position: relative; flex-grow: 1; overflow: hidden; }
  .drop { position: absolute; transform: translateX(-50%); width: 6.4rem; height: 6.4rem; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #fff; box-shadow: var(--shadow); display: flex; align-items: center; justify-content: center; border: 0.3rem solid #bfe0ff; }
  .drop .title { font-size: 4rem; color: var(--ink); }
  .drop.boom { background: #dff6e8; border-color: var(--green); transform: translateX(-50%) scale(1.35); transition: transform 0.2s; }
  .drop.miss { background: #ffe1e1; border-color: #ff8a8a; }
  .gun { position: absolute; bottom: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; transition: left 0.12s; }
  .tank { width: 5rem; height: 3.2rem; border-radius: 1.6rem 1.6rem 0.6rem 0.6rem; color: #fff; font-weight: 900; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
  .gun.t .tank { background: var(--blue); }
  .gun.m .tank { background: var(--pink); }
  .gun.stun { opacity: 0.4; }
  .beam { position: absolute; bottom: 3rem; width: 0.6rem; height: 80vh; border-radius: 0.3rem; background: linear-gradient(transparent, #ffd84d); }
  .reveal { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 8rem; }
</style>
