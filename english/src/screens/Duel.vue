<template>
  <div class="screen duel">
    <header class="top">
      <div class="side t" :class="{ lead: score.tin > score.mia }">
        <img src="img/tin/cheer.webp" alt="" />
        <span class="title nm">Tin</span>
        <span class="title pts">{{ score.tin }}</span>
        <span class="pad">{{ padLabel('tin') }}</span>
      </div>
      <div class="mid card">
        <span class="title">Câu {{ Math.min(i + 1, qs.length) }} / {{ qs.length }}</span>
        <span class="stg">Chặng {{ n }} · {{ stageName }}</span>
      </div>
      <div class="side m" :class="{ lead: score.mia > score.tin }">
        <span class="pad">{{ padLabel('mia') }}</span>
        <span class="title pts">{{ score.mia }}</span>
        <span class="title nm">Mia</span>
        <img src="img/mia/cheer.webp" alt="" />
      </div>
    </header>

    <template v-if="!over && q">
      <div class="ask">
        <div class="bubble">{{ q.ask.vi }}</div>
        <button v-if="q.target" type="button" class="speaker" aria-label="Nghe lại" @click="sayTarget">🔊</button>
      </div>
      <main class="body" :key="i">
        <section v-if="q.show.kind !== 'listen'" class="showbox card pop">
          <Pic v-if="q.show.kind === 'emoji'" :word="q.show.sub || q.word || ''" :emoji="q.show.value" size="10rem" />
          <span v-else-if="q.show.kind === 'big'" class="letter-tile showbig">{{ q.show.value }}</span>
          <span v-else class="title showtext" :class="{ long: (q.show.value || '').length > 14 }">{{ q.show.value }}</span>
        </section>
        <section class="choices" :style="{ gridTemplateColumns: 'repeat(' + cols + ', minmax(0, 1fr))' }">
          <div
            v-for="(c, k) in q.choices"
            :key="k"
            class="opt card"
            :class="{ right: (winner || bothOut) && c.correct, 'wr-t': wrong.tin === k, 'wr-m': wrong.mia === k, 'cur-t': cur.tin === k && !out.tin && !done, 'cur-m': cur.mia === k && !out.mia && !done }"
            @click="pickWith(clickAs, k)"
          >
            <Pic v-if="q.choiceStyle === 'emoji'" :emoji="c.label" size="7rem" />
            <span v-else class="title lab" :class="{ big: q.choiceStyle === 'big' }">{{ c.label }}</span>
            <span v-if="cur.tin === k && !out.tin && !done" class="tag tt">Tin</span>
            <span v-if="cur.mia === k && !out.mia && !done" class="tag tm">Mia</span>
            <span v-if="winner && c.correct" class="tag plus" :class="winner === 'tin' ? 'tt' : 'tm'">{{ winner === 'tin' ? 'Tin' : 'Mia' }} +1</span>
          </div>
        </section>
      </main>
      <p class="hint pill foot">Tay cầm 1 = Tin, tay cầm 2 = Mia · di chuyển rồi bấm A · bấm chuột: đang chọn cho {{ clickAs === 'tin' ? 'Tin' : 'Mia' }}</p>
    </template>

    <div v-else class="end">
      <div class="win card pop">
        <img v-if="score.tin !== score.mia" :src="score.tin > score.mia ? 'img/tin/cheer.webp' : 'img/mia/cheer.webp'" alt="" class="wimg" />
        <div v-else class="both"><img src="img/tin/cheer.webp" alt="" class="wimg" /><img src="img/mia/cheer.webp" alt="" class="wimg" /></div>
        <p class="title big">{{ endText }}</p>
        <p class="title sc"><span class="t">Tin {{ score.tin }}</span> – <span class="m">{{ score.mia }} Mia</span></p>
        <div class="btns">
          <button type="button" class="btn primary again" @click="restart">Đấu lại ▶</button>
          <button type="button" class="btn white" @click="$emit('go', 'duo', true)">Chọn chặng khác</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import Pic from '../components/Pic.vue';
  import { course } from '../lib/course.js';
  import { recordDuel } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  import { choiceSay } from '../lib/choiceSay.js';
  import { sfx } from '../lib/sfx.js';
  import { indexEmoji } from '../lib/pics.js';
  import VO from '../lib/vo-tieng-anh.json';

  indexEmoji(Object.keys(VO.tu));
  const NAME = { tin: 'Tin Tin', mia: 'Mia' };
  const ROUNDS = 10;
  const shuffle = (a) => {
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    return a;
  };
  // 10 câu chọn đáp án lấy ngẫu nhiên từ mọi bài của chặng (bỏ câu nói / xếp chữ: không thi đua được)
  export const duelQuestions = (stage) => {
    const pool = [];
    stage.lessons.forEach((l) => l.make().forEach((q) => q.choices && q.choices.length >= 2 && !q.kind && pool.push(q)));
    const seen = new Set();
    return shuffle(pool)
      .filter((q) => {
        const key = q.ask.vi + '|' + (q.show.value || '') + '|' + (q.target || []).map((t) => t.text || t.file).join();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, ROUNDS);
  };
  // Phím bàn phím khi không đủ 2 tay cầm: Tin = mũi tên + Enter/OK, Mia = W A S D + Space
  const KEYS = {
    tin: { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Select: 'ok' },
    mia: { w: 'up', s: 'down', a: 'left', d: 'right', ' ': 'ok', f: 'ok' },
  };

  export default {
    name: 'Duel',
    components: { Pic },
    props: { n: { type: Number, default: 1 } },
    emits: ['go', 'back'],
    data() {
      const stage = course()[this.n - 1] || course()[0];
      return {
        stage,
        qs: duelQuestions(stage),
        i: 0,
        score: { tin: 0, mia: 0 },
        cur: { tin: 0, mia: 0 },
        out: { tin: false, mia: false },
        wrong: { tin: -1, mia: -1 },
        winner: null,
        over: false,
        pads: [],
        clickAs: 'tin',
        timer: null,
        raf: 0,
        held: {},
      };
    },
    computed: {
      q() {
        return this.qs[this.i];
      },
      stageName() {
        return this.stage.name;
      },
      cols() {
        const k = this.q ? this.q.choices.length : 2;
        return k <= 4 ? k : 3;
      },
      bothOut() {
        return this.out.tin && this.out.mia;
      },
      done() {
        return !!this.winner || this.bothOut;
      },
      endText() {
        const { tin, mia } = this.score;
        return tin === mia ? 'Hòa rồi! Cả hai đều giỏi!' : (tin > mia ? 'Tin Tin' : 'Mia') + ' thắng rồi!';
      },
    },
    mounted() {
      window.__tvNavOff = true;
      window.addEventListener('keydown', this.onKey, true);
      this.raf = requestAnimationFrame(this.poll);
      this.start();
    },
    beforeUnmount() {
      window.__tvNavOff = false;
      window.removeEventListener('keydown', this.onKey, true);
      cancelAnimationFrame(this.raf);
      clearTimeout(this.timer);
    },
    methods: {
      padLabel(who) {
        const k = who === 'tin' ? 0 : 1;
        if (this.pads.length > k) return '🎮 Tay cầm ' + (k + 1);
        if (who === 'tin') return '⌨ Mũi tên + OK';
        return this.pads.length === 1 ? '⌨ Mũi tên + OK' : '⌨ W A S D + Space';
      },
      start() {
        if (!this.q) return this.finish();
        this.out = { tin: false, mia: false };
        this.wrong = { tin: -1, mia: -1 };
        this.winner = null;
        const last = this.q.choices.length - 1;
        this.cur = { tin: 0, mia: Math.min(last, this.cols - 1) };
        window.__esQ = this.q; // cho kiểm thử tự động
        Speech.say([vi(this.q.ask.vi), ...(this.q.target || [])]);
      },
      sayTarget() {
        Speech.say(this.q.target || []);
      },
      move(who, dir) {
        if (this.over || this.done || this.out[who]) return;
        const total = this.q.choices.length;
        let k = this.cur[who];
        if (dir === 'left') k = k % this.cols === 0 ? k : k - 1;
        if (dir === 'right') k = k % this.cols === this.cols - 1 || k + 1 >= total ? k : k + 1;
        if (dir === 'up') k = k - this.cols >= 0 ? k - this.cols : k;
        if (dir === 'down') k = k + this.cols < total ? k + this.cols : k;
        if (k !== this.cur[who]) sfx.tap && sfx.tap();
        this.cur[who] = k;
      },
      act(who, what) {
        if (this.over) {
          if (what === 'ok') this.restart();
          return;
        }
        if (what === 'ok') this.pickWith(who, this.cur[who]);
        else this.move(who, what);
      },
      pickWith(who, k) {
        if (this.over || this.done || this.out[who] || !this.q) return;
        this.cur[who] = k;
        const c = this.q.choices[k];
        if (c.correct) {
          this.winner = who;
          this.score[who]++;
          sfx.ok();
          Speech.say([...choiceSay(this.q, c), vi(NAME[who] + ' được 1 điểm!')]).then(() => this.later(700));
        } else {
          this.out[who] = true;
          this.wrong[who] = k;
          sfx.bad();
          if (this.bothOut) {
            const right = this.q.choices.find((x) => x.correct);
            Speech.say([vi('Chưa ai đúng. Đáp án là'), ...choiceSay(this.q, right)]).then(() => this.later(1200));
          } else {
            Speech.say(choiceSay(this.q, c));
            this.clickAs = who === 'tin' ? 'mia' : 'tin';
          }
        }
      },
      later(ms) {
        clearTimeout(this.timer);
        const at = this.i;
        this.timer = setTimeout(() => {
          if (this.i !== at || this.over) return;
          this.i++;
          this.start();
        }, ms);
      },
      finish() {
        this.over = true;
        recordDuel(this.score.tin, this.score.mia);
        sfx.ok();
        Speech.say([vi(this.endText)]);
      },
      restart() {
        clearTimeout(this.timer);
        this.qs = duelQuestions(this.stage);
        this.i = 0;
        this.score = { tin: 0, mia: 0 };
        this.over = false;
        this.start();
      },
      whoForKeys(set) {
        // 2 tay cầm: bàn phím không điều khiển ai. 1 tay cầm: tay cầm là Tin, mũi tên/OK là Mia.
        if (this.pads.length >= 2) return null;
        if (this.pads.length === 1) return set === 'tin' ? 'mia' : null;
        return set;
      },
      onKey(e) {
        if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          this.$emit('go', 'duo', true);
          return;
        }
        for (const set of ['tin', 'mia']) {
          const what = KEYS[set][e.key] || KEYS[set][e.key.toLowerCase && e.key.toLowerCase()];
          if (!what) continue;
          e.preventDefault();
          e.stopPropagation();
          const who = this.whoForKeys(set);
          if (who) this.act(who, what);
          return;
        }
      },
      poll(t) {
        const pads = (navigator.getGamepads && [...navigator.getGamepads()].filter((p) => p && p.connected)) || [];
        pads.sort((a, b) => a.index - b.index);
        if (pads.length !== this.pads.length) this.pads = pads.map((p) => p.index);
        pads.slice(0, 2).forEach((p, slot) => {
          const who = slot === 0 ? 'tin' : 'mia';
          const b = (n) => p.buttons[n] && p.buttons[n].pressed;
          const [x = 0, y = 0] = p.axes;
          const now = { up: b(12) || y < -0.6, down: b(13) || y > 0.6, left: b(14) || x < -0.6, right: b(15) || x > 0.6, ok: b(0) };
          for (const [what, on] of Object.entries(now)) {
            const key = who + what;
            const h = this.held[key];
            if (!on) {
              delete this.held[key];
              continue;
            }
            if (!h || (what !== 'ok' && t - h.at > (h.rep ? 180 : 420))) {
              this.held[key] = { at: t, rep: !!h };
              this.act(who, what);
            }
          }
        });
        this.raf = requestAnimationFrame(this.poll);
      },
    },
  };
