<template>
  <component :is="view" :key="routeKey" v-bind="params" @go="go" @back="back" />
</template>

<script>
  import Pick from './screens/Pick.vue';
  import Home from './screens/Home.vue';
  import Stage from './screens/Stage.vue';
  import Teach from './screens/Teach.vue';
  import Quiz from './screens/Quiz.vue';
  import Result from './screens/Result.vue';
  import Book from './screens/Book.vue';
  import Wallet from './screens/Wallet.vue';
  import { state, character } from './lib/store.js';
  import { Speech } from './lib/speech.js';

  const VIEWS = { pick: Pick, home: Home, stage: Stage, teach: Teach, quiz: Quiz, result: Result, book: Book, wallet: Wallet };
  const parse = () => {
    const parts = (window.location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] || '', arg: decodeURIComponent(parts[1] || '') };
  };

  export default {
    name: 'App',
    data() {
      return { route: parse(), tick: 0 };
    },
    computed: {
      name() {
        const n = this.route.name;
        if (!state.current || !VIEWS[n]) return state.current && n !== 'pick' ? 'home' : 'pick';
        return n;
      },
      view() {
        return VIEWS[this.name];
      },
      params() {
        return this.name === 'stage' ? { n: Number(this.route.arg) || 1 } : ['teach', 'quiz', 'result', 'book'].includes(this.name) ? { id: this.route.arg } : {};
      },
      routeKey() {
        return this.name + '/' + this.route.arg + '/' + this.tick;
      },
    },
    created() {
      window.addEventListener('hashchange', () => {
        Speech.stop();
        this.route = parse();
      });
      // remote TV: nút Back / Esc / nút B của tay cầm
      window.addEventListener('app-back', () => this.back());
      if (state.current) window.__kidName = character().kidName;
    },
    methods: {
      go(path, replace) {
        Speech.stop();
        const h = '#/' + path;
        if (replace) window.location.replace(h);
        else window.location.hash = h;
        if (window.location.hash === h) this.tick++;
      },
      back() {
        Speech.stop();
        if (this.name === 'pick') return;
        if (this.name === 'home') return this.go('pick');
        if (window.history.length > 1) window.history.back();
        else this.go('home', true);
      },
    },
  };
</script>
