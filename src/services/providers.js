(function (ns) {
  'use strict';

  function normalizeProviders(payload) {
    if (!payload || typeof payload !== 'object') {
      return {
        region: ns.CONFIG.TMDB_REGION,
        available: false,
        flatrate: [],
        rent: [],
        buy: [],
        ads: [],
        free: [],
        link: ''
      };
    }

    var results = payload.results || {};
    var ua = results.UA || results.ua || null;

    if (!ua) {
      return {
        region: ns.CONFIG.TMDB_REGION,
        available: false,
        flatrate: [],
        rent: [],
        buy: [],
        ads: [],
        free: [],
        link: ''
      };
    }

    function mapList(list) {
      if (!Array.isArray(list)) {
        return [];
      }
      return list
        .filter(function (p) {
          return p && p.provider_name;
        })
        .map(function (p) {
          return {
            id: p.provider_id,
            name: p.provider_name,
            logo: p.logo_path ? ns.api.posterUrl(p.logo_path, 'w92') : ''
          };
        });
    }

    var flatrate = mapList(ua.flatrate);
    var rent = mapList(ua.rent);
    var buy = mapList(ua.buy);
    var ads = mapList(ua.ads);
    var free = mapList(ua.free);
    var available =
      flatrate.length + rent.length + buy.length + ads.length + free.length > 0;

    return {
      region: ns.CONFIG.TMDB_REGION,
      available: available,
      flatrate: flatrate,
      rent: rent,
      buy: buy,
      ads: ads,
      free: free,
      link: ua.link || '',
      note: available
        ? 'Доступність у провайдерів України не підтверджує наявність українського дубляжу.'
        : 'TMDB не повернув провайдерів для регіону UA.'
    };
  }

  function fetchProviders(network, mediaType, id, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      type + '/' + id + '/watch/providers',
      {},
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeProviders(data));
        }
      },
      onError
    );
  }

  function flattenNames(providers) {
    if (!providers || !providers.available) {
      return [];
    }
    var names = [];
    ['flatrate', 'ads', 'free', 'rent', 'buy'].forEach(function (key) {
      (providers[key] || []).forEach(function (p) {
        if (p.name && names.indexOf(p.name) === -1) {
          names.push(p.name);
        }
      });
    });
    return names;
  }

  ns.providers = {
    normalizeProviders: normalizeProviders,
    fetchProviders: fetchProviders,
    flattenNames: flattenNames
  };
})(window.LampaUA = window.LampaUA || {});
