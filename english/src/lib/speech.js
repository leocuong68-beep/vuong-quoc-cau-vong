// Đọc lời trong app: tiếng Việt (giọng MiniMax Vietnamese_kindhearted_girl), tiếng Anh–Anh (English_Wiselady).
// Một câu là danh sách phần [{ text, lang }] đọc nối nhau. File thu sẵn ở sounds/<lang>/<id>.mp3,
// liệt kê trong sounds/<lang>/manifest.json; câu chưa thu thì dùng giọng của máy.
const LOCALES = { vi: 'vi-VN', en: 'en-GB' };

// Cùng hàm băm với app Rainbow (scripts/tts_vo.py) nên tên file khớp.
export const lineId = (lang, text) => {
  let h = 2166136261;
  const s = lang + '|' + text;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};

const manifests = {};
const loadManifest = (lang) => {
  if (!manifests[lang])
    manifests[lang] = fetch('sounds/' + lang + '/manifest.json')
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []);
  return manifests[lang];
};

const pickVoice = (locale) => {
  try {
    const voices = window.speechSynthesis.getVoices();
    return voices.find((v) => v.lang === locale && /Google|Premium|Enhanced/i.test(v.name)) || voices.find((v) => v.lang === locale) || voices.find((v) => v.lang && v.lang.startsWith(locale.slice(0, 2))) || null;
  } catch (e) {
    return null;
  }
};

export const Speech = {
  token: 0,
  audio: null,
  stop() {
    this.token++;
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {
      // máy không có giọng đọc
    }
  },
  async say(parts) {
    if (!parts) return;
    const list = (Array.isArray(parts) ? parts : [parts]).filter((p) => p && (p.text || p.file || p.pause));
    const have = { vi: await loadManifest('vi'), en: await loadManifest('en') };
    this.stop();
    const token = this.token;
    for (const part of list) {
      if (token !== this.token) return;
      if (part.pause) {
        await new Promise((r) => setTimeout(r, part.pause));
        continue;
      }
      if (part.file) {
        await this.playFile(part.file, token, null);
        continue;
      }
      const id = lineId(part.lang, part.text);
      if ((have[part.lang] || []).includes(id)) await this.playFile('sounds/' + part.lang + '/' + id + '.mp3', token, part);
      else if (!part.onlyRecorded) await this.browserVoice(part, token);
    }
  },
  playFile(src, token, part) {
    return new Promise((resolve) => {
      const audio = new Audio(src);
      this.audio = audio;
      audio.addEventListener('ended', resolve, { once: true });
      audio.addEventListener('error', () => (part && token === this.token ? this.browserVoice(part, token).then(resolve) : resolve()), { once: true });
      const p = audio.play();
      if (p && p.catch) p.catch(() => resolve());
    });
  },
  browserVoice(part, token) {
    return new Promise((resolve) => {
      try {
        const synth = window.speechSynthesis;
        if (!synth || token !== this.token) return resolve();
        const u = new SpeechSynthesisUtterance(part.text);
        u.lang = LOCALES[part.lang] || part.lang;
        const v = pickVoice(u.lang);
        if (v) u.voice = v;
        u.rate = part.slow ? 0.7 : 0.92;
        u.onend = resolve;
        u.onerror = resolve;
        synth.speak(u);
        setTimeout(resolve, 600 + part.text.length * 140);
      } catch (e) {
        resolve();
      }
    });
  },
};

export const vi = (text) => ({ text, lang: 'vi' });
// nghỉ để bé đọc theo
export const pause = (ms) => ({ pause: ms });
// đọc mẫu 3 lần, mỗi lần chừa chỗ cho bé đọc theo (sếp chốt 13/12/2026)
export const repeat3 = (parts, gap = 2600) => [...parts, pause(gap), ...parts, pause(gap), ...parts];
export const en = (text, slow) => ({ text, lang: 'en', slow });
// âm phonics thu sẵn (buzzphonics, MIT)
export const phon = (g) => ({ file: 'sounds/phonics/' + g + '.mp3' });
