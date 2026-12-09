/* Supernova · contador de visitas anónimo (sin cookies ni datos personales).
   Uso: <script src="https://supernova-colab.github.io/Finanzas-/sn/stats.js" data-app="ID_DE_LA_APP" defer></script> */
(function () {
  try {
    var s = document.currentScript || document.querySelector('script[data-app][src*="sn/stats.js"]');
    var app = s && s.getAttribute('data-app');
    if (!app || /^(localhost|127\.|file:)/.test(location.hostname || 'file:')) return;
    var EP = 'https://npryoickunxvtdlkoswu.supabase.co/rest/v1/rpc/registrar_evento';
    var KEY = 'sb_publishable__DeaYDXCkodjQ7T-vLQf6Q_mgVk_8TV';
    var ses;
    try { ses = sessionStorage.getItem('sn_ses') || Math.random().toString(36).slice(2, 12); sessionStorage.setItem('sn_ses', ses); }
    catch (e) { ses = Math.random().toString(36).slice(2, 12); }
    var ua = navigator.userAgent || '';
    var tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
    var disp = tablet ? 'tablet' : (/Mobi|iPhone|Android/i.test(ua) ? 'celular' : 'computadora');
    var ref = '';
    try { if (document.referrer) { var h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h.replace(/^www\./, ''); } } catch (e) {}
    function env(tipo) {
      try {
        fetch(EP, {
          method: 'POST', keepalive: true,
          headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_app: app, p_tipo: tipo, p_disp: disp, p_ruta: (location.pathname + location.hash).slice(0, 120), p_ref: ref || null, p_ses: ses })
        }).catch(function () {});
      } catch (e) {}
    }
    env('visita');
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var u = a.getAttribute('href') || '';
      var t = /wa\.me|whatsapp/i.test(u) ? 'whatsapp' : /instagram\.com/i.test(u) ? 'instagram' : /^tel:/i.test(u) ? 'llamada'
        : /maps\.(google|app)|goo\.gl\/maps|maps\.apple|waze/i.test(u) ? 'mapa' : null;
      if (t) env(t);
    }, true);
    window.snEvento = env;
  } catch (e) {}
})();
