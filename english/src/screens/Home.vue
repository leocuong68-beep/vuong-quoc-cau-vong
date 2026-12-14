<template>
  <div class="screen home">
    <header class="top">
      <button type="button" class="avatar" aria-label="Đổi bạn đồng hành" @click="!MIA_ONLY && $emit('go', 'pick')">
        <span v-if="c.pair" class="face duo"><img src="img/tin/cheer.webp" alt="" /><img src="img/mia/cheer.webp" alt="" /></span>
        <span v-else class="face"><img :src="c.img.cheer" alt="" /></span>
        <span v-if="!MIA_ONLY" class="swap">Đổi bạn</span>
      </button>
      <div class="hello">
        <span class="hi">Chào {{ c.kidName }}! Hôm nay mình học tiếp nhé</span>
        <h1 class="title logo"><span v-for="(ch, i) in 'English'" :key="i" :style="{ color: RAINBOW[i] }">{{ ch }}</span> Steps</h1>
      </div>
      <button type="button" class="dailybtn card" :class="{ done: daily.done }" @click="$emit('go', 'daily')"><span class="gi">📅</span><b class="title">Mỗi ngày</b><i v-if="daily.done">✓</i></button>
      <button type="button" class="gamesbtn card" @click="$emit('go', 'games')"><span class="gi">🎮</span><b class="title">Trò chơi</b></button>
      <button type="button" class="walletbtn card" @click="$emit('go', 'wallet')">
        <img src="img/thing/crown.webp" alt="" />
        <b class="title">{{ w.stars }}</b>
        <span>sao · {{ money }}</span>
      </button>
    </header>

    <button v-if="next" type="button" class="next card primary" data-nav-up=".avatar" @click="open(next)">
      <Kid mood="cheer" class="kidimg bob" />
      <span class="letter-tile big">{{ glyph(next) }}</span>
      <span class="info">
        <span class="kicker">CHẶNG {{ next.stage }} · {{ stageName(next.stage).toUpperCase() }} · BÀI {{ next.index }}/{{ stageLen(next.stage) }}</span>
        <span class="title lname">{{ next.title }}</span>
        <span class="tags">
          <i class="t1">Nghe</i><i class="t2">Nói</i><i class="t3">Đọc</i><i class="t4">Viết</i>
          <i v-if="pendingNext" class="t5">Chờ ba mẹ xác nhận vở</i>
          <i class="t6" :class="{ ok: mission }">{{ mission ? '✅ Nhiệm vụ hôm nay xong' : '⭐ Nhiệm vụ hôm nay: 1 bài 3 sao' }}</i>
        </span>
      </span>
      <span class="btn go">{{ pendingNext ? 'Tô vở ▶' : bestOf(next.id) ? 'Làm lại ▶' : 'Học tiếp ▶' }}</span>
    </button>
    <div v-else class="next card done">
      <Kid mood="wow" class="kidimg" />
      <span class="title lname">Xong cả khoá rồi! Giỏi quá!</span>
    </div>

    <section class="stages">
      <button v-for="s in stages" :key="s.n" type="button" class="stage card" :style="{ borderTopColor: s.color }" @click="$emit('go', 'stage/' + s.n)">
        <img :src="s.img" alt="" :style="{ opacity: s.open ? 1 : 0.5 }" />
        <span class="kicker">CHẶNG {{ s.n }}</span>
        <span class="title sname">{{ s.name }}</span>
        <span class="sub">{{ s.sub }}</span>
        <span class="bar"><i :style="{ width: s.pct + '%', background: s.color }" /></span>
        <span class="sub b">{{ s.doneTxt }}</span>
      </button>
    </section>

    <footer class="foot">
      <span class="pill hint">◀ ▶ ▲ ▼ chọn</span><span class="pill hint">OK / A vào học</span><span class="pill hint">Back / B quay lại</span>
      <span class="pill hint right">Ba mẹ: mã xác nhận vở ở trang Tô vở</span>
    </footer>
  </div>
