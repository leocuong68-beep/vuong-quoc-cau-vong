package com.leocuong.englishsteps;

import android.os.Bundle;
import android.util.Log;
import android.util.SparseArray;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "EnglishPad";
    // hướng đang giữ của từng tay cầm (cần analog / D-pad dạng trục), để chỉ báo một lần mỗi lần gạt
    private final SparseArray<String> heldDir = new SparseArray<>();

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PadPlugin.class);
        registerPlugin(LockPlugin.class);
        super.onCreate(savedInstanceState);
    }

    /** Tay cầm thật có cần analog (JOYSTICK). Remote TV cũng báo GAMEPAD nhưng không có JOYSTICK. */
    private static boolean isController(InputDevice d) {
        return d != null && !d.isVirtual() && d.supportsSource(InputDevice.SOURCE_JOYSTICK);
    }

    private static String actionOf(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "right";
            case KeyEvent.KEYCODE_BUTTON_A:
            case KeyEvent.KEYCODE_BUTTON_1:
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
                return "ok";
            case KeyEvent.KEYCODE_BUTTON_B:
            case KeyEvent.KEYCODE_BUTTON_2:
            case KeyEvent.KEYCODE_BACK:
            case KeyEvent.KEYCODE_ESCAPE:
                return "cancel";
            case KeyEvent.KEYCODE_BUTTON_Y:
            case KeyEvent.KEYCODE_BUTTON_4:
                return "reset";
            case KeyEvent.KEYCODE_BUTTON_X:
            case KeyEvent.KEYCODE_BUTTON_3:
                return "exit";
            default: return "other";
        }
    }

    private static String id(InputDevice d, int deviceId) {
        String s = d != null ? d.getDescriptor() : null;
        return s != null && !s.isEmpty() ? s : String.valueOf(deviceId);
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        PadPlugin p = PadPlugin.instance;
        InputDevice d = e.getDevice();
        if (PadPlugin.capture && p != null && isController(d)) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) {
                String a = actionOf(e.getKeyCode());
                Log.d(TAG, "key " + e.getKeyCode() + " -> " + a + " from " + d.getName() + " #" + e.getDeviceId());
                p.send(id(d, e.getDeviceId()), d.getName(), a);
            }
            return true; // màn thi đua tự xử lý
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent e) {
        PadPlugin p = PadPlugin.instance;
        InputDevice d = e.getDevice();
        if (PadPlugin.capture && p != null && isController(d) && e.getAction() == MotionEvent.ACTION_MOVE) {
            float x = e.getAxisValue(MotionEvent.AXIS_HAT_X);
            float y = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
            if (Math.abs(x) < 0.5f && Math.abs(y) < 0.5f) {
                x = e.getAxisValue(MotionEvent.AXIS_X);
                y = e.getAxisValue(MotionEvent.AXIS_Y);
            }
            String dir = null;
            if (Math.abs(x) >= Math.abs(y)) {
                if (x > 0.6f) dir = "right";
                else if (x < -0.6f) dir = "left";
            } else {
                if (y > 0.6f) dir = "down";
                else if (y < -0.6f) dir = "up";
            }
            int key = e.getDeviceId();
            String was = heldDir.get(key);
            if (dir == null) heldDir.remove(key);
            else if (!dir.equals(was)) {
                heldDir.put(key, dir);
                Log.d(TAG, "axis -> " + dir + " from " + d.getName() + " #" + key);
                p.send(id(d, key), d.getName(), dir);
            }
            return true;
        }
        return super.dispatchGenericMotionEvent(e);
    }
}
