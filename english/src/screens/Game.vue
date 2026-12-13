<template>
  <div class="screen game" :class="'g-' + kind">
    <header class="top">
      <div v-for="p in players" :key="p" class="side" :class="[p === 'tin' ? 't' : 'm', { lead: players.length > 1 && score[p] > score[other(p)], turn: turnOf === p }]">
        <img :src="'img/' + p + '/cheer.webp'" alt="" />
        <span class="title nm">{{ NAME[p] }}</span>
        <span class="title pts">{{ score[p] }}</span>
        <span v-if="players.length > 1" class="pad">{{ seats[p] ? '🎮' : '🎮 chưa có' }}</span>
      </div>
      <div class="mid card">
        <span class="title">{{ info.icon }} {{ info.name }}</span>
        <span class="stg">{{ progress }}</span>
      </div>
    </header>

    <div v-if="!ready" class="lobby">
      <div class="card lob">
        <p class="title">Nhận tay cầm</p>
        <div class="slots">
          <div v-for="p in ['tin', 'mia']" :key="p" class="slot" :class="[p === 'tin' ? 't' : 'm', { ok: seats[p] }]">
            <img :src="'img/' + p + '/cheer.webp'" alt="" />
            <span class="title">{{ NAME[p] }}</span>
            <span>{{ seats[p] ? '✓ Đã nhận tay cầm' : p === 'tin' || seats.tin ? NAME[p] + ' bấm một nút trên tay cầm của mình' : 'Chờ Tin bấm trước' }}</span>
          </div>
        </div>
        <p class="small">Cần / D-pad di chuyển · A chọn · Y chơi lại · X thoát</p>
      </div>
    </div>

    <component :is="comp" v-else-if="!over" ref="g" :key="round" :players="players" :turn="turnOf" :variant="kind" class="play" @point="point" @turn="(w) => (turnOf = w)" @progress="(t) => (progress = t)" @done="finish" />

    <div v-else class="end">
      <div class="card win">
        <div class="both">
          <img v-for="p in winners" :key="p" :src="'img/' + p + '/cheer.webp'" alt="" class="wimg" />
        </div>
        <p class="title big">{{ endText }}</p>
        <p class="title sc">
          <template v-for="(p, k) in players" :key="p"><span v-if="k" class="dash"> – </span><span :class="p === 'tin' ? 't' : 'm'">{{ NAME[p] }} {{ score[p] }}</span></template>
        </p>
        <div class="btns">
          <button type="button" class="btn primary again" @click="restart">Chơi lại ▶</button>
          <button type="button" class="btn white" @click="exit">Trò khác</button>
        </div>
      </div>
    </div>
    <p v-if="!over" class="hint pill foot">{{ hint }}</p>
  </div>
</template>
<script>
  import { Capacitor } from '@capacitor/core';
  import { GAMES, INTRO } from '../lib/games.js';
  import { listenPads, seats } from '../lib/duelPads.js';
  import { state } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';
  import RainGame from '../games/RainGame.vue';
  import SpellGame from '../games/SpellGame.vue';
  import MissingGame from '../games/MissingGame.vue';
  import MemoryGame from '../games/MemoryGame.vue';

  const NAME = { tin: 'Tin', mia: 'Mia' };
  const COMP = { rain: RainGame, monster: SpellGame, build: SpellGame, missing: MissingGame, memory: MemoryGame };
  const REMOTE = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok' };

  export default {
    name: 'Game',
    props: { id: { type: String, default: 'rain-1' } },
    emits: ['go'],
    data() {
      const [kind, n] = this.id.split('-');
      const two = n === '2';
      const solo = state.current === 'mia' ? 'mia' : 'tin';
      return {
        NAME,
        kind: COMP[kind] ? kind : 'rain',
        players: two ? ['tin', 'mia'] : [solo],
        seats,
        score: { tin: 0, mia: 0 },
        over: false,
        round: 0,
        turnOf: null,
        progress: '',
      };
    },
    computed: {
      info() {
        return GAMES.find((g) => g.id === this.kind);
      },
      comp() {
        return COMP[this.kind];
      },
      two() {
        return this.players.length > 1;
      },
      ready() {
        return !this.two || !!(this.seats.tin && this.seats.mia);
      },
      winners() {
        if (!this.two) return this.players;
        const { tin, mia } = this.score;
        return tin === mia ? ['tin', 'mia'] : [tin > mia ? 'tin' : 'mia'];
      },
      endText() {
        if (!this.two) return 'Giỏi lắm!';
        const { tin, mia } = this.score;
        return tin === mia ? 'Hòa rồi! Cả hai đều giỏi!' : (tin > mia ? 'Tin Tin' : 'Mia') + ' thắng rồi!';
      },
      hint() {
        return this.two ? 'Cần / D-pad di chuyển · A chọn · Y chơi lại · X thoát' : 'Mũi tên / cần di chuyển · OK / A chọn · Back thoát';
      },
    },
    mounted() {
      window.__tvNavOff = true;
      this.stopPads = listenPads(this.onPad);
      window.__esGame = this; // cho kiểm thử tự động
      // 1 bạn trên TV: remote cũng điều khiển (remote không phải tay cầm nên không qua PadPlugin)
      if (!this.two && Capacitor.isNativePlatform()) window.addEventListener('keydown', this.onRemote, true);
      window.addEventListener('keydown', this.onKey, true);
      if (this.ready) this.intro();
      else Speech.say([vi('Tin bấm một phím trên tay cầm của mình. Sau đó tới Mia.')]);
    },
    beforeUnmount() {
      window.__tvNavOff = false;
      if (this.stopPads) this.stopPads();
      window.removeEventListener('keydown', this.onRemote, true);
      window.removeEventListener('keydown', this.onKey, true);
    },
    methods: {
      other(p) {
        return p === 'tin' ? 'mia' : 'tin';
      },
      intro() {
        Speech.say([vi(INTRO[this.kind])]).then(() => this.$refs.g && this.$refs.g.begin && this.$refs.g.begin());
      },
      onRemote(e) {
        const a = REMOTE[e.key];
        if (!a) return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) this.onPad('remote', a);
      },
      onKey(e) {
        if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') {
          e.preventDefault();
          e.stopPropagation();
          this.exit();
        }
      },
      onPad(source, a) {
        if (a === 'exit') return this.exit();
        if (a === 'reset') return this.ready && this.restart();
        let who;
        if (!this.two) who = this.players[0];
        else {
          if (!this.seats.tin) {
            if (['up', 'down', 'left', 'right'].includes(a)) return;
            this.seats.tin = source;
            sfx.ok();
            Speech.say([vi('Tin Tin đã sẵn sàng.')]);
            return;
          }
          if (!this.seats.mia) {
            if (source === this.seats.tin || ['up', 'down', 'left', 'right'].includes(a)) return;
            this.seats.mia = source;
            sfx.ok();
            return this.$nextTick(() => this.intro());
          }
          who = source === this.seats.tin ? 'tin' : source === this.seats.mia ? 'mia' : null;
        }
        if (!who) return;
        if (this.over) {
          if (a === 'ok') this.restart();
          return;
        }
        if (this.$refs.g && this.$refs.g.press) this.$refs.g.press(who, a);
      },
      point(who) {
        this.score[who]++;
      },
      finish() {
        this.over = true;
        window.__tvNavOff = false;
        sfx.star();
        Speech.say([vi(this.endText)]);
        this.$nextTick(() => {
          const b = this.$el.querySelector('.again');
          if (b) {
            document.documentElement.classList.add('tv-nav');
            b.focus();
          }
        });
      },
      restart() {
        Speech.stop();
        this.score = { tin: 0, mia: 0 };
        this.over = false;
        this.turnOf = null;
        this.round++;
        window.__tvNavOff = true;
        this.$nextTick(() => this.intro());
      },
      exit() {
        this.$emit('go', 'games', true);
      },
    },
  };
