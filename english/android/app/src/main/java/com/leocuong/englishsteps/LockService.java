package com.leocuong.englishsteps;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.util.Log;
import android.view.accessibility.AccessibilityEvent;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Canh app đang mở trên TV. App trong danh sách khoá (YouTube, GeForce NOW…) mà hôm nay chưa mở khoá
 * thì đưa English Steps lên màn "Nhiệm vụ hôm nay". Bật bằng adb (Cài đặt › Trợ năng), xem english/TV-KHOA-APP.md.
 */
public class LockService extends AccessibilityService {
    private static final String TAG = "EnglishLock";
    private long lastAt = 0;
    private String lastPkg = "";

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED || event.getPackageName() == null) return;
        String pkg = event.getPackageName().toString();
        if (pkg.equals(getPackageName()) || !LockPlugin.isBlocked(this, pkg)) return;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        if (today.equals(LockPlugin.prefs(this).getString("unlocked", ""))) return;
        long now = System.currentTimeMillis();
        if (pkg.equals(lastPkg) && now - lastAt < 1500) return; // một app báo nhiều cửa sổ liền nhau
        lastPkg = pkg;
        lastAt = now;
        Log.i(TAG, "chặn " + pkg);
        LockPlugin.pendingPkg = pkg;
        if (LockPlugin.instance != null) LockPlugin.instance.notifyLocked(pkg);
        Intent i = new Intent(this, MainActivity.class);
        i.putExtra("locked", pkg);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        startActivity(i);
    }

    @Override
    public void onInterrupt() {}
}