</script>
<style scoped>
  .duel { gap: 1rem; }
  .top { display: flex; align-items: center; gap: 1rem; }
  .side { display: flex; align-items: center; gap: 0.8rem; flex: 1; padding: 0.3rem 1.2rem; border-radius: 999px; background: #fff; box-shadow: var(--shadow); border: 0.3rem solid transparent; }
  .side.m { justify-content: flex-end; }
  .side img { height: 3.6rem; width: 3.6rem; object-fit: cover; object-position: top; border-radius: 50%; }
  .side.t { border-color: #9ed0ff; }
  .side.m { border-color: #ffb8d6; }
  .side.lead.t { background: #e3f2ff; }
  .side.lead.m { background: #ffe6f1; }
  .nm { font-size: 1.8rem; }
  .pts { font-size: 2.8rem; min-width: 2.4rem; text-align: center; }
  .t .pts, .t.nm, .side.t .nm { color: var(--blue); }
  .m .pts, .side.m .nm { color: var(--pink); }
  .pad { font-size: 0.95rem; font-weight: 700; color: var(--soft); }
  .mid { display: flex; flex-direction: column; align-items: center; padding: 0.4rem 1.6rem; border-radius: 1.4rem; }
  .mid .title { font-size: 1.5rem; }
  .stg { font-size: 0.95rem; font-weight: 700; color: var(--soft); }
  .ask { display: flex; align-items: center; gap: 1rem; }
  .ask .bubble { flex-grow: 1; }
  .speaker { width: 5rem; height: 5rem; border-radius: 50%; border: 0.35rem solid #fff; background: var(--blue); font-size: 2rem; }
  .body { display: flex; gap: 1.4rem; flex-grow: 1; min-height: 0; }
  .showbox { width: 21rem; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1rem; }
  .showbig { width: 11rem; height: 11rem; font-size: 7.5rem; }
  .showtext { font-size: 3.6rem; text-align: center; }
  .showtext.long { font-size: 2.2rem; }
  .choices { flex-grow: 1; display: grid; gap: 1.6rem 1.2rem; align-content: center; grid-auto-rows: minmax(9rem, 13rem); }
  .opt { position: relative; display: flex; align-items: center; justify-content: center; padding: 0.8rem; min-height: 6.5rem; cursor: pointer; transition: transform 0.12s; }
  .opt.cur-t { outline: 0.5rem solid var(--blue); outline-offset: 0.2rem; }
  .opt.cur-m { box-shadow: 0 0 0 0.5rem var(--pink), 0 0 0 1rem rgba(255, 95, 162, 0.25); }
  .opt.cur-t.cur-m { outline-offset: 1rem; }
  .opt.right { background: #dff6e8; outline: 0.45rem solid var(--green); transform: scale(1.04); }
  .opt.wr-t, .opt.wr-m { background: #ffe1e1; opacity: 0.75; }
  .lab { font-size: 2.6rem; }
  .lab.big { font-size: 4.6rem; }
  .tag { position: absolute; top: -0.9rem; padding: 0.1rem 0.8rem; border-radius: 999px; color: #fff; font-weight: 800; font-size: 1rem; }
  .tag.tt { left: 0.8rem; background: var(--blue); }
  .tag.tm { right: 0.8rem; background: var(--pink); }
  .tag.plus { top: auto; bottom: -0.9rem; left: 50%; right: auto; transform: translateX(-50%); font-size: 1.3rem; }
  .foot { margin: 0; align-self: center; font-size: 1rem; }
  .end { flex-grow: 1; display: flex; align-items: center; justify-content: center; }
  .win { display: flex; flex-direction: column; align-items: center; gap: 0.6rem; padding: 1.6rem 3rem; border-radius: 2.4rem; }
  .wimg { height: 14rem; }
  .both { display: flex; }
  .big { font-size: 3rem; margin: 0; }
  .sc { font-size: 2.2rem; margin: 0; }
  .sc .t { color: var(--blue); }
  .sc .m { color: var(--pink); }
  .btns { display: flex; gap: 1rem; }
  html.portrait .body { flex-direction: column; }
  html.portrait .showbox { width: auto; }
  html.portrait .side img, html.portrait .pad { display: none; }
</style>