</script>
<style scoped>
  .game { gap: 0.9rem; }
  .top { display: flex; align-items: center; gap: 1rem; }
  .side { display: flex; align-items: center; gap: 0.8rem; flex: 1; padding: 0.3rem 1.2rem; border-radius: 999px; background: #fff; box-shadow: var(--shadow); border: 0.3rem solid transparent; }
  .side img { height: 3.4rem; width: 3.4rem; object-fit: cover; object-position: top; border-radius: 50%; }
  .side.t { border-color: #9ed0ff; }
  .side.m { border-color: #ffb8d6; order: 3; flex-direction: row-reverse; }
  .side.lead.t, .side.turn.t { background: #e3f2ff; }
  .side.lead.m, .side.turn.m { background: #ffe6f1; }
  .side.turn { box-shadow: 0 0 0 0.4rem var(--sun), var(--shadow); }
  .nm { font-size: 1.7rem; }
  .pts { font-size: 2.6rem; min-width: 2.4rem; text-align: center; }
  .side.t .nm, .side.t .pts { color: var(--blue); }
  .side.m .nm, .side.m .pts { color: var(--pink); }
  .pad { font-size: 0.95rem; font-weight: 700; color: var(--soft); }
  .mid { order: 2; display: flex; flex-direction: column; align-items: center; padding: 0.4rem 1.6rem; border-radius: 1.4rem; }
  .mid .title { font-size: 1.5rem; }
  .stg { font-size: 0.95rem; font-weight: 700; color: var(--soft); min-height: 1.2rem; }
  .play { flex-grow: 1; min-height: 0; }
  .lobby, .end { flex-grow: 1; display: flex; align-items: center; justify-content: center; }
  .lob { padding: 1.4rem 2.4rem; border-radius: 2.4rem; display: flex; flex-direction: column; align-items: center; gap: 0.8rem; }
  .lob > .title { font-size: 2.4rem; margin: 0; }
  .slots { display: flex; gap: 2rem; }
  .slot { width: 20rem; border-radius: 1.8rem; padding: 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.3rem; border: 0.35rem dashed #d9cdee; font-weight: 700; color: var(--soft); text-align: center; }
  .slot img { height: 9rem; }
  .slot .title { font-size: 2rem; color: var(--ink); }
  .slot.ok.t { border: 0.35rem solid var(--blue); background: #e3f2ff; color: var(--blue); }
  .slot.ok.m { border: 0.35rem solid var(--pink); background: #ffe6f1; color: var(--pink); }
  .small { font-size: 1rem; color: var(--soft); margin: 0; }
  .win { display: flex; flex-direction: column; align-items: center; gap: 0.6rem; padding: 1.6rem 3rem; border-radius: 2.4rem; }
  .both { display: flex; }
  .wimg { height: 14rem; }
  .big { font-size: 3rem; margin: 0; }
  .sc { font-size: 2.2rem; margin: 0; }
  .sc .t { color: var(--blue); }
  .sc .m { color: var(--pink); }
  .btns { display: flex; gap: 1rem; }
  .foot { margin: 0; align-self: center; font-size: 1rem; }
</style>
