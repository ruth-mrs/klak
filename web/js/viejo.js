(function () {
  var W = window, C = W.CSS && W.CSS.supports, ok = C && CSS.supports('selector(:has(a))') && CSS.supports('container-type', 'size') && CSS.supports('translate', '1px') && 'structuredClone' in W && 'inert' in document.documentElement; if (ok) return;
  if (W.parent !== W) return; W.__viejo = true; var url = 'https://play.google.com/store/apps/details?id=com.google.android.webview';
  var T = { es: ['Falta una actualización', 'Este aparato tiene una versión antigua de «WebView del sistema Android», la pieza con la que se dibujan los menús.', 'Actualízala en Play Store y vuelve a abrir la app.', 'Abrir Play Store'],
    en: ['An update is missing', 'This device has an old version of “Android System WebView”, the part that draws the menus.', 'Update it in the Play Store and open the app again.', 'Open Play Store'],
    fr: ['Il manque une mise à jour', 'Cet appareil a une ancienne version de « WebView du système Android », le composant qui affiche les menus.', 'Mets-la à jour dans le Play Store, puis rouvre l’application.', 'Ouvrir le Play Store'],
    de: ['Ein Update fehlt', 'Dieses Gerät hat eine alte Version von „Android System WebView“. Damit werden die Menüs angezeigt.', 'Aktualisiere sie im Play Store und öffne die App erneut.', 'Play Store öffnen'],
    it: ['Manca un aggiornamento', 'Questo dispositivo ha una vecchia versione di “WebView di sistema Android”, il componente che disegna i menu.', 'Aggiornalo dal Play Store e riapri l’app.', 'Apri Play Store'],
    pt: ['Falta uma atualização', 'Este aparelho tem uma versão antiga do “WebView do sistema Android”, a peça que desenha os menus.', 'Atualize na Play Store e abra o app de novo.', 'Abrir a Play Store'],
    ja: ['アップデートが必要です', 'この端末の「Android System WebView」が古いバージョンです。メニューの表示に使う部品です。', 'Play ストアで更新してから、アプリを開き直してください。', 'Play ストアを開く'],
    zh: ['需要更新', '本设备的“Android System WebView”版本太旧,它负责显示菜单。'.replace(',', '\uff0c'), '请在 Play 商店更新后重新打开应用。', '打开 Play 商店'] }, t = T[(navigator.language || '').slice(0, 2)] || T.en;
  document.documentElement.innerHTML = '<head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;height:100%;background:#17181f;color:#fff;font:18px/1.5 sans-serif"><div style="max-width:26em;margin:0 auto;padding:12vh 1.5em 0"><h1 style="font-size:1.5em;margin:0 0 .6em">' + t[0] + '</h1><p style="margin:0 0 1em">' + t[1] + (/Chrome\/(\d+)/.test(navigator.userAgent) ? ' (' + RegExp.$1 + ')' : '') + '</p><p style="margin:0 0 1.4em">' + t[2] + '</p><a id="ir" href="' + url + '" style="display:inline-block;background:#fff;color:#17181f;padding:.7em 1.3em;border-radius:1em;text-decoration:none;font-weight:bold">' + t[3] + '</a></div></body>';
  document.getElementById('ir').onclick = function (e) { if (W.Bifrost && W.Bifrost.openUrl) { e.preventDefault(); W.Bifrost.openUrl(url); } };
  if (W.stop) W.stop();
})();
