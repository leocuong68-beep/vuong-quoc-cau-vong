<template>
  <div class="screen duel">
    <header class="top">
      <div class="side t" :class="{ lead: score.tin > score.mia }">
        <img src="img/tin/cheer.webp" alt="" />
        <span class="title nm">Tin</span>
        <span class="title pts">{{ score.tin }}</span>
        <span class="pad">{{ seats.tin ? '🎮 đã nhận' : '🎮 chưa có' }}</span>
      </div>
      <div class="mid card">
        <span class="title">Câu {{ Math.min(i + 1, qs.length) }} / {{ qs.length }}</span>
        <span class="stg">Chặng {{ n }} · {{ stageName }}</span>
      </div>
      <div class="side m" :class="{ lead: score.mia > score.tin }">
        <span class="pad">{{ seats.mia ? '🎮 đã nhận' : '🎮 chưa có' }}</span>
        <span class="title pts">{{ score.mia }}</span>
        <span class="title nm">Mia</span>
        <img src="img/mia/cheer.webp" alt="" />
      </div>
    </header>

    <div v-if="!ready" class="lobby">
      <div class="card lob">
        <p class="title">Nhận tay cầm</p>
        <div class="slots">
          <div class="slot t" :class="{ ok: seats.tin }">
            <img src="img/tin/cheer.webp" alt="" />
            <span class="title">Tin</span>
            <span>{{ seats.tin ? '✓ Đã nhận tay cầm' : 'Tin bấm một nút bất kỳ trên tay cầm của mình' }}</span>
          </div>
          <div class="slot m" :class="{ ok: seats.mia }">
            <img src="img/mia/cheer.webp" alt="" />
            <span class="title">Mia</span>
            <span>{{ seats.mia ? '✓ Đã nhận tay cầm' : seats.tin ? 'Mia bấm một nút bất kỳ trên tay cầm của mình' : 'Chờ Tin bấm trước' }}</span>
          </div>
        </div>
        <p class="small">Gạt cần hoặc D-pad để di chuyển ô màu của mình, bấm nút dưới (A) để chọn. Gạt lên nút loa rồi bấm A để nghe lại. Chọn sai thì bấm nút phải (B) để chọn lại một lần. Nút trên (Y) chơi lại từ đầu, nút trái (X) thoát ra.</p>
      </div>
    </div>

    <template v-else-if="!over && q">
      <div class="ask">
        <div class="bubble">{{ q.ask.vi }}</div>
        <span class="spkwrap"><button type="button" class="speaker" :class="{ 'cur-t': cur.tin === -1 && !out.tin && !done, 'cur-m': cur.mia === -1 && !out.mia && !done }" aria-label="Nghe lại" @click="sayTarget">🔊</button>
        <span v-if="cur.tin === -1 && !out.tin && !done" class="tag tt spk">Tin</span>
        <span v-if="cur.mia === -1 && !out.mia && !done" class="tag tm spk">Mia</span></span>
        <span class="spkwrap"><button type="button" class="hintbtn" :class="{ on: hintOn, 'cur-t': cur.tin === -2 && !out.tin && !done, 'cur-m': cur.mia === -2 && !out.mia && !done }" @click="showHint">💡 Gợi ý</button>
        <span v-if="cur.tin === -2 && !out.tin && !done" class="tag tt spk">Tin</span>
        <span v-if="cur.mia === -2 && !out.mia && !done" class="tag tm spk">Mia</span></span>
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
            :class="{ right: (winner || bothOut) && c.correct, hinted: hintOn && !done && c.correct, 'wr-t': wrong.tin === k, 'wr-m': wrong.mia === k, 'cur-t': cur.tin === k && !out.tin && !done, 'cur-m': cur.mia === k && !out.mia && !done }"
            @click="pickWith(clickAs, k)"
          >
            <span v-if="cur.tin === k && !out.tin && !done" class="tag tt top">Tin</span>
            <span v-if="cur.mia === k && !out.mia && !done" class="tag tm top">Mia</span>
            <Pic v-if="q.choiceStyle === 'emoji'" :emoji="c.label" size="7rem" />
            <span v-else class="title lab" :class="{ big: q.choiceStyle === 'big' }">{{ c.label }}</span>
            <span v-if="wrong.tin === k" class="tag tt bot">Tin ✗ · B chọn lại</span>
            <span v-if="wrong.mia === k" class="tag tm bot">Mia ✗ · B chọn lại</span>
            <span v-if="winner && c.correct" class="tag plus" :class="winner === 'tin' ? 'tt' : 'tm'">{{ winner === 'tin' ? 'Tin' : 'Mia' }} +1</span>
          </div>
        </section>
      </main>
      <p class="hint pill foot">Gạt cần hoặc D-pad để di chuyển ô của mình (gạt lên: loa nghe lại, 💡 gợi ý) · nút dưới (A) chọn · sai thì B chọn lại 1 lần · Y chơi lại · X thoát</p>
    </template>

    <div v-else class="end">
      <div class="win card pop">
        <img v-if="score.tin !== score.mia" :src="score.tin > score.mia ? 'img/tin/cheer.webp' : 'img/mia/cheer.webp'" alt="" class="wimg" />
        <div v-else class="both"><img src="img/tin/cheer.webp" alt="" class="wimg" /><img src="img/mia/cheer.webp" alt="" class="wimg" /></div>
        <p class="title big">{{ endText }}</p>
        <p class="title sc"><span class="t">Tin {{ score.tin }}</span> – <span class="m">{{ score.mia }} Mia</span></p>
        <p class="small">Bấm nút dưới (A) trên tay cầm để đấu lại</p>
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
  import { seats, listenPads } from '../lib/duelPads.js';
  import VO from '../lib/vo-tieng-anh.json';

  indexEmoji(Object.keys(VO.tu));
  const NAME = { tin: 'Tin Tin', mia: 'Mia' };
  const ROUNDS = 10;
  const DIRS = ['up', 'down', 'left', 'right'];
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
      .slice(0, ROUNDS)
      .map(fourMax);
  };
  // tay cầm có 4 phím: câu 6 đáp án thì giữ đáp án đúng + 3 đáp án sai
  const fourMax = (q) => {
    if (q.choices.length <= 4) return q;
    const right = q.choices.filter((c) => c.correct);
    const rest = shuffle(q.choices.filter((c) => !c.correct)).slice(0, 4 - right.length);
    return { ...q, choices: shuffle([...right, ...rest]) };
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
        out: { tin: false, mia: false },
        wrong: { tin: -1, mia: -1 },
        winner: null,
        over: false,
        seats,
        cur: { tin: 0, mia: 0 },
        retry: { tin: 0, mia: 0 },
        clickAs: 'tin',
        hintOn: false,
        timer: null,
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
        const n = this.q ? this.q.choices.length : 2;
        return n <= 4 ? n : 3;
      },
      ready() {
        return !!(this.seats.tin && this.seats.mia);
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
      this.stopPads = listenPads(this.onPad);
      if (this.ready) this.start();
      else Speech.say([vi('Tin bấm một phím trên tay cầm của mình. Sau đó tới Mia.')]);
    },
    beforeUnmount() {
      window.__tvNavOff = false;
      window.removeEventListener('keydown', this.onKey, true);
      if (this.stopPads) this.stopPads();
      clearTimeout(this.timer);
    },
    methods: {
      start() {
        if (!this.q) return this.finish();
        this.out = { tin: false, mia: false };
        this.wrong = { tin: -1, mia: -1 };
        this.winner = null;
        this.retry = { tin: 0, mia: 0 };
        this.lastCol = { tin: 0, mia: 0 };
        this.hintOn = false;
        this.cur = { tin: 0, mia: Math.min(this.q.choices.length - 1, this.cols - 1) };
        window.__esQ = this.q; // cho kiểm thử tự động
        Speech.say([vi(this.q.ask.vi), ...(this.q.target || [])]);
      },
      // nút Gợi ý (sếp thêm 13/12): sáng ô đáp án cho cả hai bạn và đọc đáp án
      showHint() {
        if (!this.q || this.done) return;
        this.hintOn = true;
        const c = this.q.choices.find((x) => x.correct);
        if (c) Speech.say([vi('Đáp án là'), ...choiceSay(this.q, c)]);
      },
      sayTarget() {
        Speech.say(this.q.target && this.q.target.length ? this.q.target : [vi(this.q.ask.vi)]);
      },
      pickWith(who, k) {
        if (k === -1) return this.q && this.sayTarget(); // ô loa: nghe lại
        if (k === -2) return this.showHint(); // ô gợi ý
        if (!this.ready || this.over || this.done || this.out[who] || !this.q || k >= this.q.choices.length) return;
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
        window.__tvNavOff = false; // remote dùng được các nút ở màn kết quả
        this.$nextTick(() => {
          const b = this.$el.querySelector('.again');
          if (b) {
            document.documentElement.classList.add('tv-nav');
            b.focus();
          }
        });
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
        window.__tvNavOff = true;
        this.start();
      },
      onPad(source, a) {
        // X (nút trái): thoát ra ngoài; Y (nút trên): chơi lại màn từ đầu
        if (a === 'exit') return this.$emit('go', 'duo', true);
        if (a === 'reset') {
          if (this.seats.tin && this.seats.mia) this.restart();
          return;
        }
        // chưa nhận đủ tay cầm: tay cầm bấm đầu tiên là của Tin, tay cầm khác bấm sau là của Mia
        if (!this.seats.tin) {
          if (DIRS.includes(a)) return; // nhận tay cầm khi bấm một nút (gạt cần không tính)
          this.seats.tin = source;
          sfx.ok();
          Speech.say([vi('Tin Tin đã sẵn sàng.')]);
          return;
        }
        if (!this.seats.mia) {
          if (source === this.seats.tin || DIRS.includes(a)) return;
          this.seats.mia = source;
          sfx.ok();
          return this.start();
        }
        const who = source === this.seats.tin ? 'tin' : source === this.seats.mia ? 'mia' : null;
        if (!who) return;
        if (this.over) {
          if (a === 'ok') this.restart();
          return;
        }
        if (a === 'ok') this.pickWith(who, this.cur[who]);
        else if (a === 'cancel') this.again(who);
        else if (DIRS.includes(a)) this.move(who, a);
      },
      move(who, dir) {
        if (!this.ready || this.over || this.done || this.out[who] || !this.q) return;
        const total = this.q.choices.length;
        const c = this.cols;
        let k = this.cur[who];
        // hàng trên cùng gạt lên = lên nút loa; từ loa gạt xuống = về cột cũ
        if (k < 0) {
          if (dir === 'down') this.cur[who] = Math.min(this.lastCol[who] || 0, total - 1);
          else if (dir === 'right') this.cur[who] = -2;
          else if (dir === 'left') this.cur[who] = -1;
          return;
        }
        if (dir === 'up' && k < c) {
          this.lastCol[who] = k;
          this.cur[who] = -1;
          return;
        }
        if (dir === 'left' && k % c > 0) k--;
        if (dir === 'right' && k % c < c - 1 && k + 1 < total) k++;
        if (dir === 'up' && k - c >= 0) k -= c;
        if (dir === 'down' && k + c < total) k += c;
        this.cur[who] = k;
      },
      // nút phải (B): bỏ ô đã chọn sai để chọn lại, mỗi câu 1 lần
      again(who) {
        if (this.done || !this.out[who] || this.retry[who] >= 1) return;
        this.retry[who]++;
        this.out[who] = false;
        this.wrong[who] = -1;
      },
      onKey(e) {
        if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          this.$emit('go', 'duo', true);
        }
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
  .btnsym { position: absolute; top: 0.6rem; left: 0.6rem; width: 2.8rem; height: 2.8rem; border-radius: 50%; color: #fff; font-size: 1.6rem; font-weight: 900; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.2rem 0 rgba(0, 0, 0, 0.15); }
  .btnalt { position: absolute; top: 1rem; left: 3.8rem; font-size: 1.1rem; font-weight: 900; color: var(--soft); }
  .lobby { flex-grow: 1; display: flex; align-items: center; justify-content: center; }
  .lob { padding: 1.4rem 2.4rem; border-radius: 2.4rem; display: flex; flex-direction: column; align-items: center; gap: 0.8rem; }
  .lob > .title { font-size: 2.4rem; margin: 0; }
  .slots { display: flex; gap: 2rem; }
  .slot { width: 20rem; border-radius: 1.8rem; padding: 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.3rem; border: 0.35rem dashed #d9cdee; font-weight: 700; color: var(--soft); text-align: center; }
  .slot img { height: 9rem; }
  .slot .title { font-size: 2rem; color: var(--ink); }
  .slot.ok.t { border: 0.35rem solid var(--blue); background: #e3f2ff; color: var(--blue); }
  .slot.ok.m { border: 0.35rem solid var(--pink); background: #ffe6f1; color: var(--pink); }
  .small { font-size: 1rem; color: var(--soft); margin: 0; text-align: center; }
  .tag { position: absolute; top: -0.9rem; padding: 0.1rem 0.8rem; border-radius: 999px; color: #fff; font-weight: 800; font-size: 1rem; }
  .tag.tt { left: 0.8rem; background: var(--blue); }
  .tag.tm { right: 0.8rem; background: var(--pink); }
  .opt.cur-t { outline: 0.5rem solid var(--blue); outline-offset: 0.2rem; }
  .opt.cur-m { box-shadow: 0 0 0 0.5rem var(--pink), 0 0 0 1rem rgba(255, 95, 162, 0.25); }
  .opt.cur-t.cur-m { outline-offset: 1rem; }
  .tag.top { top: -0.9rem; }
  .spkwrap { position: relative; display: inline-block; }
  .hintbtn { height: 4.4rem; border: none; border-radius: 999px; background: #fff3c4; box-shadow: 0 0.3rem 0 #e8c95a; font-family: var(--title); font-weight: 800; font-size: 1.5rem; padding: 0 1.3rem; }
  .hintbtn.on { background: var(--sun); }
  .hintbtn.cur-t { outline: 0.5rem solid var(--blue); outline-offset: 0.2rem; }
  .hintbtn.cur-m { outline: 0.5rem solid var(--pink); outline-offset: 0.2rem; }
  .hintbtn.cur-t.cur-m { outline-offset: 0.9rem; }
  .opt.hinted { background: #ffe9a8; }
  .opt.hinted::after { content: '💡'; position: absolute; top: 0.4rem; right: 0.6rem; font-size: 1.8rem; }
  .speaker.cur-t { outline: 0.5rem solid var(--blue); outline-offset: 0.2rem; }
  .speaker.cur-m { outline: 0.5rem solid var(--pink); outline-offset: 0.2rem; }
  .speaker.cur-t.cur-m { outline-offset: 0.9rem; }
  .tag.spk { top: auto; bottom: -1.6rem; }
  .tag.spk.tt { left: -1.2rem; }
  .tag.spk.tm { right: -1.2rem; }
  .tag.bot { top: auto; bottom: -0.9rem; }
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
