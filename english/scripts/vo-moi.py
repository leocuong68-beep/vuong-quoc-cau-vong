"""Vở in khớp app English Steps (13/12/2026, sếp duyệt sửa vở cho đồng bộ).

    python3 scripts/vo-moi.py <thư mục vở Rainbow public/worksheets/vo> public/vo

- Chặng 1 (a→z), âm ghép, số, ngày, từ nhớ, câu: dùng nguyên trang vở Bộ 1 / Bộ 2 của từng bé.
- Chặng 2 (s a t p, i n m d…): lấy trang chữ của Bộ 1, xếp lại theo thứ tự âm của app.
- Chặng 3 (ghép âm): vở mới, mỗi bài 2 trang (tập viết từ + bài tập), cùng kiểu vở Rainbow.
- Mỗi bài thêm ảnh xem trước .jpg (trang đầu) để hiện trên TV.
"""
import os
import shutil
import sys

import pypdfium2 as pdfium

sys.path.insert(0, os.path.dirname(__file__))
import tracing as T  # noqa: E402
import worksheets as WS  # noqa: E402
from reportlab.pdfgen import canvas  # noqa: E402

AZ = "abcdefghijklmnopqrstuvwxyz"
ABC = ["abcdefg", "hijklmn", "opqrstu", "vwxyz"]
SOUNDS = ["satp", "inmd", "gock", "eurhb", "fljvw", "xyzq"]
BLEND = {
    "gh1": ("Ghép âm: s a t p i n m d", "sat tap map pan dad pin sit man mat tin nap"),
    "gh2": ("Ghép âm: g o c k e u r h b", "cat dog pig bed hen bug bus cup sun hat rat red cap pot hut bin net"),
    "gh3": ("Ghép âm: f l j v w x y z, ck ll ss", "fox box six leg log jet van web zip yes fan duck sock bell doll kiss hill quiz"),
    "gh4": ("Ghép âm: ch, sh, th, ng", "chick chips chess fish ship shell bath king ring sing"),
    "gh5": ("Ghép âm: vần dài", "rain train snail tree bee feet light night boat goat coat moon spoon zoo book cook foot car star park fork corn"),
    "gh6": ("Ghép âm: ur, ow, oi, ear, air, er", "purse nurse hurt cow owl town crown coin oil ear hear hair fair letter hammer"),
    "gh7": ("Ghép âm: cụm phụ âm", "frog drum gift hand tent grass glass clock dress spring storm star"),
}
KIDS = {"tintin": "Tin Tin", "mia": "Mia"}


def letter_page(src_dir, ch):
    g = next(i for i, s in enumerate(ABC) if ch in s)
    return os.path.join(src_dir, "ph-abc%d.pdf" % (g + 1)), ABC[g].index(ch)


def thumb(pdf, jpg):
    d = pdfium.PdfDocument(pdf)
    d[0].render(scale=1.2).to_pil().convert("RGB").save(jpg, quality=78)


def main(src, out):
    import json

    vi = json.load(open(os.path.join(os.path.dirname(__file__), "..", "src", "lib", "vo-tieng-anh.json"), encoding="utf-8"))["tu"]
    footer = T.footer
    T.footer = lambda c, n: (c.setFont("DV", 8), c.setFillColorRGB(0.55, 0.58, 0.65), c.drawRightString(T.W - T.M, T.M - 6 * T.mm, "English Steps · Vở ghép âm · %d" % n))
    for kid in KIDS:
        sdir, odir = os.path.join(src, kid), os.path.join(out, kid)
        os.makedirs(odir, exist_ok=True)
        for f in sorted(os.listdir(sdir)):
            if f.endswith(".pdf"):
                shutil.copy(os.path.join(sdir, f), os.path.join(odir, f))
        for i, group in enumerate(SOUNDS):
            dst = pdfium.PdfDocument.new()
            for ch in group:
                path, k = letter_page(sdir, ch)
                dst.import_pages(pdfium.PdfDocument(path), [k])
            dst.save(os.path.join(odir, "ph-am%d.pdf" % (i + 1)))
        for key, (title, words) in BLEND.items():
            ws = words.split()
            mia_ws = ws[::2]
            spec = {"key": key, "title": title, "tin": ws if kid == "tintin" else mia_ws, "mia": (mia_ws if kid == "mia" else ws)[:2], "sounds": [], "sentences": [], "tricky": [], "vi": {w: (vi.get(w) or {}).get("vi", "") for w in ws}}
            path = os.path.join(odir, "ph-%s.pdf" % key)
            c = canvas.Canvas(path, pagesize=T.A4)
            c.setTitle("Vở ghép âm · " + title)
            WS.words_sheet(c, spec, 1)
            c.save()
        for f in os.listdir(odir):
            if f.endswith(".pdf"):
                thumb(os.path.join(odir, f), os.path.join(odir, f[:-4] + ".jpg"))
    T.footer = footer
    print("ok", out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
