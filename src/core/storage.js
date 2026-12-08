(function (ns) {
  'use strict';

  function getApiKey() {
    if (typeof Lampa !== 'undefined' && Lampa.Storage) {
      var fromField = Lampa.Storage.field(ns.CONFIG.STORAGE_API_KEY);
      if (fromField) {
        return String(fromField).trim();
      }
      var fromGet = Lampa.Storage.get(ns.CONFIG.STORAGE_API_KEY, '');
      if (fromGet) {
        return String(fromGet).trim();
      }
    }
    return '';
  }

  function setApiKey(value) {
    if (typeof Lampa !== 'undefined' && Lampa.Storage) {
      Lampa.Storage.set(ns.CONFIG.STORAGE_API_KEY, value || '');
    }
  }

  function readCache() {
    if (typeof Lampa !== 'undefined' && Lampa.Storage && Lampa.Storage.cache) {
      return Lampa.Storage.cache(ns.CONFIG.STORAGE_CACHE, ns.CONFIG.STORAGE_CACHE_SIZE, {}) || {};
    }
    return ns._memoryCache || (ns._memoryCache = {});
  }

  function writeCache(cache) {
    if (typeof Lampa !== 'undefined' && Lampa.Storage) {
      Lampa.Storage.set(ns.CONFIG.STORAGE_CACHE, cache || {});
    } else {
      ns._memoryCache = cache || {};
    }
  }

  function cacheGet(key) {
    var cache = readCache();
    var entry = cache[key];
    if (!entry || !entry.expires || entry.expires < Date.now()) {
      return null;
    }
    return entry.value;
  }

  function cacheSet(key, value, ttlMs) {
    var cache = readCache();
    cache[key] = {
      expires: Date.now() + (ttlMs || ns.CONFIG.CACHE_TTL_MS),
      value: value
    };
    writeCache(cache);
  }

  ns.storage = {
    getApiKey: getApiKey,
    setApiKey: setApiKey,
    cacheGet: cacheGet,
    cacheSet: cacheSet
  };
})(window.LampaUA = window.LampaUA || {});
