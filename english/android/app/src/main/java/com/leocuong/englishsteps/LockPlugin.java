package com.leocuong.englishsteps;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/**
 * Nhiệm vụ hôm nay (sếp chốt 13/12/2026): chưa đạt 3 sao thì YouTube / GeForce NOW bị khoá.
 * Phần web báo ngày đã mở khoá (xong nhiệm vụ hoặc ba mẹ nhập mã 6868) và danh sách app khoá; LockService đọc ở đây.
 */
@CapacitorPlugin(name = "Lock")
public class LockPlugin extends Plugin {
    static final String PREFS = "lock";
    static LockPlugin instance;
    /** app vừa bị chặn, chờ phần web mở màn khoá */
    static volatile String pendingPkg = null;

    @Override
    public void load() {
        instance = this;
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void setState(PluginCall call) {
        SharedPreferences.Editor e = prefs(getContext()).edit();
        e.putString("unlocked", call.getString("unlocked", ""));
        JSArray apps = call.getArray("apps");
        if (apps != null) e.putString("apps", apps.toString());
        e.apply();
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        String on = Settings.Secure.getString(getContext().getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        String me = new ComponentName(getContext(), LockService.class).flattenToString();
        r.put("serviceOn", on != null && on.contains(me));
        r.put("pending", pendingPkg);
        call.resolve(r);
    }

    @PluginMethod
    public void takePending(PluginCall call) {
        JSObject r = new JSObject();
        r.put("pkg", pendingPkg);
        pendingPkg = null;
        call.resolve(r);
    }

    /** mở lại app vừa bị chặn (sau khi ba mẹ nhập mã) */
    @PluginMethod
    public void open(PluginCall call) {
        String pkg = call.getString("pkg", "");
        Intent i = pkg.isEmpty() ? null : getContext().getPackageManager().getLeanbackLaunchIntentForPackage(pkg);
        if (i == null && !pkg.isEmpty()) i = getContext().getPackageManager().getLaunchIntentForPackage(pkg);
        if (i != null) {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve();
    }

    void notifyLocked(String pkg) {
        JSObject d = new JSObject();
        d.put("pkg", pkg);
        notifyListeners("locked", d, true);
    }

    static boolean isBlocked(Context c, String pkg) {
        try {
            org.json.JSONArray a = new org.json.JSONArray(prefs(c).getString("apps", "[]"));
            for (int i = 0; i < a.length(); i++) if (pkg.equals(a.getString(i))) return true;
        } catch (JSONException ignored) {
        }
        return false;
    }
}