</template>
<script>
  import Kid from '../components/Kid.vue';
  import { course, allLessons, unlocked } from '../lib/course.js';
  import { character, wallet, euro, isDone, isPending, bestOf } from '../lib/store.js';
  import { Speech, vi } from '../lib/speech.js';
  import { MIA_ONLY } from '../lib/edition.js';
  import { todaySet, missionDone } from '../lib/daily.js';
  export default {
    name: 'Home',
    components: { Kid },
    emits: ['go'],
    data() {
      return { MIA_ONLY, RAINBOW: ['#FF5FA2', '#FF9F43', '#F4B400', '#3CC47C', '#3AA0FF', '#8E6CFF', '#FF5FA2'] };
    },
    computed: {
      c() {
        return character();
      },
      w() {
        return wallet();
      },
      daily() {
        return todaySet();
      },
      mission() {
        return missionDone();
      },
      money() {
        return euro(this.w.stars);
      },
      next() {
        const all = allLessons();
        return all.find((l) => isPending(l.id)) || all.find((l) => !isDone(l.id)) || null;
      },
      pendingNext() {
        return this.next && isPending(this.next.id);
      },
      stages() {
        return course().map((s) => {
          const done = s.lessons.filter((l) => isDone(l.id)).length;
          return { ...s, pct: Math.round((done / s.lessons.length) * 100), doneTxt: done ? done + '/' + s.lessons.length + ' bài' : unlocked(s.lessons[0], (id) => isDone(id) || isPending(id)) ? 'Bắt đầu nào' : 'Chưa mở', open: unlocked(s.lessons[0], (id) => isDone(id) || isPending(id)) };
        });
      },
    },
    created() {
      todaySet(); // chuẩn bị bộ từ hôm nay trước khi vẽ
    },
    mounted() {
      Speech.say([{ ...vi('Chào ' + this.c.kidName + '! Hôm nay mình học tiếp nhé.'), onlyRecorded: !!this.c.pair }]);
      this.$nextTick(() => {
        const b = this.$el.querySelector('.primary');
        if (b && document.documentElement.classList.contains('tv-nav')) b.focus();
      });
    },
    methods: {
      bestOf,
      stageName(n) {
        return course()[n - 1].name;
      },
      stageLen(n) {
        return course()[n - 1].lessons.length;
      },
      glyph(l) {
        const m = l.title.match(/(?:Chữ|Âm|Âm ghép:)\s+([a-z]+)/i);
        return m ? m[1].slice(0, 3) : l.stage === 3 ? 'ab' : l.stage === 4 ? 'Aa' : '★';
      },
      open(l) {
        this.$emit('go', isPending(l.id) ? 'book/' + l.id : l.teach ? 'teach/' + l.id : 'quiz/' + l.id);
      },
    },
  };
