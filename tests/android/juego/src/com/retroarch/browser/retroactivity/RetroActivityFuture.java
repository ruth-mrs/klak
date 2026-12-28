package com.retroarch.browser.retroactivity;

import android.app.Activity;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import java.net.DatagramPacket;
import java.net.DatagramSocket;

/** Hace de RetroArch en la prueba: un juego que cuenta fotogramas, se para al perder la pantalla y contesta a los comandos de red. Todo lo apunta en el registro como «JUEGO …». */
public class RetroActivityFuture extends Activity {
    private boolean corre; private int n; private String ultimo = ""; private DatagramSocket red; private Thread hilo;
    private void di(String s) { Log.i("JUEGO", s); }

    @Override public void onCreate(Bundle b) {
        super.onCreate(b); di("abre rom=" + getIntent().getStringExtra("ROM"));
        final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setTextSize(64);
        setContentView(new View(this) {
            @Override protected void onDraw(Canvas c) {
                int w = getWidth(), h = getHeight(); c.drawColor(Color.rgb(40, 96, 170));
                for (int i = 0; i < 14; i++) for (int j = 0; j < 8; j++) { p.setColor(Color.HSVToColor(new float[] { (i * 40 + j * 25) % 360, .6f, (i + j) % 2 == 0 ? .9f : .6f })); c.drawRect(i * w / 14f, j * h / 8f, (i + 1) * w / 14f, (j + 1) * h / 8f, p); }
                p.setColor(Color.WHITE); c.drawCircle((n * 7) % w, h / 2f, 60, p); p.setColor(Color.BLACK); c.drawText("fotograma " + n + "  " + ultimo, 60, h - 60, p);
                if (corre) { n++; postInvalidateOnAnimation(); }
            }
        });
    }
    @Override protected void onNewIntent(android.content.Intent i) { super.onNewIntent(i); di("otra vez rom=" + i.getStringExtra("ROM")); }
    @Override protected void onResume() { super.onResume(); corre = true; di("sigue " + n); getWindow().getDecorView().findViewById(android.R.id.content).postInvalidate(); ((android.view.ViewGroup) findViewById(android.R.id.content)).getChildAt(0).invalidate(); escucha(); }
    @Override protected void onPause() { corre = false; di("para " + n); super.onPause(); }
    @Override protected void onStop() { di("oculto"); super.onStop(); }
    @Override protected void onDestroy() { di("cierra"); if (red != null) red.close(); super.onDestroy(); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); di("foco " + f); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) { if (e.getAction() == KeyEvent.ACTION_DOWN) { ultimo = KeyEvent.keyCodeToString(e.getKeyCode()); di("tecla " + ultimo); } return e.getKeyCode() != KeyEvent.KEYCODE_BACK || super.dispatchKeyEvent(e); }

    private void escucha() {
        if (hilo != null) return;
        hilo = new Thread() { @Override public void run() {
            try {
                red = new DatagramSocket(55355); byte[] b = new byte[512];
                while (true) {
                    DatagramPacket p = new DatagramPacket(b, b.length); red.receive(p); String s = new String(p.getData(), 0, p.getLength()).trim(); if (!corre) continue; di("orden " + s);
                    if (s.equals("GET_STATUS")) { byte[] r = ("GET_STATUS PLAYING prueba,juego,crc32=0\n").getBytes(); red.send(new DatagramPacket(r, r.length, p.getAddress(), p.getPort())); }
                    if (s.equals("QUIT")) { runOnUiThread(new Runnable() { public void run() { finishAndRemoveTask(); } }); }
                }
            } catch (Exception e) { di("red " + e); }
        } }; hilo.start();
    }
}
