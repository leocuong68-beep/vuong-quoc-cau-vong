<template>
  <div
    class="academy lesson"
    :class="'theme-' + profile.theme"
    :style="{ '--accent': subject.color }"
  >
    <header class="bar">
      <button type="button" class="icon-btn" data-test="back" @click="leave">
        <em class="fas fa-arrow-left" />
      </button>
      <div class="titles">
        <span class="subject pixel">{{ t(subject.title) }}</span>
        <span class="lesson-title">{{ t(lesson.title) }}</span>
      </div>
      <div class="xp progress" :title="index + ' / ' + questions.length">
        <span :style="{ width: (100 * answered) / questions.length + '%' }" />
      </div>
      <button
        v-if="hasTeach && !teaching"
        type="button"
        class="icon-btn"
        data-test="reteach"
        :title="t({ vi: 'Xem lại bài giảng', en: 'Watch the lesson again', el: 'Ξανά το μάθημα' })"
        @click="openTeach"
      >
        📖
      </button>
      <span class="score pixel">✔ {{ right }}</span>
    </header>

    <LessonTeach
      v-if="teaching"
      :key="'teach-' + lesson.id"
      class="teach-stage"
      :slides="slides"
      :teachers="profile.teachers"
      :lang="lang"
      @done="endTeach"
    />
    <main v-else-if="!finished && q" class="stage">
      <div class="show slab">
        <img :src="subject.icon" alt="" class="corner-block no-drag" />
        <div class="buddy" :class="'mood-' + mood">
          <img :src="profile.mood(mood)" alt="" class="no-drag" />
        </div>
        <div v-if="streak >= 3" :key="'s' + streak" class="combo pixel">x{{ streak }} COMBO!</div>
        <LessonVisual :show="shownVisual" @replay="speakQuestion" />
      </div>
      <button type="button" class="ask" data-test="ask" @click="speakQuestion">
        <em class="fas fa-volume-up" />
        <span>{{ t(q.ask) }}</span>
      </button>
      <SpellBuild
        v-if="q.kind === 'build'"
        :key="'b' + index"
        :word="q.word"
        :tiles="q.tiles"
        @done="(ok) => answer({ correct: ok, say: q.target }, ok ? 0 : -1)"
      />
      <SpeakTask
        v-else-if="q.kind === 'speak'"
        :key="'s' + index"
        :text="q.word"
        :lang="lang"
        @model="sayModel"
        @done="(ok) => answer({ correct: ok, say: q.target }, ok ? 0 : -1)"
      />
      <div v-else class="choices" :class="'style-' + q.choiceStyle" :data-n="q.choices.length">
        <button
          v-for="(c, i) in q.choices"
          :key="index + '-' + i"
          type="button"
          class="choice"
          :class="choiceClass(c, i)"
          :disabled="picked !== null"
          :data-correct="c.correct ? '1' : '0'"
          @click="answer(c, i, $event)"
          @mouseenter="hoverSay(c)"
          @focus="hoverSay(c)"
        >
          {{ label(c) }}
        </button>
      </div>
      <div class="feedback">
        <template v-if="picked !== null && !wasRight">
          <span class="explain">{{ explainText }}</span>
          <button type="button" class="next" data-test="next" @click="next">
            {{ t({ vi: 'Tiếp', el: 'Επόμενο' }) }} <em class="fas fa-arrow-right" />
          </button>
        </template>
        <template v-else-if="picked !== null && q.explainAlways">
          <span class="explain good">{{ explainText }}</span>
          <button type="button" class="next" data-test="next" @click="next">
            {{ t({ vi: 'Tiếp', el: 'Επόμενο' }) }} <em class="fas fa-arrow-right" />
          </button>
        </template>
      </div>
    </main>

    <main v-else-if="finished" class="result" data-test="result">
      <img
        :src="profile.mood(outcome.passed ? 'cheer' : 'oops')"
        alt=""
        class="cheer no-drag"
        :class="{ sad: !outcome.passed }"
      />
      <div class="medal pixel">
        <span v-for="s in 3" :key="s" class="star" :class="{ on: s <= outcome.stars }">★</span>
      </div>
      <h2 v-if="!outcome.resumed" class="pixel">{{ right }} / {{ questions.length }}</h2>
      <p class="verdict">{{ verdict }}</p>
      <div v-if="outcome.pendingSheet" class="sheet-box" data-test="sheet-box">
        <p>
          ✏️
          {{
            t({
              vi: 'Bước cuối: bài viết. Ba mẹ bấm In, bé làm bài trên giấy, xong ba mẹ nhập mã để duyệt.',
              en: 'Last step: the worksheet. Parents print it, the child does it on paper, then parents enter the code.',
              el: 'Τελευταίο βήμα: το φύλλο εργασίας.',
            })
          }}
        </p>
        <div class="sheet-actions">
          <a class="primary print" :href="sheetUrl" target="_blank" rel="noopener" data-test="print-sheet">
            🖨️ {{ t({ vi: 'In bài tập', en: 'Print worksheet', el: 'Εκτύπωση' }) }}
          </a>
          <input
            v-model="parentCode"
            class="code"
            :class="{ wrong: codeWrong }"
            type="password"
            inputmode="numeric"
            maxlength="8"
            data-test="approve-code"
            :placeholder="t({ vi: 'Mã', en: 'Code', el: 'Κωδ.' })"
            @keyup.enter="approveSheet"
          />
          <button type="button" class="primary ok" data-test="approve-sheet" @click="approveSheet">
            ✅ {{ t({ vi: 'Ba mẹ duyệt', en: 'Approve', el: 'Έγκριση' }) }}
          </button>
        </div>
      </div>
      <p v-if="outcome.earned || outcome.bonus" class="won">
        +{{ outcome.earned + outcome.bonus }} ⭐
        <span v-if="outcome.bonus"
          >({{ t({ vi: 'thưởng nhiệm vụ ngày', el: 'μπόνους ημέρας' }) }} +{{
            outcome.bonus
          }})</span
        >
      </p>
      <p v-if="outcome.bonus" class="minecraft">
        {{ t(rewardBonus) }}
      </p>
      <p v-if="outcome.gift" class="gift" data-test="gift">🎁 {{ giftText }}</p>
      <p v-else-if="outcome.passed && !outcome.earned" class="old">
        {{ t({ vi: 'Bài này đã nhận sao rồi. Học bài mới để có thêm sao nhé!', el: 'Έχεις πάρει ήδη αστέρια εδώ.', en: 'You already got stars for this lesson. Try a new one!' }) }}
      </p>
      <div class="actions">
        <button type="button" class="secondary" data-test="again" @click="restart">
          {{ t({ vi: 'Làm lại', el: 'Ξανά' }) }}
        </button>
        <button
          v-if="outcome.passed && !outcome.pendingSheet && nextLesson"
          type="button"
          class="primary"
          data-test="next-lesson"
          @click="goNext"
        >
          {{ t({ vi: 'Bài tiếp', el: 'Επόμενο μάθημα' }) }} <em class="fas fa-arrow-right" />
        </button>
        <button type="button" class="secondary" @click="$router.push(profile.base)">
          {{ t({ vi: 'Trang chính', el: 'Αρχική' }) }}
        </button>
      </div>
    </main>
  </div>
