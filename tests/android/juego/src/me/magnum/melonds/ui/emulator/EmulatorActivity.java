package me.magnum.melonds.ui.emulator;

import android.app.Presentation;
import android.graphics.Color;
import android.hardware.display.DisplayManager;
import android.os.Bundle;
import android.view.Display;
import android.widget.TextView;

/** Hace de melonDS: el mismo juego de prueba, ocupando también la segunda pantalla. */
public class EmulatorActivity extends com.retroarch.browser.retroactivity.RetroActivityFuture {
    private Presentation abajo;
    @Override protected void onResume() {
        super.onResume(); if (abajo != null) return;
        for (Display d : getSystemService(DisplayManager.class).getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) { abajo = new Presentation(this, d); TextView t = new TextView(this); t.setText("PANTALLA TÁCTIL DEL JUEGO"); t.setTextSize(40); t.setBackgroundColor(Color.rgb(20, 120, 60)); abajo.setContentView(t); abajo.show(); android.util.Log.i("JUEGO", "abajo si"); return; }
    }
    @Override protected void onStop() { if (abajo != null) { abajo.dismiss(); abajo = null; android.util.Log.i("JUEGO", "abajo no"); } super.onStop(); }
}
