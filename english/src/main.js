import { createApp } from 'vue';
import App from './App.vue';
import { installTvNav } from './lib/tvNav.js';
import './style.css';
import { Capacitor } from '@capacitor/core';
import { MIA_ONLY } from './lib/edition.js';
import { App as CapApp } from '@capacitor/app';
import { startLock } from './lib/lock.js';

// App Android / Google TV: nút Back của remote quay lại màn trước; ở trang chủ thì về màn chọn bạn; ở màn chọn bạn thì thoát app.
let lastBack = 0;
const toast = (text) => {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = 'position:fixed;left:50%;bottom:2rem;transform:translateX(-50%);background:#3b2a5a;color:#fff;padding:.7rem 1.6rem;border-radius:999px;font:700 1.3rem var(--body,sans-serif);z-index:99;transition:opacity .3s';
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.style.opacity = '1';
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.style.opacity = '0'), 2600);
};
if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('tv-nav'); // hiện khung chọn ngay từ đầu trên TV
  CapApp.addListener('backButton', () => {
    if (document.querySelector('.screen.pick') || (MIA_ONLY && document.querySelector('.screen.home'))) {
      // bấm Back nhầm ở màn đầu thì không thoát ngay: phải bấm thêm lần nữa trong 3 giây
      if (Date.now() - lastBack < 3000) CapApp.exitApp();
      else {
        lastBack = Date.now();
        toast('Bấm Back lần nữa để thoát app');
      }
    }
    else if (document.querySelector('.screen.home, .screen.duo')) window.location.hash = '#/pick';
    else window.dispatchEvent(new Event('app-back'));
  });
}

// Cỡ chữ gốc theo màn hình: thiết kế 1280×720 (TV); điện thoại dọc thì theo chiều ngang.
const fit = () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const portrait = h > w * 1.1;
  const fs = portrait ? (w / 430) * 16 : Math.min(w / 1280, h / 720) * 16;
  document.documentElement.style.fontSize = fs + 'px';
  document.documentElement.classList.toggle('portrait', portrait);
};
document.documentElement.style.setProperty('--bg', 'url(img/bg.webp)');
fit();
window.addEventListener('resize', fit);
installTvNav();
createApp(App).mount('#app');
startLock();
