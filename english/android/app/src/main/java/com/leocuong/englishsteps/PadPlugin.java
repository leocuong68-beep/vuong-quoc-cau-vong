package com.leocuong.englishsteps;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Màn "Tin & Mia thi đua": nhận phím của từng tay cầm riêng (theo deviceId),
 * vì WebView gộp phím của mọi tay cầm làm một.
 */
@CapacitorPlugin(name = "Pad")
public class PadPlugin extends Plugin {
    static volatile boolean capture = false;
    static PadPlugin instance;

    @Override
    public void load() {
        instance = this;
    }

    @PluginMethod
    public void setCapture(PluginCall call) {
        capture = Boolean.TRUE.equals(call.getBoolean("on", false));
        call.resolve();
    }

    void send(String id, String device, String action) {
        JSObject d = new JSObject();
        d.put("id", id);
        d.put("device", device);
        d.put("action", action);
        notifyListeners("padkey", d);
    }
}
