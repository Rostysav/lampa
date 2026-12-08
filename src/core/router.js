(function (ns) {
  'use strict';

  function push(component, title, data) {
    if (typeof Lampa === 'undefined' || !Lampa.Activity) {
      return;
    }

    var payload = {
      url: '',
      title: title || ns.CONFIG.PLUGIN_NAME,
      component: component,
      page: (data && data.page) || 1
    };

    if (data) {
      Object.keys(data).forEach(function (key) {
        payload[key] = data[key];
      });
    }

    Lampa.Activity.push(payload);
  }

  function openHome() {
    push(ns.CONFIG.COMPONENT_HOME, ns.CONFIG.PLUGIN_NAME, {});
  }

  function openCatalog(mode, title) {
    push(ns.CONFIG.COMPONENT_CATALOG, title || ns.CONFIG.PLUGIN_NAME, {
      mode: mode
    });
  }

  function openSearch() {
    push(ns.CONFIG.COMPONENT_SEARCH, 'Пошук — Lampa UA', {});
  }

  function openDetails(item) {
    push(ns.CONFIG.COMPONENT_DETAILS, item.title || item.name || 'Деталі', {
      item: item,
      media_type: item.media_type || item.type || 'movie',
      id: item.id
    });
  }

  function openFullCard(item) {
    if (typeof Lampa !== 'undefined' && Lampa.Activity) {
      Lampa.Activity.push({
        url: '',
        title: item.title || item.name || '',
        component: 'full',
        id: item.id,
        method: item.media_type === 'tv' ? 'tv' : 'movie',
        card: item,
        source: 'tmdb'
      });
    }
  }

  ns.router = {
    push: push,
    openHome: openHome,
    openCatalog: openCatalog,
    openSearch: openSearch,
    openDetails: openDetails,
    openFullCard: openFullCard
  };
})(window.LampaUA = window.LampaUA || {});
