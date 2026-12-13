<template>
  <!-- Nói: app đọc mẫu, bé nói theo. Có micro + nhận giọng (Chrome, Android): máy tự chấm.
       Không có (TV, Safari cũ): ba mẹ nghe bé nói rồi bấm Đúng / Chưa đúng — 13/12/2026 -->
  <div class="speak" data-test="speak">
    <div class="row">
      <button type="button" class="mc-btn" data-test="speak-model" @click="$emit('model')">
        <em class="fas fa-volume-up" /> {{ t({ vi: 'Nghe mẫu', en: 'Listen', el: 'Άκου' }) }}
      </button>
      <button v-if="canListen && !done" type="button" class="mc-btn mic" :class="{ on: listening }" data-test="speak-mic" @click="listen">
        🎤 {{ listening ? t({ vi: 'Đang nghe…', en: 'Listening…', el: 'Ακούω…' }) : t({ vi: 'Bé nói', en: 'Say it', el: 'Πες το' }) }}
      </button>
    </div>
    <p v-if="heard" class="heard">“{{ heard }}”</p>
    <div v-if="!done" class="row judge">
      <span class="who">{{ t({ vi: 'Ba mẹ chấm:', en: 'Parents:', el: 'Γονείς:' }) }}</span>
      <button type="button" class="mc-btn ok" data-test="speak-ok" @click="finish(true)">✔ {{ t({ vi: 'Đúng', en: 'Good', el: 'Σωστό' }) }}</button>
      <button type="button" class="mc-btn no" data-test="speak-no" @click="finish(false)">↺ {{ t({ vi: 'Chưa đúng', en: 'Not yet', el: 'Όχι ακόμα' }) }}</button>
    </div>
  </div>
</template>

<script>
  import { pickText } from './curriculum/en.js';

  const Rec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  export default {
    name: 'SpeakTask',
    props: {
      text: { type: String, required: true },
      lang: { type: String, default: 'vi' },
    },
    emits: ['done', 'model'],
    data() {
      return { listening: false, heard: '', done: false, canListen: !!Rec && !!(navigator.mediaDevices || {}).getUserMedia };
    },
    watch: {
      text() {
        this.heard = '';
        this.done = false;
        this.listening = false;
      },
    },
    methods: {
      t(o) {
        return pickText(o, this.lang);
      },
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
          // trẻ nói đúng từ (hoặc câu gần đúng) trong các phương án máy nghe được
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
          this.canListen = false; // không có micro / bị chặn: ba mẹ chấm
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
        this.$emit('done', ok);
      },
    },
  };
</script>

<style scoped lang="scss">
  .speak {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
  }
  .row {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    flex-wrap: wrap;
    justify-content: center;
  }
  .mic.on {
    animation: pulse 1s infinite;
  }
  .heard {
    font-size: 1.3rem;
    margin: 0;
  }
  .who {
    font-weight: 700;
  }
  .ok {
    background: #16a34a;
  }
  .no {
    background: #64748b;
  }
  @keyframes pulse {
    50% {
      transform: scale(1.06);
    }
  }
</style>
