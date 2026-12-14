// Mục 8 (sếp 13/12/2026): chưa xong nhiệm vụ hôm nay (1 bài 3 sao) thì khoá YouTube / GeForce NOW trên TV.
// Phần Android (LockService, dịch vụ Trợ năng) chặn app; ở đây báo cho nó biết hôm nay đã mở khoá chưa.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { watch } from 'vue';
import { state } from './store.js';
import { today, tvUnlocked } from './daily.js';
import { MIA_ONLY } from './edition.js';

export const LOCKED_APPS = [
  'com.google.android.youtube.tv', // YouTube (Google TV)
  'com.google.android.youtube.tvkids', // YouTube Kids
  'com.nvidia.geforcenow', // GeForce NOW
];
export const APP_NAMES = { 'com.google.android.youtube.tv': 'YouTube', 'com.google.android.youtube.tvkids': 'YouTube Kids', 'com.nvidia.geforcenow': 'GeForce NOW' };

const on = Capacitor.isNativePlatform() && !MIA_ONLY;
const Lock = on ? registerPlugin('Lock') : null;

export const syncLock = () => {
  if (!Lock) return;
  Lock.setState({ unlocked: tvUnlocked() ? today() : '', apps: LOCKED_APPS }).catch(() => {});
};
export const openApp = (pkg) => Lock && pkg && Lock.open({ pkg }).catch(() => {});
export const lockStatus = () => (Lock ? Lock.status().catch(() => ({ serviceOn: false })) : Promise.resolve({ serviceOn: false, web: true }));

export const startLock = () => {
  if (!Lock) return;
  syncLock();
  watch(state, syncLock, { deep: true });
  // qua nửa đêm: phần web vẫn mở thì báo lại
  setInterval(syncLock, 5 * 60 * 1000);
  const show = (pkg) => pkg && (window.location.hash = '#/lock/' + encodeURIComponent(pkg));
  Lock.addListener('locked', (e) => show(e.pkg));
  Lock.takePending().then((r) => show(r && r.pkg)).catch(() => {});
};
