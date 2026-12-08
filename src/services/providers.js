(function (ns) {
  'use strict';

  function emptyProviders(reason) {
    return {
      region: ns.CONFIG.TMDB_REGION,
      available: false,
      flatrate: [],
      rent: [],
      buy: [],
      ads: [],
      free: [],
      link: '',
      reason: reason || 'empty',
      note:
        reason === 'error'
          ? 'Не вдалося отримати дані провайдерів від TMDB. Спробуйте пізніше або увімкніть проксі TMDB у Lampa.'
          : 'Для цього тайтлу в TMDB/JustWatch немає запису провайдерів для регіону UA. Це буває часто і не означає помилку плагіна.'
    };
  }

  function normalizeProviders(payload) {
    if (!payload || typeof payload !== 'object') {
      return emptyProviders('empty');
    }

    // Support both raw /watch/providers payload and append_to_response block.
    var results = payload.results || {};
    if (!payload.results && (payload['watch/providers'] || payload.watch_providers)) {
      var nested = payload['watch/providers'] || payload.watch_providers;
      results = (nested && nested.results) || {};
    }

    var ua = results.UA || results.ua || null;

    if (!ua) {
      return emptyProviders('empty');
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
      function () {
        if (onError) {
          onError(emptyProviders('error'));
        }
      }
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
