<template>
  <div class="screen wallet">
    <section class="left">
      <header class="top">
        <button type="button" class="round" aria-label="Quay lại" @click="$emit('back')">◀</button>
        <h1 class="title pill head">Ví sao của {{ c.kidName }}</h1>
      </header>
      <div class="card total">
        <div class="row"><Star size="4.4rem" /><span class="title n">{{ w.stars }}</span><span class="title u">sao</span></div>
        <span class="title eur">= {{ money }}</span>
        <span class="rule">1 sao = 1 cent · 10 sao = 10 cent · 100 sao = 1 €</span>
      </div>
      <div class="guide">
        <Kid :mood="w.stars >= GIFT_AT ? 'wow' : 'cheer'" class="kidimg" />
        <div class="bubble" v-html="talk" />
      </div>
    </section>
    <section class="right">
      <div class="card road">
        <span class="k">ĐƯỜNG ĐẾN MÓN QUÀ</span>
        <div class="track"><i :style="{ width: pct + '%' }" /><b /></div>
        <div class="ticks"><span>0</span><span class="mid">100 sao · 1 €</span><span class="end">200 sao · 2 € 🎁</span></div>
        <div class="marks">
          <span v-for="m in marks" :key="m.at" :class="{ on: w.stars >= m.at }">{{ m.t }}{{ w.stars >= m.at ? ' ✓' : '' }}</span>
        </div>
      </div>
      <div class="choose">
        <button type="button" class="opt card" :class="{ off: w.stars < GIFT_AT }" :disabled="w.stars < GIFT_AT" @click="pad = true">
          <img src="img/thing/pony.webp" alt="" /><span><b class="title">Chọn quà</b><i>{{ w.stars >= GIFT_AT ? 'Ba mẹ nhập mã để đổi 200 sao' : 'Mở khi đủ 2 €' }}</i></span>
        </button>
        <button type="button" class="opt card choice" @click="$emit('go', 'home', true)">
          <img src="img/thing/crown.webp" alt="" /><span><b class="title">Để dành tiếp</b><i>Sao giữ nguyên trong ví</i></span>
        </button>
      </div>
      <div class="card log">
        <span class="k">SAO MỚI NHẬN</span>
        <div v-for="(g, k) in p.log.slice(0, 5)" :key="k" class="lg">
          <span class="ln">{{ g.lesson }}</span><span class="lnote">{{ g.note }}</span><b class="title" :class="{ zero: g.plus <= 0 }">{{ g.plus > 0 ? '+' : '' }}{{ g.plus }}</b>
        </div>
        <span v-if="!p.log.length" class="lnote">Chưa có sao. Học bài đầu tiên nhé!</span>
      </div>
    </section>
    <ParentPad v-if="pad" title="Đổi quà 2 €" sub="Ba mẹ nhập mã để trừ 200 sao và tặng quà cho bé." @ok="redeem" @close="pad = false" />
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import Star from '../components/Star.vue';
  import ParentPad from '../components/ParentPad.vue';
  import { character, profile, wallet, euro, GIFT_AT, redeemGift } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';
  export default {
    name: 'Wallet',
    components: { Kid, Star, ParentPad },
    emits: ['go', 'back'],
    data() {
      return { GIFT_AT, pad: false, marks: [10, 50, 100, 150, 200].map((at) => ({ at, t: at + ' sao · ' + euro(at) })) };
    },
    computed: {
      c() {
        return character();
      },
      p() {
        return profile();
      },
      w() {
        return wallet();
      },
      money() {
        return euro(this.w.stars);
      },
      pct() {
        return Math.min(100, (this.w.stars / GIFT_AT) * 100);
      },
      talk() {
        return this.w.stars >= GIFT_AT ? 'Đủ <b>2 €</b> rồi! Chọn quà hay để dành tiếp?' : 'Còn <b>' + (GIFT_AT - this.w.stars) + ' sao</b> nữa là đủ 2 € để chọn quà!';
      },
    },
    mounted() {
      Speech.say([vi(this.w.stars >= GIFT_AT ? 'Đủ 2 euro rồi! Chọn quà hay để dành tiếp?' : 'Học thêm bài nữa để đủ 2 euro chọn quà nhé!')]);
    },
    methods: {
      redeem() {
        this.pad = false;
        if (redeemGift('Quà 2 €')) {
          sfx.star();
          Speech.say([vi('Chúc mừng! Ba mẹ sẽ tặng quà cho con.')]);
        }
      },
    },
  };
</script>
<style scoped>
  .wallet { flex-direction: row; gap: 1.75rem; }
  .left { width: 29rem; flex-shrink: 0; display: flex; flex-direction: column; gap: 1rem; }
  .top { display: flex; align-items: center; gap: 0.9rem; }
  .head { margin: 0; font-size: 2.1rem; padding: 0.1rem 1.4rem; }
  .total { padding: 1.4rem 1.6rem; display: flex; flex-direction: column; align-items: center; }
  .row { display: flex; align-items: center; gap: 0.6rem; }
  .n { font-size: 5.2rem; line-height: 1; }
  .u { font-size: 1.9rem; color: var(--muted); }
  .eur { font-size: 2.75rem; color: #1f9d5c; }
  .rule { font-size: 1rem; color: var(--soft); }
  .guide { display: flex; align-items: flex-end; gap: 0.4rem; margin-top: auto; }
  .kidimg { height: 14rem; margin-bottom: -1.9rem; }
  .guide .bubble { margin-bottom: 2.5rem; }
  .right { flex-grow: 1; display: flex; flex-direction: column; gap: 1.1rem; }
  .road { padding: 1.4rem 1.75rem; display: flex; flex-direction: column; gap: 0.9rem; }
  .k { font-size: 1rem; font-weight: 700; letter-spacing: 0.12rem; color: var(--muted); }
  .track { position: relative; height: 2.1rem; border-radius: 1.05rem; background: var(--line); }
  .track i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 1.05rem; background: linear-gradient(90deg, #ffc93c, #ff9f43, #ff5fa2); }
  .track b { position: absolute; left: 50%; top: -0.4rem; bottom: -0.4rem; width: 0.25rem; background: #fff; }
  .ticks { display: flex; justify-content: space-between; font-size: 1.05rem; font-weight: 700; color: var(--soft); }
  .ticks .end { color: var(--pink-d); }
  .marks { display: flex; gap: 0.6rem; flex-wrap: wrap; }
  .marks span { font-size: 1rem; font-weight: 700; padding: 0.35rem 0.9rem; border-radius: 999px; background: #ede3f7; color: var(--soft); }
  .marks .on { background: #dff6e8; color: #1f7a4a; }
  .choose { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; }
  .opt { border: none; padding: 1.1rem; display: flex; align-items: center; gap: 0.9rem; text-align: left; }
  .opt.off { opacity: 0.55; }
  .opt img { width: 5rem; height: 5rem; object-fit: contain; }
  .opt span { display: flex; flex-direction: column; }
  .opt b { font-size: 1.75rem; }
  .opt i { font-style: normal; font-size: 0.95rem; }
  .log { border-radius: 1.9rem; padding: 1rem 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; flex-grow: 1; }
  .lg { display: flex; align-items: center; gap: 0.75rem; font-size: 1.1rem; }
  .ln { flex-grow: 1; font-weight: 600; }
  .lnote { color: var(--soft); }
  .lg b { width: 4rem; text-align: right; font-size: 1.5rem; color: #1f9d5c; }
  .lg b.zero { color: #b9a8d0; }
  html.portrait .wallet { flex-direction: column; }
  html.portrait .left { width: auto; }
  html.portrait .choose { grid-template-columns: 1fr; }
</style>
