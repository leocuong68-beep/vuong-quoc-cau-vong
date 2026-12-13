<template>
  <div class="screen book">
    <section class="page card">
      <img v-if="b && !imgBad" :src="b.img" :alt="b.label" @error="imgBad = true" />
      <span v-else class="title nopage">✍</span>
    </section>
    <section class="side">
      <div class="top">
        <button type="button" class="round" aria-label="Quay lại" @click="$emit('go', 'home', true)">◀</button>
        <span class="tag title">BƯỚC CUỐI · VIẾT VÀO VỞ</span>
      </div>
      <div class="guide">
        <Kid mood="think" class="kidimg" />
        <div class="bubble">Giỏi quá! Giờ lấy vở ra tô <b>{{ lesson ? lesson.title : '' }}</b> nhé. Tô xong mới hoàn thành bài!</div>
      </div>
      <div class="card steps">
        <div class="st"><i class="c ok">✓</i><span>Nghe · Nói · Đọc · Viết trên màn hình</span><em>{{ waiting ? waiting.got + ' sao' : '' }}</em></div>
        <div class="st"><i class="c now">✍</i><span>Tô vở: {{ b ? b.label : '' }}</span><em>{{ confirmed ? 'Xong' : 'Đang chờ' }}</em></div>
        <div class="st"><i class="c" :class="{ ok: confirmed }">★</i><span>Nhận sao vào ví</span><em>{{ confirmed ? '+' + plus + ' sao' : 'Sau khi ba mẹ xác nhận' }}</em></div>
      </div>
      <div class="actions">
        <a v-if="b" class="btn white" :href="b.pdf" target="_blank" rel="noopener">🖨 In trang này</a>
        <button v-if="!confirmed" type="button" class="btn primary" @click="pad = true">✍ Bé tô xong rồi!</button>
        <button v-else type="button" class="btn primary" @click="$emit('go', 'home', true)">Về trang chủ ▶</button>
      </div>
      <span class="hint pill">Ba mẹ xem vở rồi nhập mã để bé nhận sao · Chưa tô thì điểm vẫn được giữ</span>
    </section>
    <ParentPad v-if="pad" title="Ba mẹ xác nhận vở" sub="Bé đã tô xong trang vở? Nhập mã của ba mẹ." @ok="confirm" @close="pad = false" />
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import ParentPad from '../components/ParentPad.vue';
  import { lessonById, bookOf } from '../lib/course.js';
  import { character, confirmBook, profile } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  import { sfx } from '../lib/sfx.js';
  export default {
    name: 'Book',
    components: { Kid, ParentPad },
    props: { id: { type: String, required: true } },
    emits: ['go'],
    data() {
      const lesson = lessonById(this.id);
      return { lesson, b: bookOf(lesson, character().vo), waiting: profile().pending[this.id] || null, pad: false, confirmed: false, plus: 0, imgBad: false };
    },
    created() {
      if (!this.lesson || !this.lesson.vo) this.$emit('go', 'home', true);
    },
    mounted() {
      Speech.say([vi('Giỏi quá! Giờ lấy vở ra tô nhé. Tô xong mới hoàn thành bài!')]);
    },
    methods: {
      confirm() {
        this.pad = false;
        this.plus = confirmBook(this.id);
        this.confirmed = true;
        sfx.star();
        Speech.say([vi('Hoàn thành bài rồi! Sao đã vào ví.')]);
      },
    },
  };
</script>
<style scoped>
  .book { flex-direction: row; gap: 1.9rem; }
  .page { width: 28rem; flex-shrink: 0; padding: 0.9rem; display: flex; align-items: center; justify-content: center; transform: rotate(-2deg); }
  .page img { max-width: 100%; max-height: 39rem; border-radius: 0.8rem; }
  .nopage { font-size: 8rem; }
  .side { flex-grow: 1; display: flex; flex-direction: column; gap: 1rem; }
  .top { display: flex; align-items: center; gap: 1rem; }
  .tag { font-size: 1.6rem; color: #fff; background: var(--orange); padding: 0.25rem 1.5rem; border-radius: 999px; }
  .guide { display: flex; align-items: flex-end; gap: 0.5rem; }
  .kidimg { height: 11rem; margin-bottom: -0.5rem; }
  .guide .bubble { margin-bottom: 2.2rem; }
  .steps { border-radius: 1.9rem; padding: 1.1rem 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
  .st { display: flex; align-items: center; gap: 0.9rem; font-size: 1.3rem; font-weight: 700; }
  .st span { flex-grow: 1; }
  .st em { font-style: normal; font-size: 1.05rem; color: var(--soft); }
  .c { width: 2.7rem; height: 2.7rem; border-radius: 50%; background: #ede3f7; color: var(--muted); font-style: normal; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .c.ok { background: var(--green); color: #fff; }
  .c.now { background: var(--sun); color: #8a5a00; }
  .actions { display: flex; gap: 1rem; margin-top: auto; }
  .actions .btn { flex-grow: 1; font-size: 1.6rem; }
  .side .hint { align-self: flex-start; }
  html.portrait .book { flex-direction: column; }
  html.portrait .page { width: auto; }
</style>
