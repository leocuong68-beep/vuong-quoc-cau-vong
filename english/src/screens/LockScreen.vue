<template>
  <div class="screen lock">
    <div class="box card pop">
      <span class="emo">🔒</span>
      <h1 class="title t">{{ appName }} đang khoá</h1>
      <p class="sub">Làm nhiệm vụ hôm nay trước nhé: <b>đạt 3 sao ở 1 bài</b> trong English Steps là mở được cả ngày.</p>
      <div class="kids">
        <span v-for="k in kids" :key="k.id" class="kid" :class="{ ok: k.done }">
          <img :src="k.img" alt="" />
          <b>{{ k.name }}</b>
          <i>{{ k.done ? '✅ Xong' : '⭐ Chưa xong' }}</i>
        </span>
      </div>
      <div class="actions">
        <button type="button" class="btn primary choice" @click="learn">Học ngay ▶</button>
        <button type="button" class="btn white" @click="pad = true">Ba mẹ mở khoá</button>
      </div>
    </div>
    <ParentPad v-if="pad" title="Ba mẹ mở khoá hôm nay" sub="Nhập mã của ba mẹ" @ok="unlock" @close="pad = false" />
  </div>
</template>
<script>
  import ParentPad from '../components/ParentPad.vue';
  import { state, CHARACTERS } from '../lib/store.js';
  import { today, parentUnlock } from '../lib/daily.js';
  import { APP_NAMES, syncLock, openApp } from '../lib/lock.js';
  import { Speech, vi } from '../lib/speech.js';
  export default {
    name: 'LockScreen',
    components: { ParentPad },
    props: { id: { type: String, default: '' } },
    emits: ['go'],
    data() {
      return { pad: false };
    },
    computed: {
      appName() {
        return APP_NAMES[this.id] || 'App này';
      },
      kids() {
        return ['tin', 'mia'].map((k) => {
          const p = state.profiles[k];
          return { id: k, name: CHARACTERS[k].kidName, img: CHARACTERS[k].img.cheer, done: !!(p && p.daily && p.daily.date === today() && p.daily.three) };
        });
      },
    },
    mounted() {
      Speech.say([vi('Làm nhiệm vụ hôm nay trước nhé! Đạt 3 sao ở một bài là mở được.')]);
      this.$nextTick(() => {
        const b = this.$el.querySelector('.choice');
        if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
      });
    },
    methods: {
      learn() {
        this.$emit('go', state.current ? 'home' : 'pick', true);
      },
      unlock() {
        this.pad = false;
        parentUnlock();
        syncLock();
        Speech.stop();
        if (this.id) setTimeout(() => openApp(this.id), 400);
        this.$emit('go', state.current ? 'home' : 'pick', true);
      },
    },
  };
</script>
<style scoped>
  .lock { align-items: center; justify-content: center; }
  .box { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 2rem 3rem; border-radius: 2.4rem; max-width: 52rem; text-align: center; }
  .emo { font-size: 5rem; }
  .t { font-size: 2.8rem; margin: 0; }
  .sub { font-size: 1.5rem; color: #6a5a85; margin: 0; }
  .kids { display: flex; gap: 1.4rem; }
  .kid { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; background: #fff3d6; border-radius: 1.6rem; padding: 0.6rem 1.4rem; }
  .kid.ok { background: #dff6e8; }
  .kid img { width: 6rem; height: 6rem; object-fit: cover; object-position: top; border-radius: 50%; }
  .kid b { font-size: 1.3rem; }
  .kid i { font-style: normal; font-weight: 800; }
  .actions { display: flex; gap: 1.1rem; }
</style>
