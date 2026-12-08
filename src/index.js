(function () {
  'use strict';

  var ns = window.LampaUA;
  if (!ns || !ns.CONFIG) {
    return;
  }

  if (window[ns.CONFIG.NAMESPACE_FLAG]) {
    return;
  }
  window[ns.CONFIG.NAMESPACE_FLAG] = true;

  // __LAMPA_UA_CSS__ is replaced by the build script with escaped CSS.
  var cssText = '__LAMPA_UA_CSS__';

  function boot() {
    ns.plugin.init(cssText);
  }

  if (!ns.compatibility.hasLampa()) {
    console.log('Lampa UA: Lampa API not found, plugin idle');
    return;
  }

  if (window.appready) {
    boot();
  } else if (Lampa.Listener && Lampa.Listener.follow) {
    Lampa.Listener.follow('app', function (e) {
      if (e && e.type === 'ready') {
        boot();
      }
    });
  } else {
    boot();
  }
})();
