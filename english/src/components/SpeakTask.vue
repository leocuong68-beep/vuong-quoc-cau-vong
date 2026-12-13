<template>
  <!-- Nói: nghe mẫu rồi nói theo. Máy có nhận giọng (Chrome, Android) thì tự chấm; TV không micro thì ba mẹ chấm. -->
  <div class="speak">
    <div class="row">
      <button type="button" class="btn blue" @click="$emit('model')">🔊 Nghe mẫu · đọc theo 3 lần</button>
      <button v-if="canListen && !done" type="button" class="btn mic choice" :class="{ on: listening }" @click="listen">🎤 {{ listening ? 'Đang nghe…' : 'Bé nói' }}</button>
    </div>
    <div v-if="heard" class="heardbox card" :class="{ good: done && okay }">
      <span class="k">MÁY NGHE ĐƯỢC</span>
      <span class="title h">“{{ heard }}”{{ done && okay ? ' · Đúng rồi! 🎉' : '' }}</span>
    </div>
    <div v-if="!done" class="judge">
      <span>{{ canListen ? 'Hoặc ba mẹ nghe bé nói rồi chấm:' : 'Ba mẹ nghe bé nói rồi chấm:' }}</span>
      <button type="button" class="btn green sm" :class="{ choice: !canListen }" @click="finish(true)">✔ Đúng</button>
      <button type="button" class="btn soft sm" @click="finish(false)">↺ Chưa đúng</button>
    </div>
  </div>
</template>
<script>
  const Rec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  export default {
    name: 'SpeakTask',
    props: { text: { type: String, required: true } },
    emits: ['done', 'model'],
    data() {
      return { listening: false, heard: '', done: false, okay: false, canListen: !!Rec && !!(navigator.mediaDevices || {}).getUserMedia };
    },
    methods: {
      listen() {
        if (!Rec || this.listening) return;
        const r = new Rec();
        r.lang = 'en-GB';
        r.maxAlternatives = 5;
        r.interimResults = false;
        this.listening = true;
        r.onresult = (e) => {
          const alts = [...e.results[0]].map((a) => a.transcript);
          this.heard = alts[0];
          const want = norm(this.text);
          const ok = alts.some((a) => {
            const got = norm(a);
            if (got === want || got.split(' ').includes(want)) return true;
            const w = want.split(' ');
            return w.length > 2 && w.filter((x) => got.split(' ').includes(x)).length >= w.length - 1;
          });
          if (ok) this.finish(true);
        };
        r.onerror = () => {
          this.listening = false;
          this.canListen = false;
        };
        r.onend = () => {
          this.listening = false;
        };
        try {
          r.start();
        } catch (e) {
          this.listening = false;
          this.canListen = false;
        }
      },
      finish(ok) {
        if (this.done) return;
        this.done = true;
        this.okay = ok;
        this.$emit('done', ok);
      },
    },
  };
</script>
<style scoped>
  .speak { display: flex; flex-direction: column; gap: 1.1rem; }
  .row { display: flex; gap: 1.1rem; }
  .row .btn { flex-grow: 1; font-size: 2rem; }
  .mic.on { animation: pulse 1s infinite; }
  .heardbox { padding: 1rem 1.5rem; border: 0.25rem solid var(--line); display: flex; flex-direction: column; }
  .heardbox.good { border-color: var(--green); }
  .k { font-size: 0.95rem; font-weight: 700; letter-spacing: 0.12rem; color: #1f7a4a; }
  .h { font-size: 2.4rem; }
  .judge { background: rgba(255, 255, 255, 0.88); border-radius: 1.7rem; padding: 0.9rem 1.3rem; display: flex; align-items: center; gap: 0.9rem; font-weight: 600; font-size: 1.15rem; }
  .judge span { flex-grow: 1; }
  .sm { font-size: 1.5rem; padding: 0.55rem 1.4rem; }
  @keyframes pulse { 50% { transform: scale(1.05); } }
</style>
