# Khoá YouTube / GeForce NOW tới khi xong nhiệm vụ hôm nay

Sếp chốt 13/12/2026: mỗi ngày bé phải đạt **3 sao ở 1 bài** trong English Steps thì mới mở được YouTube, YouTube Kids, GeForce NOW. Ba mẹ nhập mã **6868** ở màn khoá để mở cho cả ngày hôm đó.

## Cách hoạt động
- App Android có dịch vụ Trợ năng `LockService`. Khi một app trong danh sách khoá lên màn hình mà hôm nay chưa mở khoá, English Steps được đưa lên với màn "… đang khoá".
- Một trong hai bé (Tin hoặc Mia) xong nhiệm vụ là TV mở khoá tới hết ngày. Qua nửa đêm khoá lại.
- Danh sách app khoá nằm ở `src/lib/lock.js` (`LOCKED_APPS`).

## Bật dịch vụ (cần làm lại sau mỗi lần gỡ–cài app)
```sh
adb shell settings put secure enabled_accessibility_services com.leocuong.englishsteps/com.leocuong.englishsteps.LockService
adb shell settings put secure accessibility_enabled 1
```
Kiểm tra: `adb shell settings get secure enabled_accessibility_services`.

## Giới hạn
- Người biết vào Cài đặt › Trợ năng có thể tắt dịch vụ. Bé nhỏ khó tự tìm, nhưng không chặn tuyệt đối được như Family Link.
- Gỡ–cài app (mỗi bản APK ký khoá debug mới) làm tắt dịch vụ: phải chạy lại 2 lệnh trên.
- Bản tablet của Mia không có khoá này.
