package com.leocuong.englishsteps;

import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PadPlugin.class);
        super.onCreate(savedInstanceState);
    }

    private static boolean fromPad(KeyEvent e) {
        int s = e.getSource();
        return (s & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (s & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
    }

    private static String nameOf(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: return "cross";
            case KeyEvent.KEYCODE_BUTTON_B: return "circle";
            case KeyEvent.KEYCODE_BUTTON_X: return "square";
            case KeyEvent.KEYCODE_BUTTON_Y: return "triangle";
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "right";
            case KeyEvent.KEYCODE_BUTTON_START: return "start";
            case KeyEvent.KEYCODE_BUTTON_SELECT: return "select";
            default: return "other";
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        PadPlugin p = PadPlugin.instance;
        if (PadPlugin.capture && p != null && fromPad(e)) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) {
                InputDevice d = e.getDevice();
                p.send(e.getDeviceId(), nameOf(e.getKeyCode()), e.getKeyCode(), d != null ? d.getDescriptor() : "");
            }
            return true; // màn thi đua tự xử lý, không để WebView / nút Back nhận
        }
        return super.dispatchKeyEvent(e);
    }
}
