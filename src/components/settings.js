(function (ns) {
  'use strict';

  var ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">' +
    '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-5-5 1.41-1.41L11 14.17l7.59-7.59L20 8l-9 9z"/>' +
    '</svg>';

  function register() {
    if (typeof Lampa === 'undefined' || !Lampa.SettingsApi) {
      return;
    }

    Lampa.SettingsApi.addComponent({
      component: ns.CONFIG.SETTINGS_COMPONENT,
      name: ns.CONFIG.PLUGIN_NAME,
      icon: ICON
    });

    Lampa.SettingsApi.addParam({
      component: ns.CONFIG.SETTINGS_COMPONENT,
      param: {
        name: ns.CONFIG.STORAGE_API_KEY,
        type: 'input',
        default: '',
        values: '',
        placeholder: 'TMDB API Key'
      },
      field: {
        name: 'TMDB API ключ',
        description:
          'Отримайте ключ на developer.themoviedb.org. Ключ зберігається лише локально на пристрої.'
      },
      onChange: function (value) {
        ns.storage.setApiKey(value || '');
        if (Lampa.Noty) {
          Lampa.Noty.show(value ? 'TMDB ключ збережено' : 'TMDB ключ очищено');
        }
      }
    });
  }

  ns.settings = {
    register: register
  };
})(window.LampaUA = window.LampaUA || {});
