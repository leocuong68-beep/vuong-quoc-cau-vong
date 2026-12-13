"""Tách trang vở tập tô (Bộ 1, Bộ 2) theo từng bài Tiếng Anh (13/12/2026).

    node scripts/make-worksheets.mjs > /tmp/worksheets.json
    python3 scripts/vo-split.py /tmp/worksheets.json <thư mục có 4 PDF vở> public/worksheets/vo

Trang được chụp lại thành ảnh 150 dpi (JPEG) cho nhẹ: bản vector ~450 KB/trang, ảnh ~200 KB/trang.
Vở: Vo-tap-to-tieng-Anh-Bo-<1|2>-<TinTin|Mia>.pdf (Bộ 1: trang 1–26 = a–z; Bộ 2: 1–23 âm ghép,
24–25 số, 26 ngày, 27–30 từ nhớ mặt chữ, 31–32 câu). Ra: <out>/<tintin|mia>/<bài>.pdf.
"""
import json
import os
import sys

import pypdfium2 as pdfium

KID = {"tin": ("tintin", "TinTin"), "mia": ("mia", "Mia")}


def main(spec_path, src_dir, out_dir):
    books = {}
    for spec in json.load(open(spec_path, encoding="utf-8")):
        kid, name = KID[spec["level"]]
        bo = spec["vo"]["bo"]
        key = (bo, name)
        if key not in books:
            books[key] = pdfium.PdfDocument(os.path.join(src_dir, f"Vo-tap-to-tieng-Anh-Bo-{bo}-{name}.pdf"))
        imgs = [books[key][p - 1].render(scale=150 / 72).to_pil().convert("RGB") for p in spec["vo"]["pages"]]
        os.makedirs(os.path.join(out_dir, kid), exist_ok=True)
        imgs[0].save(os.path.join(out_dir, kid, spec["key"] + ".pdf"), save_all=True, append_images=imgs[1:],
                     resolution=150, quality=75, title=f"{spec['title']} — vở Bộ {bo}")
    print("ok", out_dir)


if __name__ == "__main__":
    main(*sys.argv[1:4])
