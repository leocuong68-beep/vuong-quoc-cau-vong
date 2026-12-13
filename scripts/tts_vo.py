# Giọng cho khóa tiếng Anh theo 2 bộ vở (13/12/2026), MiniMax speech-2.8-hd.
#   academy:     vi Coach Leo Cường (clone, 0.92) · en English_Wiselady (0.95, Anh–Anh) · el Wiselady + Greek (0.9)
#   academy_mia: vi + el Lovely_Girl (0.9, happy)   (tiếng Anh của Mia dùng chung academy/en)
#   academy_anh: lời tiếng Việt của môn Tiếng Anh, một giọng miền Nam chung (sếp chọn 13/12/2026)
# Chạy trên Mac mini (khóa ở ~/.config/leo/keys.env, không in khóa):
#   caffeinate -dimsu python3 tts_vo.py vo-lines.json out/ [--sample 10]
# Ra: out/<dir>/<lang>/<key>.mp3 ; chạy lại bỏ qua file đã có.
import json, os, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

env = {}
for line in open(os.path.expanduser(os.environ.get('LEO_KEYS', '~/.config/leo/keys.env'))):
    m = re.match(r'\s*(?:export\s+)?(\w+)=(.*)', line)
    if m:
        env[m.group(1)] = m.group(2).strip().strip('"').strip("'")
KEY = env.get('MINIMAX_PLAN_API_KEY') or env['MINIMAX_API_KEY']
BOOST = {'en': 'English', 'vi': 'Vietnamese', 'el': 'Greek'}
VOICE = {
    ('academy', 'vi'): {'voice_id': 'moss_audio_46ffd69b-b53a-11f1-a71a-3a983f386bd3', 'speed': 0.92, 'vol': 1, 'pitch': 0},
    ('academy', 'en'): {'voice_id': 'English_Wiselady', 'speed': 0.95, 'vol': 1, 'pitch': 0},
    ('academy', 'el'): {'voice_id': 'English_Wiselady', 'speed': 0.9, 'vol': 1, 'pitch': 0},
    ('academy_mia', 'vi'): {'voice_id': 'Lovely_Girl', 'speed': 0.9, 'vol': 1, 'pitch': 0, 'emotion': 'happy'},
    ('academy_mia', 'el'): {'voice_id': 'Lovely_Girl', 'speed': 0.9, 'vol': 1, 'pitch': 0, 'emotion': 'happy'},
    ('academy_anh', 'vi'): {'voice_id': os.environ.get('VO_VI_VOICE', 'Vietnamese_kindhearted_girl'), 'speed': 0.95, 'vol': 1, 'pitch': 0},
}


def tts(l, out):
    # một từ đơn lẻ (cat, Monday): thêm dấu chấm để giọng đọc trọn, không kéo dài
    text = l['text'] if re.search(r'[.?!]$', l['text']) else l['text'] + '.'
    body = {"model": "speech-2.8-hd", "text": text, "stream": False, "language_boost": BOOST[l['lang']],
            "voice_setting": VOICE[(l['dir'], l['lang'])],
            "audio_setting": {"sample_rate": 32000, "bitrate": 64000, "format": "mp3", "channel": 1}}
    req = urllib.request.Request("https://api.minimax.io/v1/t2a_v2", data=json.dumps(body).encode(),
                                 headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=60))
    br = r.get('base_resp', {})
    if br.get('status_code') != 0 or not r.get('data', {}).get('audio'):
        return br
    open(out, 'wb').write(bytes.fromhex(r['data']['audio']))
    return None


src, root = sys.argv[1], sys.argv[2]
lines = [l for l in json.load(open(src)) if (l['dir'], l['lang']) in VOICE]
if '--sample' in sys.argv:
    lines = lines[:int(sys.argv[sys.argv.index('--sample') + 1])]
bad = []


def path(l):
    return os.path.join(root, l['dir'], l['lang'], l['key'] + '.mp3')


def work(l):
    out = path(l)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.exists(out) and os.path.getsize(out) > 1000:
        return
    err = None
    for _ in range(4):
        try:
            err = tts(l, out)
        except Exception as e:
            err = {'error': type(e).__name__}
        if not err:
            return
        time.sleep(9 if err.get('status_code') == 1002 else 2)
    bad.append((l['key'], l['text'], err))


with ThreadPoolExecutor(8) as ex:
    list(ex.map(work, lines))
print('xong', sum(os.path.exists(path(l)) for l in lines), '/', len(lines), 'loi', len(bad), bad[:3])
