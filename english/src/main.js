import { createApp } from 'vue';
import App from './App.vue';
import { installTvNav } from './lib/tvNav.js';
import './style.css';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

// App Android / Google TV: nút Back của remote quay lại màn trước; ở trang chủ thì về màn chọn bạn; ở màn chọn bạn thì thoát app.
if (Capacitor.isNativePlatform()) {
  CapApp.addListener('backButton', () => {
    if (document.querySelector('.screen.pick')) CapApp.exitApp();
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
