# English Steps — app học tiếng Anh cho bé (13/12/2026)

App mới, đứng riêng trong thư mục `english/` của repo Rainbow (Rainbow cũ giữ nguyên; bản lưu trữ ở nhánh `luu-tru-rainbow-2026-12-13`).
Chạy trên web (www.leocuong.com/rainbow/english/), điện thoại, và app Google TV (điều khiển bằng remote / tay cầm).

## Lộ trình (sếp chốt 13/12/2026)
Chặng 1 bảng chữ cái a→z → Chặng 2 phiên âm theo Letters and Sounds (s a t p, i n m d…, 23 âm ghép UK Year 1)
→ Chặng 3 ghép âm → Chặng 4 từ vựng, số, ngày, từ nhớ mặt chữ, đọc câu. Mỗi bài 10 câu đủ Nghe · Nói · Đọc · Viết,
chặng sau khó hơn (3 → 4 → 6 đáp án ở bài kiểm tra). Dữ liệu: `src/lib/vo-tieng-anh.json`, bài tập: `src/lib/phonics.js`.

## Sao, vở, ví quà
- 8/9/10 câu đúng = 1/2/3 sao. Chỉ cộng phần vượt kỷ lục của bài (2 → 3 sao: +1; đã 3 sao: +0).
- Bài có trang vở: làm xong trên màn hình → tô vở → ba mẹ nhập mã 6868 → sao mới vào ví.
- 1 sao = 1 cent; đủ 200 sao (2 €) bé chọn quà (ba mẹ nhập mã, trừ 200 sao) hoặc để dành.
- Chọn nhân vật Tin (bạn trai) hoặc Mia (bạn gái); mỗi nhân vật một hồ sơ, vở in riêng (`public/vo/tintin|mia`).
- Lưu trên máy (localStorage `english-steps-v1`).

## Vở in
`python3 scripts/vo-moi.py <Rainbow public/worksheets/vo> public/vo` — chép trang Bộ 1/Bộ 2, xếp lại trang Bộ 1 theo
thứ tự âm cho chặng 2, dựng vở ghép âm mới cho chặng 3, kèm ảnh xem trước .jpg.

## Giọng đọc
Tiếng Việt MiniMax `Vietnamese_kindhearted_girl`, tiếng Anh `English_Wiselady` (Anh–Anh), âm phonics buzzphonics (MIT).
File `public/sounds/<vi|en>/<id>.mp3` + `manifest.json` (id = `lineId` trong `src/lib/speech.js`).
Thêm câu: `COLLECT=1 npx vitest run tests/collect-lines.spec.js` → `/tmp/es-lines.json` → thu câu thiếu bằng `tts_vo.py` trên Mac.

## Chạy, kiểm thử, đóng gói
- `npm ci && npm run dev` · `npx vitest run` · `npm run build`
- App Android TV: GitHub Actions `english-apk.yml` build APK và đăng ở release `english-apk`.
  Cài lên TV: `adb connect <IP TV>:5555 && adb install -r english-steps.apk`.
