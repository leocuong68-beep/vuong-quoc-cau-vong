import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
// base './': chạy được ở /rainbow/english/, GitHub Pages /english/ và trong app Android TV.
export default defineConfig({ base: './', plugins: [vue({ template: { transformAssetUrls: false } })], test: { environment: 'jsdom' } });
