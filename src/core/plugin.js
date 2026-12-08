(function (ns) {
  'use strict';

  var MENU_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">' +
    '<path d="M12 2L2 7l10 5 10-5-10-5zm0 7.5L4.5 7 12 3.5 19.5 7 12 9.5zM4 10.2l8 4 8-4v2.1l-8 4-8-4v-2.1zm0 4.2l8 4 8-4v2.1l-8 4-8-4v-2.1z"/>' +
    '</svg>';

  function injectStyles(cssText) {
    if (document.getElementById('lampa-ua-style')) {
      return;
    }
    Lampa.Template.add(
      'lampa_ua_css',
      '<style id="lampa-ua-style">' + cssText + '</style>'
    );
    $('body').append(Lampa.Template.get('lampa_ua_css', {}, true));
  }

  function registerLang() {
    if (!Lampa.Lang || !Lampa.Lang.add) {
      return;
    }
    Lampa.Lang.add({
      lampa_ua_menu: {
        ru: 'Lampa UA',
        en: 'Lampa UA',
        uk: 'Lampa UA'
      },
      lampa_ua_settings: {
        ru: 'Настройки Lampa UA',
        en: 'Lampa UA settings',
        uk: 'Налаштування Lampa UA'
      }
    });
  }

  function registerComponents() {
    if (!Lampa.Component.get(ns.CONFIG.COMPONENT_HOME)) {
      Lampa.Component.add(ns.CONFIG.COMPONENT_HOME, ns.components.HomeComponent);
    }
    if (!Lampa.Component.get(ns.CONFIG.COMPONENT_CATALOG)) {
      Lampa.Component.add(ns.CONFIG.COMPONENT_CATALOG, ns.components.CatalogComponent);
    }
    if (!Lampa.Component.get(ns.CONFIG.COMPONENT_SEARCH)) {
      Lampa.Component.add(ns.CONFIG.COMPONENT_SEARCH, ns.components.SearchComponent);
    }
    if (!Lampa.Component.get(ns.CONFIG.COMPONENT_DETAILS)) {
      Lampa.Component.add(ns.CONFIG.COMPONENT_DETAILS, ns.components.DetailsComponent);
    }
  }

  function addMenuItem() {
    if (document.querySelector('.menu__item.lampa-ua-menu-item')) {
      return;
    }

    var open = function () {
      ns.router.openHome();
    };

    if (Lampa.Menu && typeof Lampa.Menu.addButton === 'function') {
      var button = Lampa.Menu.addButton(MENU_ICON, ns.CONFIG.PLUGIN_NAME, open);
      if (button && button.addClass) {
        button.addClass('lampa-ua-menu-item');
      }
      return;
    }

    var btn = $(
      '<li class="menu__item selector lampa-ua-menu-item">' +
        '<div class="menu__ico">' +
        MENU_ICON +
        '</div>' +
        '<div class="menu__text">' +
        ns.CONFIG.PLUGIN_NAME +
        '</div>' +
        '</li>'
    );
    btn.on('hover:enter', open);
    $('.menu .menu__list').eq(0).append(btn);
  }

  function registerManifest() {
    if (!Lampa.Manifest) {
      return;
    }
    Lampa.Manifest.plugins = {
      type: 'video',
      version: ns.CONFIG.VERSION,
      name: ns.CONFIG.PLUGIN_NAME,
      description:
        'Пошук фільмів і серіалів з акцентом на українську аудіодоріжку та доступність в Україні',
      component: ns.CONFIG.COMPONENT_HOME
    };
  }

  function init(cssText) {
    if (!ns.compatibility.hasLampa()) {
      return;
    }

    injectStyles(cssText || '');
    registerLang();
    registerComponents();
    ns.settings.register();
    registerManifest();
    addMenuItem();

    console.log(ns.CONFIG.PLUGIN_NAME + ' v' + ns.CONFIG.VERSION + ' ready');
  }

  ns.plugin = {
    init: init
  };
})(window.LampaUA = window.LampaUA || {});