</script>
<style scoped>
  .top { display: flex; align-items: center; gap: 1.1rem; }
  .avatar { position: relative; z-index: 5; width: 4.8rem; height: 4.8rem; border-radius: 50%; border: none; background: none; padding: 0; flex-shrink: 0; }
  .avatar .face { display: block; width: 100%; height: 100%; border-radius: 50%; border: 0.3rem solid #fff; background: #ffe3f1; overflow: hidden; box-shadow: 0 0.4rem 0.9rem rgba(120, 80, 160, 0.2); box-sizing: border-box; }
  .avatar img { width: 100%; height: 190%; object-fit: cover; object-position: top; }
  .avatar .face.duo { width: 8.4rem; border-radius: 2.4rem; display: flex; }
  .avatar .face.duo img { width: 50%; }
  .avatar:has(.duo) { width: 8.4rem; }
  .avatar .swap { position: absolute; left: 50%; bottom: -0.7rem; transform: translateX(-50%); white-space: nowrap; background: #ff5fa2; color: #fff; font-size: 0.8rem; font-weight: 800; padding: 0.1rem 0.6rem; border-radius: 999px; }
  .hello { display: flex; flex-direction: column; flex-grow: 1; }
  .hi { font-size: 1.25rem; font-weight: 700; color: #7a5c9e; }
  .logo { margin: 0; font-size: 3rem; }
  .walletbtn { display: flex; align-items: center; gap: 0.5rem; border: none; border-radius: 999px; padding: 0.5rem 1.4rem 0.5rem 0.8rem; }
  .walletbtn img { width: 3.2rem; height: 2.2rem; object-fit: contain; }
  .walletbtn b { font-size: 1.9rem; }
  .walletbtn span { font-size: 1.2rem; font-weight: 700; color: #7a5c9e; }
  .gamesbtn { display: flex; align-items: center; gap: 0.5rem; border: none; border-radius: 999px; padding: 0.5rem 1.4rem 0.5rem 1rem; background: #e3f2ff; }
  .gamesbtn .gi, .dailybtn .gi { font-size: 2rem; }
  .dailybtn { display: flex; align-items: center; gap: 0.5rem; border: none; border-radius: 999px; padding: 0.5rem 1.4rem 0.5rem 1rem; background: #fff3d6; }
  .dailybtn b { font-size: 1.7rem; color: #c77d00; white-space: nowrap; }
  .gamesbtn b, .walletbtn span { white-space: nowrap; }
  .dailybtn i { font-style: normal; font-weight: 800; color: #2fbf71; font-size: 1.5rem; }
  .gamesbtn b { font-size: 1.7rem; color: var(--blue-d); }
  .next { position: relative; display: flex; align-items: center; gap: 1.6rem; border: none; padding: 1.4rem 2rem 1.4rem 13rem; min-height: 12rem; text-align: left; }
  .next.done { justify-content: center; }
  .kidimg { position: absolute; left: 1.4rem; bottom: 0; height: 12.6rem; }
  .big { width: 9rem; height: 9rem; font-size: 5.6rem; flex-shrink: 0; }
  .info { display: flex; flex-direction: column; gap: 0.35rem; flex-grow: 1; }
  .kicker { font-size: 1rem; font-weight: 700; letter-spacing: 0.12rem; color: var(--pink-d); }
  .lname { font-size: 2.6rem; }
  .tags { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .tags i { font-style: normal; font-weight: 700; font-size: 1.05rem; padding: 0.2rem 0.9rem; border-radius: 999px; }
  .t1 { background: #ddeeff; color: #1f5fb0; } .t2 { background: #ffe1ec; color: #b0245c; } .t3 { background: #dff6e8; color: #1f7a4a; } .t4 { background: #fff1c9; color: #8a5a00; } .t5 { background: var(--sun); color: var(--ink); } .t6 { background: #fff3d6; color: #8a5a00; } .t6.ok { background: #dff6e8; color: #1f7a4a; }
  .go { flex-shrink: 0; }
  .stages { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
  .stage { position: relative; border: none; border-top: 0.6rem solid; border-radius: 1.9rem; padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: 0.35rem; min-height: 12.5rem; text-align: left; }
  .stage img { position: absolute; right: 0.9rem; top: 0.6rem; width: 4.4rem; height: 4.4rem; object-fit: contain; }
  .stage .kicker { color: var(--muted); }
  .sname { font-size: 1.75rem; padding-right: 4rem; }
  .sub { font-size: 1rem; color: var(--soft); }
  .sub.b { font-weight: 700; }
  .stage .bar { margin-top: auto; }
  .foot { margin-top: auto; display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .right { margin-left: auto; }
  html.portrait .next { flex-wrap: wrap; padding: 1.2rem; }
  html.portrait .kidimg { display: none; }
  html.portrait .stages { grid-template-columns: 1fr 1fr; }
  html.portrait .logo { font-size: 2.2rem; }
  html.portrait .walletbtn span { display: none; }
</style>