</template>

<script>
  import './academy.scss';
  import LessonVisual from './LessonVisual.vue';
  import SpellBuild from './SpellBuild.vue';
  import SpeakTask from './SpeakTask.vue';
  import { profileOf, REWARD } from './profiles.js';
  import { sheetFor } from './curriculum/phonics.js';
  import { pickText } from './curriculum/en.js';
  import { AcademySpeech } from './academySpeech.js';
  import { burst } from './burst.js';
  import LessonTeach from './LessonTeach.vue';
  import { PARENT_CODE } from './academyState.js';
  import { sfx, voice } from './sfx.js';

  const RIGHT_IS = { vi: 'Đáp án đúng là', el: 'Η σωστή απάντηση είναι', en: 'The right answer is' };

  export default {
    name: 'LessonGame',
    components: { LessonVisual, LessonTeach, SpellBuild, SpeakTask },
    data() {
      return {
        mood: 'think',
        streak: 0,
        reactToken: 0,
        questions: [],
        index: 0,
        right: 0,
        picked: null,
        wasRight: false,
        finished: false,
        outcome: null,
        // bài giảng trước phần chơi
        teaching: false,
        slides: [],
        parentCode: '',
        codeWrong: false,
        timer: null,
      };
    },
    computed: {
      profile() {
        return profileOf(this.$route);
      },
      // trang vở in của bài, theo bé đang học (vở riêng của Tin Tin / Mia, phiếu chung cho bản công khai)
      sheetUrl() {
        return sheetFor(this.lesson, this.profile.id);
      },
      rewardBonus() {
        return REWARD[this.profile.reward].bonus;
      },
      hasTeach() {
        return this.slides.length > 0;
      },
      giftText() {
        const n = this.outcome ? this.outcome.gift * 30 : 30;
        return this.t({
          vi: 'Chúc mừng ' + this.profile.name + '! Con đã gom đủ ' + n + ' sao. Ba sẽ tặng quà cho con!',
          el: 'Συγχαρητήρια! ' + n + ' αστέρια! Ο μπαμπάς έχει δώρο για σένα!',
          en: 'Well done, ' + this.profile.name + '! You have ' + n + ' stars. Dad has a present for you!',
        });
      },
      acad() {
        return this.profile.state;
      },
      lang() {
        return this.acad.voiceLang;
      },
      subject() {
        return this.profile.subjects.find((s) => s.id === this.$route.params.subject);
      },
      lessonIndex() {
        return this.subject.lessons.findIndex((l) => l.id === this.$route.params.lesson);
      },
      lesson() {
        return this.subject.lessons[this.lessonIndex];
      },
      nextLesson() {
        return this.subject.lessons[this.lessonIndex + 1] || null;
      },
      q() {
        return this.questions[this.index];
      },
      answered() {
        if (this.finished) return this.questions.length;
        return this.index + (this.picked !== null ? 1 : 0);
      },
      shownVisual() {
        return this.picked !== null && this.q.reveal ? this.q.reveal : this.q.show;
      },
      explainText() {
        const right = this.q.choices.find((c) => c.correct);
        return this.q.explain ? this.t(this.q.explain) : '→ ' + this.label(right);
      },
      verdict() {
        if (this.outcome.pendingSheet)
          return this.t({
            vi: 'Qua phần chơi rồi! Giờ làm bài viết nhé.',
            en: 'Game passed! Now the writing worksheet.',
            el: 'Πέρασες το παιχνίδι! Τώρα το γράψιμο.',
          });
        if (this.outcome.approved)
          return this.t({
            vi: 'Ba mẹ đã duyệt bài viết. Qua bài! Bài tiếp theo đã mở.',
            en: 'Worksheet approved. Lesson passed! The next lesson is open.',
            el: 'Εγκρίθηκε! Το επόμενο μάθημα άνοιξε.',
          });
        if (!this.outcome.passed)
          return this.t({
            vi: 'Cần đúng 8 câu để qua bài. Thử lại nhé!',
            el: 'Χρειάζεσαι 8 σωστές. Ξαναπροσπάθησε!',
          });
        if (this.outcome.stars === 3)
          return this.t({ vi: 'Tuyệt đối! Không sai câu nào.', el: 'Τέλεια! Κανένα λάθος.' });
        return this.t({
          vi: 'Qua bài! Bài tiếp theo đã mở.',
          el: 'Πέρασες! Το επόμενο μάθημα άνοιξε.',
        });
      },
    },
    watch: {
      '$route.params.lesson'() {
        if (this.$route.params.lesson) this.start(true);
      },
    },
    mounted() {
      if (!this.subject || !this.lesson || !this.acad.isOpen(this.subject, this.lessonIndex)) {
        this.$router.replace(this.profile.base);
        return;
      }
      this.start(true);
    },
    unmounted() {
      clearTimeout(this.timer);
      clearTimeout(this.hoverTimer);
      this.reactToken++;
      AcademySpeech.stop();
    },
    methods: {
      t(text) {
        return pickText(text, this.lang);
      },
      label(c) {
        return this.t(c.label);
      },
      // withTeach: a new lesson opens on its lecture first; "play again" goes straight to the game
      start(withTeach) {
        this.slides = this.lesson.teach ? this.lesson.teach() : [];
        this.teaching = !!withTeach && this.slides.length > 0;
        this.questions = this.lesson.make();
        this.index = 0;
        this.right = 0;
        this.picked = null;
        this.finished = false;
        this.outcome = null;
        this.mood = 'think';
        this.streak = 0;
        this.reactToken++;
        this.parentCode = '';
        this.codeWrong = false;
        // game already passed, worksheet still waiting: open straight on the approval box
        if (withTeach && this.acad.isPending(this.lesson.id)) {
          this.teaching = false;
          this.finished = true;
          this.outcome = {
            stars: Number(this.acad.pending[this.lesson.id]) || 1,
            earned: 0,
            bonus: 0,
            gift: 0,
            passed: true,
            pendingSheet: true,
            resumed: true,
          };
          return;
        }
        if (!this.teaching) this.$nextTick(() => this.speakQuestion());
      },
      approveSheet() {
        if (this.parentCode.trim() !== PARENT_CODE) {
          this.codeWrong = true;
          this.parentCode = '';
          return;
        }
        const res = this.acad.approve(this.subject.id, this.lesson.id);
        if (!res) return;
        this.outcome = { ...res, approved: true, resumed: true };
        sfx.levelUp();
        const token = ++this.reactToken;
        let chain = voice('pass', this.profile.vox);
        if (res.gift) chain = chain.then(() => (token === this.reactToken ? AcademySpeech.say([{ text: this.giftText, lang: this.lang }]) : null));
        chain.then(() => token === this.reactToken && AcademySpeech.say([{ text: this.verdict, lang: this.lang }]));
      },
      endTeach() {
        this.teaching = false;
        this.$nextTick(() => this.speakQuestion());
      },
      openTeach() {
        this.reactToken++;
        AcademySpeech.stop();
        this.teaching = true;
      },
      restart() {
        this.start();
      },
      speakQuestion() {
        if (!this.q) return;
        AcademySpeech.say([
          { text: this.t(this.q.ask), lang: this.lang },
          ...(this.q.target || []),
        ]);
      },
      sayModel() {
        AcademySpeech.say(this.q.target || []);
      },
      // what a choice sounds like: its own recording if it has one, else its label
      choiceParts(c) {
        if (c.say && c.say.length) return c.say;
        const text = String(this.label(c) || '')
          .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
          .trim();
        if (!text) return [];
        // an English word in the English lessons is read in English
        const lang = this.subject.id === 'english' && /^[A-Za-z][A-Za-z '\-]*$/.test(text) ? 'en' : this.lang;
        return [{ text, lang }];
      },
      // a child who cannot read yet: pointing at an answer reads it aloud
      hoverSay(c) {
        if (this.picked !== null) return;
        clearTimeout(this.hoverTimer);
        this.hoverTimer = setTimeout(() => {
          if (this.picked !== null) return;
          const parts = this.choiceParts(c);
          if (parts.length) AcademySpeech.say(parts);
        }, 180);
      },
      choiceClass(c, i) {
        if (this.picked === null) return '';
        if (c.correct) return 'right';
        if (i === this.picked) return 'wrong';
        return 'dim';
      },
      answer(c, i, event) {
        if (this.picked !== null) return;
        clearTimeout(this.hoverTimer);
        if (c.correct && event) burst(event.currentTarget, this.subject.color);
        this.picked = i;
        this.wasRight = !!c.correct;
        AcademySpeech.stop();
        const token = ++this.reactToken;
        if (c.correct) {
          this.right++;
          this.streak++;
          const combo = this.streak === 3 || this.streak === 5 || this.streak === 8;
          this.mood = combo ? 'wow' : 'cheer';
          sfx.right();
          if (combo) setTimeout(() => sfx.combo(), 120);
          const parts = [...this.choiceParts(c)];
          if (this.q.explainAlways && this.q.explain)
            parts.push({ text: this.t(this.q.explain), lang: this.lang });
          // a word to hear again (e.g. the English word) comes first, then the cheer
          const cheer = () =>
            token === this.reactToken ? voice(combo ? 'combo' : 'right', this.profile.vox) : null;
          if (parts.length) AcademySpeech.say(parts).then(cheer);
          else cheer();
          if (!this.q.explainAlways)
            this.timer = setTimeout(() => this.next(), (parts.length ? 2300 : 1500) + (combo ? 900 : 0));
        } else {
          this.streak = 0;
          this.mood = 'oops';
          sfx.wrong();
          const parts = [];
          if (this.q.explain) parts.push({ text: this.t(this.q.explain), lang: this.lang });
          if (this.q.explainSay) parts.push(...this.q.explainSay);
          // no explanation: say which answer was right
          if (!parts.length) {
            const right = this.q.choices.find((x) => x.correct);
            parts.push({ text: this.t(RIGHT_IS), lang: this.lang }, ...this.choiceParts(right));
          }
          voice('wrong', this.profile.vox).then(() => {
            if (token === this.reactToken) AcademySpeech.say(parts);
          });
        }
      },
      next() {
        clearTimeout(this.timer);
        if (this.index + 1 >= this.questions.length) {
          this.finish();
          return;
        }
        this.index++;
        this.picked = null;
        this.mood = 'think';
        this.reactToken++;
        this.$nextTick(() => this.speakQuestion());
      },
      finish() {
        this.picked = null;
        this.finished = true;
        this.outcome = this.acad.finish(
          this.subject.id,
          this.lesson.id,
          this.right,
          this.questions.length,
          !!this.sheetUrl
        );
        const token = ++this.reactToken;
        const sayVerdict = () => {
          if (token === this.reactToken)
            AcademySpeech.say([{ text: this.verdict, lang: this.lang }]);
        };
        if (!this.outcome.passed) {
          sfx.fail();
          voice('fail', this.profile.vox).then(sayVerdict);
        } else {
          sfx.levelUp();
          let chain = voice(this.outcome.stars === 3 ? 'perfect' : 'pass', this.profile.vox);
          if (this.outcome.gift) {
            chain = chain.then(() => {
              sfx.chest();
              return token === this.reactToken ? AcademySpeech.say([{ text: this.giftText, lang: this.lang }]) : null;
            });
          }
          if (this.outcome.bonus) {
            chain = chain.then(() => {
              sfx.chest();
              return token === this.reactToken ? voice('unlock', this.profile.vox) : null;
            });
          }
          chain.then(sayVerdict);
        }
      },
      goNext() {
        this.$router.replace(this.profile.base + '/' + this.subject.id + '/' + this.nextLesson.id);
      },
      leave() {
        this.$router.push(this.profile.base + '/' + this.subject.id);
      },
    },
  };
</script>

<style scoped lang="scss">
  .lesson {
    display: flex;
    flex-direction: column;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.9rem 0 0.7rem;
  }
  .titles {
    display: flex;
    flex-direction: column;
    min-width: 0;
    text-shadow: 2px 2px 0 #0d0c10;
    .subject {
      color: var(--accent);
      font-weight: 800;
      font-size: 1.4rem;
      line-height: 1;
      filter: brightness(1.3);
    }
    .lesson-title {
      font-weight: 800;
      font-size: 1.15rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .progress {
    flex: 1;
    height: 1.2rem;
  }
  .score {
    font-weight: 800;
    font-size: 1.9rem;
    color: #a6ff5a;
    text-shadow: 2px 2px 0 #0d0c10;
    min-width: 3rem;
    text-align: right;
  }
  .stage {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    min-height: 0;
  }
  .show {
    position: relative;
    flex: 1;
    min-height: 10rem;
    padding: 1rem;
    display: flex;
    --card: rgba(255, 255, 255, 0.06);
  }
  .buddy {
    position: absolute;
    right: 1rem;
    bottom: 0;
    height: 92%;
    max-height: 17rem;
    pointer-events: none;
    transform-origin: bottom center;
    img {
      height: 100%;
      filter: drop-shadow(0 6px 0 rgba(0, 0, 0, 0.3));
    }
    &.mood-think {
      animation: sway 3s ease-in-out infinite;
    }
    &.mood-cheer {
      animation: hop 0.5s ease-out 2;
    }
    &.mood-wow {
      animation: zoom 0.6s ease-out;
    }
    &.mood-oops {
      animation: wobble 0.5s ease-in-out;
    }
  }
  @keyframes sway {
    50% {
      transform: rotate(-2deg) translateY(-3px);
    }
  }
  @keyframes zoom {
    40% {
      transform: scale(1.15) rotate(3deg);
    }
  }
  @keyframes wobble {
    25% {
      transform: rotate(-6deg);
    }
    75% {
      transform: rotate(5deg);
    }
  }
  .combo {
    position: absolute;
    top: 0.8rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 2.6rem;
    font-weight: 800;
    color: var(--gold);
    text-shadow:
      3px 3px 0 #7a5400,
      0 0 18px rgba(255, 207, 63, 0.6);
    animation: comboPop 0.6s ease-out;
    z-index: 2;
  }
  @keyframes comboPop {
    0% {
      transform: translateX(-50%) scale(0.3);
      opacity: 0;
    }
    60% {
      transform: translateX(-50%) scale(1.25);
      opacity: 1;
    }
  }
  .corner-block {
    position: absolute;
    top: 0.7rem;
    left: 0.7rem;
    width: 3rem;
    opacity: 0.9;
  }
  .ask {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    background: rgba(0, 0, 0, 0.55);
    border: 3px solid #0d0c10;
    color: var(--text);
    font-size: 1.35rem;
    font-weight: 800;
    text-align: left;
    cursor: pointer;
    padding: 0.55rem 0.9rem;
    text-shadow: 1px 1px 0 #000;
    em {
      color: var(--gold);
    }
  }
  .choices {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.9rem;
    &.style-big {
      grid-template-columns: repeat(4, 1fr);
      .choice {
        font-size: 3.2rem;
        padding: 0.5rem;
      }
    }
    &.style-emoji {
      grid-template-columns: repeat(4, 1fr);
      .choice {
        font-size: 3.2rem;
      }
    }
    &.style-code .choice {
      font-size: 1.8rem;
      letter-spacing: 0.08em;
    }
  }
  .choice {
    background: #8b8b93;
    color: #fff;
    text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.5);
    border: 4px solid #0d0c10;
    box-shadow:
      inset 4px 4px 0 rgba(255, 255, 255, 0.35),
      inset -4px -4px 0 rgba(0, 0, 0, 0.35),
      0 6px 0 #0d0c10;
    padding: 0.9rem;
    font-size: 1.45rem;
    font-weight: 800;
    cursor: pointer;
    transition:
      transform 0.06s,
      filter 0.15s;
    &:hover:not(:disabled) {
      filter: brightness(1.15);
      background: #9d9da6;
    }
    &:active:not(:disabled) {
      transform: translateY(5px);
      box-shadow:
        inset 4px 4px 0 rgba(255, 255, 255, 0.3),
        inset -4px -4px 0 rgba(0, 0, 0, 0.35),
        0 1px 0 #0d0c10;
    }
    &.right {
      background: #5fbf3a;
      animation: pop 0.35s;
    }
    &.wrong {
      background: #c0392b;
      animation: shake 0.3s;
    }
    &.dim {
      opacity: 0.35;
    }
  }
  @keyframes pop {
    50% {
      transform: scale(1.08);
    }
  }
  @keyframes shake {
    25% {
      transform: translateX(-8px);
    }
    75% {
      transform: translateX(8px);
    }
  }
  .feedback {
    min-height: 3.6rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  .explain {
    color: #ffb4a8;
    font-weight: 800;
    font-size: 1.2rem;
    background: rgba(0, 0, 0, 0.55);
    padding: 0.4rem 0.8rem;
    &.good {
      color: #c8ffa0;
    }
  }
  .next {
    font-family: var(--pixel);
    background: var(--gold);
    color: #3b2a14;
    border: 4px solid #0d0c10;
    box-shadow:
      inset 3px 3px 0 rgba(255, 255, 255, 0.45),
      inset -3px -3px 0 rgba(0, 0, 0, 0.25),
      0 5px 0 #0d0c10;
    padding: 0.4rem 1.3rem;
    font-weight: 800;
    font-size: 1.7rem;
    cursor: pointer;
  }
  .result {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    text-align: center;
    text-shadow: 2px 2px 0 #0d0c10;
    h2 {
      font-size: 4.5rem;
      margin: 0;
      line-height: 1;
    }
  }
  .cheer {
    height: 14rem;
    animation: hop 0.7s ease-in-out 3;
    filter: drop-shadow(0 8px 0 rgba(0, 0, 0, 0.3));
    &.sad {
      animation: none;
      filter: grayscale(0.4) drop-shadow(0 8px 0 rgba(0, 0, 0, 0.3));
    }
  }
  @keyframes hop {
    50% {
      transform: translateY(-28px);
    }
  }
  .medal .star {
    font-size: 4.5rem;
    color: #3f3f46;
    margin: 0 0.2rem;
    &.on {
      color: var(--gold);
      text-shadow:
        4px 4px 0 #7a5400,
        0 0 20px rgba(255, 207, 63, 0.6);
    }
  }
  .verdict {
    font-size: 1.4rem;
    font-weight: 800;
    margin: 0.2rem 0;
  }
  .won {
    font-size: 1.6rem;
    font-weight: 900;
    color: var(--gold);
    margin: 0;
    span {
      font-size: 1rem;
      color: var(--muted);
    }
  }
  .minecraft {
    background: #3d8a22;
    border: 4px solid #0d0c10;
    padding: 0.7rem 1.2rem;
    font-weight: 800;
    font-size: 1.15rem;
    margin: 0.4rem 0;
  }
  .actions {
    display: flex;
    gap: 0.9rem;
    margin-top: 0.8rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  .gift {
    font-size: 17pt;
    font-weight: 800;
    color: #e11d48;
    animation: pop 0.6s ease-out;
  }
  .old {
    opacity: 0.8;
  }
  .teach-stage {
    flex: 1;
    min-height: 0;
  }
  .sheet-box {
    max-width: 560px;
    margin: 6pt auto;
    padding: 10pt 14pt;
    border-radius: 12pt;
    background: rgba(255, 251, 235, 0.95);
    color: #78350f;
    text-align: center;
    p {
      margin: 0 0 8pt;
    }
  }
  .sheet-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8pt;
    .print {
      text-decoration: none;
      display: inline-flex;
      align-items: center;
    }
    .code {
      width: 110px;
      padding: 6pt;
      font-size: 16pt;
      text-align: center;
      letter-spacing: 0.3em;
      border: 2px solid #d6d3d1;
      border-radius: 8pt;
      &.wrong {
        border-color: #ef4444;
      }
    }
    .ok {
      background: #16a34a;
      color: #fff;
    }
  }
</style>
