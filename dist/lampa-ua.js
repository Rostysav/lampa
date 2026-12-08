/**
 * Lampa UA — client-side Lampa plugin
 * Build generated: 2026-12-08T11:00:26.092Z
 * Do not edit dist/lampa-ua.js directly; edit src/ and run npm run build.
 */
(function(){
'use strict';

/* ===== src/config.js ===== */
(function (ns) {
  'use strict';

  ns.CONFIG = {
    PLUGIN_ID: 'lampa_ua',
    PLUGIN_NAME: 'Lampa UA',
    VERSION: '1.0.0',
    NAMESPACE_FLAG: 'lampa_ua_plugin_ready',
    COMPONENT_HOME: 'lampa_ua_home',
    COMPONENT_CATALOG: 'lampa_ua_catalog',
    COMPONENT_SEARCH: 'lampa_ua_search',
    COMPONENT_DETAILS: 'lampa_ua_details',
    SETTINGS_COMPONENT: 'lampa_ua',
    STORAGE_API_KEY: 'lampa_ua_tmdb_api_key',
    STORAGE_CACHE: 'lampa_ua_cache',
    STORAGE_CACHE_SIZE: 120,
    TMDB_API_BASE: 'https://api.themoviedb.org/3',
    TMDB_IMAGE_BASE: 'https://image.tmdb.org/t/p/',
    TMDB_LANGUAGE: 'uk-UA',
    TMDB_REGION: 'UA',
    REQUEST_TIMEOUT_MS: 15000,
    SEARCH_DEBOUNCE_MS: 450,
    CACHE_TTL_MS: 15 * 60 * 1000,
    POSTER_SIZE: 'w342',
    BACKDROP_SIZE: 'w780'
  };

  ns.AudioStatus = {
    VERIFIED_UKRAINIAN_DUBBING: 'VERIFIED_UKRAINIAN_DUBBING',
    UKRAINIAN_AUDIO_AVAILABLE: 'UKRAINIAN_AUDIO_AVAILABLE',
    UKRAINIAN_SUBTITLES_ONLY: 'UKRAINIAN_SUBTITLES_ONLY',
    AUDIO_LANGUAGE_UNKNOWN: 'AUDIO_LANGUAGE_UNKNOWN',
    UKRAINIAN_AUDIO_NOT_AVAILABLE: 'UKRAINIAN_AUDIO_NOT_AVAILABLE'
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/utils/escaping.js ===== */
(function (ns) {
  'use strict';

  var ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHtml(value) {
    if (value === null || value === undefined) {
      return '';
    }

    return String(value).replace(/[&<>"']/g, function (ch) {
      return ESCAPE_MAP[ch] || ch;
    });
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  ns.escaping = {
    escapeHtml: escapeHtml,
    escapeAttr: escapeAttr
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/utils/compatibility.js ===== */
(function (ns) {
  'use strict';

  function hasLampa() {
    return typeof window.Lampa !== 'undefined' && window.Lampa;
  }

  function safeCall(fn, fallback) {
    try {
      return fn();
    } catch (e) {
      return fallback;
    }
  }

  function isValidHttpUrl(value) {
    if (!value || typeof value !== 'string') {
      return false;
    }

    var trimmed = value.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      return false;
    }

    try {
      var parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      // Older WebViews without URL constructor
      return /^https?:\/\/[^\s<>"']+$/i.test(trimmed);
    }
  }

  function openExternal(url) {
    if (!isValidHttpUrl(url)) {
      return false;
    }

    if (hasLampa() && Lampa.Utils && typeof Lampa.Utils.openWindow === 'function') {
      Lampa.Utils.openWindow(url);
      return true;
    }

    try {
      window.open(url, '_blank');
      return true;
    } catch (e) {
      return false;
    }
  }

  function debounce(fn, wait) {
    var timer = null;

    function debounced() {
      var ctx = this;
      var args = arguments;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(function () {
        timer = null;
        fn.apply(ctx, args);
      }, wait);
    }

    debounced.cancel = function () {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    return debounced;
  }

  ns.compatibility = {
    hasLampa: hasLampa,
    safeCall: safeCall,
    isValidHttpUrl: isValidHttpUrl,
    openExternal: openExternal,
    debounce: debounce
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/utils/dom.js ===== */
(function (ns) {
  'use strict';

  function createEl(tag, className, html) {
    var el = document.createElement(tag || 'div');
    if (className) {
      el.className = className;
    }
    if (html !== undefined && html !== null) {
      el.innerHTML = html;
    }
    return el;
  }

  function clear(node) {
    if (!node) {
      return;
    }
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function text(node, value) {
    if (!node) {
      return;
    }
    node.textContent = value === null || value === undefined ? '' : String(value);
  }

  function addClass(node, className) {
    if (!node || !className) {
      return;
    }
    if (node.classList) {
      node.classList.add(className);
    } else if ((' ' + node.className + ' ').indexOf(' ' + className + ' ') === -1) {
      node.className += (node.className ? ' ' : '') + className;
    }
  }

  function removeClass(node, className) {
    if (!node || !className) {
      return;
    }
    if (node.classList) {
      node.classList.remove(className);
    } else {
      node.className = (' ' + node.className + ' ')
        .replace(' ' + className + ' ', ' ')
        .replace(/^\s+|\s+$/g, '');
    }
  }

  function $(html) {
    if (typeof window.$ === 'function') {
      return window.$(html);
    }

    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    return wrap.childNodes.length === 1 ? wrap.firstChild : wrap;
  }

  ns.dom = {
    createEl: createEl,
    clear: clear,
    text: text,
    addClass: addClass,
    removeClass: removeClass,
    $: $
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/core/storage.js ===== */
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

/* ===== src/core/api.js ===== */
(function (ns) {
  'use strict';

  function createNetwork() {
    if (typeof Lampa === 'undefined' || !Lampa.Reguest) {
      return null;
    }
    var network = new Lampa.Reguest();
    if (typeof network.timeout === 'function') {
      network.timeout(ns.CONFIG.REQUEST_TIMEOUT_MS);
    }
    return network;
  }

  function resolveApiBase() {
    if (typeof Lampa !== 'undefined' && Lampa.TMDB && typeof Lampa.TMDB.api === 'function') {
      try {
        var sample = Lampa.TMDB.api('configuration?');
        if (sample && typeof sample === 'string') {
          var idx = sample.indexOf('/3/');
          if (idx !== -1) {
            return sample.substring(0, idx + 2);
          }
        }
      } catch (e) {
        // fall through
      }
    }
    return ns.CONFIG.TMDB_API_BASE;
  }

  function resolveImageBase() {
    if (typeof Lampa !== 'undefined' && Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
      try {
        var sample = Lampa.TMDB.image('t/p/' + ns.CONFIG.POSTER_SIZE + '/test.jpg');
        if (sample && typeof sample === 'string') {
          return sample.replace(/\/t\/p\/[^/]+\/test\.jpg$/, '/');
        }
      } catch (e) {
        // fall through
      }
    }
    return ns.CONFIG.TMDB_IMAGE_BASE;
  }

  function resolveApiKey() {
    var userKey = ns.storage.getApiKey();
    if (userKey) {
      return userKey;
    }
    if (typeof Lampa !== 'undefined' && Lampa.TMDB && typeof Lampa.TMDB.key === 'function') {
      try {
        var key = Lampa.TMDB.key();
        if (key) {
          return String(key);
        }
      } catch (e) {
        // ignore
      }
    }
    return '';
  }

  function buildUrl(path, params) {
    var cleanPath = String(path || '').replace(/^\//, '').split('?')[0];
    var url = '';
    var apiKey = resolveApiKey();

    // Use Lampa.TMDB.api() so CUB/TMDB proxy host is respected, then rebuild query.
    if (typeof Lampa !== 'undefined' && Lampa.TMDB && typeof Lampa.TMDB.api === 'function') {
      try {
        var proxied = Lampa.TMDB.api(cleanPath + '?');
        if (proxied && typeof proxied === 'string') {
          url = proxied.split('?')[0].replace(/\/$/, '');
        }
      } catch (e) {
        url = '';
      }
    }

    if (!url) {
      url = String(resolveApiBase() || ns.CONFIG.TMDB_API_BASE).replace(/\/$/, '') + '/' + cleanPath;
    }

    var query = [];
    if (apiKey) {
      query.push('api_key=' + encodeURIComponent(apiKey));
    }

    var allParams = params || {};
    if (!allParams.language) {
      allParams.language = ns.CONFIG.TMDB_LANGUAGE;
    }

    Object.keys(allParams).forEach(function (key) {
      if (allParams[key] === undefined || allParams[key] === null || allParams[key] === '') {
        return;
      }
      if (key === 'api_key') {
        return;
      }
      query.push(encodeURIComponent(key) + '=' + encodeURIComponent(allParams[key]));
    });

    return url + (query.length ? '?' + query.join('&') : '');
  }

  function posterUrl(path, size) {
    if (!path) {
      return '';
    }
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    var imageSize = size || ns.CONFIG.POSTER_SIZE;
    if (typeof Lampa !== 'undefined' && Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
      try {
        return Lampa.TMDB.image('t/p/' + imageSize + path);
      } catch (e) {
        // fall through
      }
    }
    return resolveImageBase() + imageSize + path;
  }

  function request(network, path, params, onSuccess, onError) {
    if (!network) {
      if (onError) {
        onError({ message: 'Lampa.Reguest is unavailable' });
      }
      return;
    }

    var apiKey = resolveApiKey();
    if (!apiKey) {
      if (onError) {
        onError({ message: 'missing_api_key', code: 'MISSING_API_KEY' });
      }
      return;
    }

    var cacheKey = path + '::' + JSON.stringify(params || {});
    var cached = ns.storage.cacheGet(cacheKey);
    if (cached) {
      if (onSuccess) {
        onSuccess(cached, true);
      }
      return;
    }

    var url = buildUrl(path, params);
    network.silent(
      url,
      function (data) {
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch (e) {
            if (onError) {
              onError({ message: 'invalid_json' });
            }
            return;
          }
        }
        if (!data || typeof data !== 'object') {
          if (onError) {
            onError({ message: 'invalid_response' });
          }
          return;
        }
        // TMDB errors look like { success:false, status_code, status_message }.
        // Do not treat normal payloads with an id/results as errors.
        if (data.success === false || (data.status_code && !data.id && !data.results)) {
          if (onError) {
            onError({
              message: data.status_message || 'tmdb_error',
              code: data.status_code
            });
          }
          return;
        }
        ns.storage.cacheSet(cacheKey, data);
        if (onSuccess) {
          onSuccess(data, false);
        }
      },
      function (jqXHR, exception) {
        var message = 'network_error';
        if (network && typeof network.errorDecode === 'function') {
          message = network.errorDecode(jqXHR, exception) || message;
        }
        if (onError) {
          onError({ message: message, raw: jqXHR });
        }
      }
    );
  }

  function requestLatest(network, path, params, onSuccess, onError) {
    if (!network) {
      if (onError) {
        onError({ message: 'Lampa.Reguest is unavailable' });
      }
      return;
    }

    var apiKey = resolveApiKey();
    if (!apiKey) {
      if (onError) {
        onError({ message: 'missing_api_key', code: 'MISSING_API_KEY' });
      }
      return;
    }

    var url = buildUrl(path, params);
    var method = typeof network.last === 'function' ? 'last' : 'silent';

    network[method](
      url,
      function (data) {
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch (e) {
            if (onError) {
              onError({ message: 'invalid_json' });
            }
            return;
          }
        }
        if (!data || typeof data !== 'object') {
          if (onError) {
            onError({ message: 'invalid_response' });
          }
          return;
        }
        if (onSuccess) {
          onSuccess(data, false);
        }
      },
      function (jqXHR, exception) {
        var message = 'network_error';
        if (network && typeof network.errorDecode === 'function') {
          message = network.errorDecode(jqXHR, exception) || message;
        }
        if (onError) {
          onError({ message: message, raw: jqXHR });
        }
      }
    );
  }

  ns.api = {
    createNetwork: createNetwork,
    buildUrl: buildUrl,
    posterUrl: posterUrl,
    resolveApiKey: resolveApiKey,
    request: request,
    requestLatest: requestLatest
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/core/router.js ===== */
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

/* ===== src/services/curated-catalog.js ===== */
(function (ns) {
  'use strict';

  /**
   * Community-maintained curated entries for Ukrainian audio verification.
   * Only include titles with a documented verification basis.
   *
   * status: VERIFIED_UKRAINIAN_DUBBING | UKRAINIAN_AUDIO_AVAILABLE | UKRAINIAN_SUBTITLES_ONLY | UKRAINIAN_AUDIO_NOT_AVAILABLE
   * audioKind: original | dubbing
   * source: human-readable provenance shown in UI
   */
  var ENTRIES = [
    {
      tmdbId: 9074,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Тіні забутих предків)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 265177,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Плем\'я)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 611012,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Атлантида)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 567604,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Додому)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 726739,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Погані дороги)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 985939,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Памфір)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 1084242,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (20 днів у Маріуполі)',
      note: 'Український оригінал'
    }
  ];

  function keyOf(mediaType, id) {
    return String(mediaType || 'movie') + ':' + String(id);
  }

  function buildIndex() {
    var map = {};
    ENTRIES.forEach(function (entry) {
      map[keyOf(entry.mediaType, entry.tmdbId)] = entry;
    });
    return map;
  }

  var INDEX = buildIndex();

  function find(mediaType, id) {
    return INDEX[keyOf(mediaType, id)] || null;
  }

  function listVerified() {
    return ENTRIES.slice();
  }

  function listForDubbingSection() {
    return ENTRIES.filter(function (entry) {
      return (
        entry.status === ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING ||
        entry.status === ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
      );
    });
  }

  ns.curatedCatalog = {
    entries: ENTRIES,
    find: find,
    listVerified: listVerified,
    listForDubbingSection: listForDubbingSection
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/services/language-verification.js ===== */
(function (ns) {
  'use strict';

  var STATUS_META = {};
  STATUS_META[ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING] = {
    label: 'Український дубляж підтверджено',
    className: 'lampa-ua-status--verified',
    priority: 1
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE] = {
    label: 'Українська аудіодоріжка',
    className: 'lampa-ua-status--available',
    priority: 2
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_SUBTITLES_ONLY] = {
    label: 'Лише українські субтитри',
    className: 'lampa-ua-status--subs',
    priority: 3
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_AUDIO_NOT_AVAILABLE] = {
    label: 'Українська аудіодоріжка недоступна',
    className: 'lampa-ua-status--unavailable',
    priority: 4
  };
  STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN] = {
    label: 'Інформація про аудіодоріжку відсутня',
    className: 'lampa-ua-status--unknown',
    priority: 5
  };

  function createResult(status, source, extra) {
    var meta = STATUS_META[status] || STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN];
    var result = {
      status: status,
      label: meta.label,
      className: meta.className,
      source: source || 'немає джерела',
      evidence: []
    };

    if (extra) {
      Object.keys(extra).forEach(function (key) {
        result[key] = extra[key];
      });
    }

    return result;
  }

  /**
   * Classify Ukrainian audio status.
   * Never infers dubbing from title, description, country, subtitles, or UA providers.
   */
  function classify(item, options) {
    options = options || {};
    var mediaType = (item && (item.media_type || item.type)) || options.mediaType || 'movie';
    var id = item && item.id;
    var evidence = [];

    if (id) {
      var curated = ns.curatedCatalog.find(mediaType, id);
      if (curated) {
        evidence.push({
          type: 'curated',
          source: curated.source,
          status: curated.status
        });
        return createResult(curated.status, curated.source, {
          evidence: evidence,
          audioKind: curated.audioKind,
          note: curated.note
        });
      }
    }

    var originalLanguage = item && item.original_language;
    if (originalLanguage === 'uk') {
      evidence.push({
        type: 'tmdb_original_language',
        source: 'TMDB original_language=uk',
        status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
      });
      return createResult(
        ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
        'TMDB: original_language = uk (українськомовний оригінал)',
        {
          evidence: evidence,
          audioKind: 'original',
          note: 'Оригінальна мова виробництва — українська. Це не підтверджує дубляж іноземного контенту.'
        }
      );
    }

    // spoken_languages from TMDB describes production languages, not streaming dub tracks.
    // Do not treat spoken_languages as verified Ukrainian dubbing for foreign titles.
    if (options.allowSpokenLanguagesHint && item && item.spoken_languages) {
      var hasUkSpoken = false;
      (item.spoken_languages || []).forEach(function (lang) {
        if (lang && (lang.iso_639_1 === 'uk' || lang.name === 'Ukrainian')) {
          hasUkSpoken = true;
        }
      });
      if (hasUkSpoken && originalLanguage === 'uk') {
        evidence.push({
          type: 'tmdb_spoken_languages',
          source: 'TMDB spoken_languages includes uk',
          status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
        });
      }
    }

    return createResult(
      ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN,
      'Немає надійного джерела про українську аудіодоріжку',
      {
        evidence: evidence,
        note: 'Наявність у провайдерів України або українські субтитри / назва не підтверджують дубляж.'
      }
    );
  }

  function getMeta(status) {
    return STATUS_META[status] || STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN];
  }

  function isEligibleForDubbingSection(result) {
    if (!result) {
      return false;
    }
    return (
      result.status === ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING ||
      result.status === ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
    );
  }

  ns.languageVerification = {
    classify: classify,
    createResult: createResult,
    getMeta: getMeta,
    isEligibleForDubbingSection: isEligibleForDubbingSection,
    STATUS_META: STATUS_META
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/services/providers.js ===== */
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

/* ===== src/services/tmdb.js ===== */
(function (ns) {
  'use strict';

  function yearFromDate(value) {
    if (!value || typeof value !== 'string') {
      return '';
    }
    var match = value.match(/^(\d{4})/);
    return match ? match[1] : '';
  }

  function pickTitle(item) {
    return (
      (item && (item.title || item.name || item.original_title || item.original_name)) ||
      'Без назви'
    );
  }

  function pickOriginalTitle(item) {
    return (item && (item.original_title || item.original_name || '')) || '';
  }

  function detectMediaType(item, fallback) {
    if (item && item.media_type && (item.media_type === 'movie' || item.media_type === 'tv')) {
      return item.media_type;
    }
    if (item && item.first_air_date && !item.release_date) {
      return 'tv';
    }
    if (item && item.release_date && !item.first_air_date) {
      return 'movie';
    }
    return fallback || 'movie';
  }

  function normalizeItem(raw, fallbackType) {
    if (!raw || typeof raw !== 'object' || !raw.id) {
      return null;
    }

    if (raw.media_type === 'person') {
      return null;
    }

    var mediaType = detectMediaType(raw, fallbackType);
    var genres = [];
    if (Array.isArray(raw.genres)) {
      genres = raw.genres
        .map(function (g) {
          return g && g.name ? g.name : '';
        })
        .filter(Boolean);
    } else if (Array.isArray(raw.genre_ids)) {
      genres = [];
    }

    var item = {
      id: raw.id,
      media_type: mediaType,
      title: pickTitle(raw),
      original_title: pickOriginalTitle(raw),
      overview: raw.overview || '',
      poster_path: raw.poster_path || '',
      backdrop_path: raw.backdrop_path || '',
      vote_average: typeof raw.vote_average === 'number' ? raw.vote_average : null,
      release_date: raw.release_date || raw.first_air_date || '',
      year: yearFromDate(raw.release_date || raw.first_air_date || ''),
      original_language: raw.original_language || '',
      genres: genres,
      genre_ids: Array.isArray(raw.genre_ids) ? raw.genre_ids.slice() : [],
      spoken_languages: Array.isArray(raw.spoken_languages) ? raw.spoken_languages : [],
      popularity: raw.popularity || 0,
      adult: !!raw.adult
    };

    item.poster = ns.api.posterUrl(item.poster_path);
    item.backdrop = ns.api.posterUrl(item.backdrop_path, ns.CONFIG.BACKDROP_SIZE);
    item.audio = ns.languageVerification.classify(item);
    return item;
  }

  function normalizeList(payload, fallbackType) {
    if (!payload || typeof payload !== 'object') {
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: []
      };
    }

    var results = Array.isArray(payload.results) ? payload.results : [];
    var normalized = [];

    results.forEach(function (raw) {
      var item = normalizeItem(raw, fallbackType);
      if (item) {
        normalized.push(item);
      }
    });

    return {
      page: payload.page || 1,
      total_pages: payload.total_pages || 0,
      total_results: payload.total_results || normalized.length,
      results: normalized
    };
  }

  function trending(network, mediaType, page, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      'trending/' + type + '/week',
      { page: page || 1 },
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeList(data, type));
        }
      },
      onError
    );
  }

  function popular(network, mediaType, page, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      type + '/popular',
      { page: page || 1, region: ns.CONFIG.TMDB_REGION },
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeList(data, type));
        }
      },
      onError
    );
  }

  function searchMulti(network, query, page, onSuccess, onError) {
    var q = (query || '').trim();
    if (!q) {
      if (onSuccess) {
        onSuccess({ page: 1, total_pages: 0, total_results: 0, results: [] });
      }
      return;
    }

    ns.api.requestLatest(
      network,
      'search/multi',
      {
        query: q,
        page: page || 1,
        include_adult: false,
        region: ns.CONFIG.TMDB_REGION
      },
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeList(data));
        }
      },
      onError
    );
  }

  function extractWatchProviders(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    return raw['watch/providers'] || raw.watch_providers || null;
  }

  function details(network, mediaType, id, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      type + '/' + id,
      {
        append_to_response: 'translations,watch/providers'
      },
      function (data) {
        var item = normalizeItem(data, type);
        if (!item) {
          if (onError) {
            onError({ message: 'invalid_details' });
          }
          return;
        }
        if (onSuccess) {
          onSuccess(item, data, extractWatchProviders(data));
        }
      },
      onError
    );
  }

  function discoverUkrainianOriginals(network, mediaType, page, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      'discover/' + type,
      {
        page: page || 1,
        sort_by: 'popularity.desc',
        with_original_language: 'uk',
        region: ns.CONFIG.TMDB_REGION
      },
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeList(data, type));
        }
      },
      onError
    );
  }

  function discoverAvailableInUkraine(network, mediaType, page, onSuccess, onError) {
    var type = mediaType === 'tv' ? 'tv' : 'movie';
    ns.api.request(
      network,
      'discover/' + type,
      {
        page: page || 1,
        sort_by: 'popularity.desc',
        watch_region: ns.CONFIG.TMDB_REGION,
        with_watch_monetization_types: 'flatrate|free|ads|rent|buy'
      },
      function (data) {
        if (onSuccess) {
          onSuccess(normalizeList(data, type));
        }
      },
      onError
    );
  }

  function fetchCuratedDetails(network, entries, onSuccess, _onError) {
    var remaining = entries.slice();
    var collected = [];
    var failed = 0;

    function next() {
      if (!remaining.length) {
        if (onSuccess) {
          onSuccess(collected, failed);
        }
        return;
      }

      var entry = remaining.shift();
      details(
        network,
        entry.mediaType,
        entry.tmdbId,
        function (item) {
          collected.push(item);
          next();
        },
        function () {
          failed += 1;
          next();
        }
      );
    }

    next();
  }

  ns.tmdb = {
    yearFromDate: yearFromDate,
    normalizeItem: normalizeItem,
    normalizeList: normalizeList,
    trending: trending,
    popular: popular,
    searchMulti: searchMulti,
    details: details,
    discoverUkrainianOriginals: discoverUkrainianOriginals,
    discoverAvailableInUkraine: discoverAvailableInUkraine,
    fetchCuratedDetails: fetchCuratedDetails
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/controller-helper.js ===== */
(function (ns) {
  'use strict';

  function bindContentController(scrollOrHtml, lastRef) {
    var root =
      scrollOrHtml && typeof scrollOrHtml.render === 'function'
        ? scrollOrHtml.render()
        : scrollOrHtml;

    Lampa.Controller.add('content', {
      toggle: function () {
        Lampa.Controller.collectionSet(root);
        Lampa.Controller.collectionFocus(lastRef.current || false, root);
      },
      left: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('left')) {
          Navigator.move('left');
        } else {
          Lampa.Controller.toggle('menu');
        }
      },
      right: function () {
        if (typeof Navigator !== 'undefined' && Navigator.move) {
          Navigator.move('right');
        }
      },
      up: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('up')) {
          Navigator.move('up');
        } else if (Lampa.Controller.toggle) {
          // stay in content
        }
      },
      down: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('down')) {
          Navigator.move('down');
        }
      },
      back: function () {
        Lampa.Activity.backward();
      }
    });

    Lampa.Controller.toggle('content');
  }

  function rememberFocus($el, lastRef) {
    if (typeof window.$ === 'function') {
      $el.on('hover:focus', function () {
        lastRef.current = $el;
      });
    }
  }

  ns.controllerHelper = {
    bindContentController: bindContentController,
    rememberFocus: rememberFocus
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/movie-card.js ===== */
(function (ns) {
  'use strict';

  function ratingText(value) {
    if (typeof value !== 'number' || isNaN(value) || value <= 0) {
      return '';
    }
    return value.toFixed(1);
  }

  function typeLabel(mediaType) {
    return mediaType === 'tv' ? 'Серіал' : 'Фільм';
  }

  function createCard(item, onEnter) {
    var esc = ns.escaping.escapeHtml;
    var audio = item.audio || ns.languageVerification.classify(item);
    var rating = ratingText(item.vote_average);
    var poster = item.poster || '';
    var title = item.title || 'Без назви';
    var original = item.original_title && item.original_title !== title ? item.original_title : '';
    var year = item.year || '';
    var genre = (item.genres && item.genres[0]) || '';

    var html =
      '<div class="lampa-ua-card selector" tabindex="0">' +
      '<div class="lampa-ua-card__poster">' +
      (poster
        ? '<img class="lampa-ua-card__img" src="' +
          ns.escaping.escapeAttr(poster) +
          '" alt="" loading="lazy" />'
        : '<div class="lampa-ua-card__placeholder">Немає постера</div>') +
      '<div class="lampa-ua-card__type">' +
      esc(typeLabel(item.media_type)) +
      '</div>' +
      (rating ? '<div class="lampa-ua-card__rating">' + esc(rating) + '</div>' : '') +
      '</div>' +
      '<div class="lampa-ua-card__body">' +
      '<div class="lampa-ua-card__title">' +
      esc(title) +
      '</div>' +
      (original ? '<div class="lampa-ua-card__original">' + esc(original) + '</div>' : '') +
      '<div class="lampa-ua-card__meta">' +
      esc([year, genre].filter(Boolean).join(' · ')) +
      '</div>' +
      '<div class="lampa-ua-status ' +
      esc(audio.className) +
      '">' +
      esc(audio.label) +
      '</div>' +
      '</div>' +
      '</div>';

    var $card = ns.dom.$(html);
    if (typeof window.$ === 'function') {
      $card.on('hover:enter', function () {
        if (onEnter) {
          onEnter(item);
        }
      });
    } else if ($card && $card.addEventListener) {
      $card.addEventListener('click', function () {
        if (onEnter) {
          onEnter(item);
        }
      });
    }

    return $card;
  }

  ns.movieCard = {
    createCard: createCard,
    ratingText: ratingText,
    typeLabel: typeLabel
  };
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/settings.js ===== */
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

/* ===== src/components/home.js ===== */
(function (ns) {
  'use strict';

  function HomeComponent(_object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title">Lampa UA</div>' +
        '<div class="lampa-ua-screen__subtitle">' +
        'Каталог фільмів і серіалів з акцентом на українську аудіодоріжку та доступність в Україні. ' +
        'Дубляж ніколи не виводиться з назви, субтитрів чи наявності у стрімінгу.' +
        '</div>' +
        '</div>' +
        '<div class="lampa-ua-nav"></div>' +
        '<div class="lampa-ua-notice lampa-ua-api-notice"></div>' +
        '<div class="lampa-ua-section-title">Популярне зараз</div>' +
        '<div class="lampa-ua-grid lampa-ua-home-grid"></div>' +
        '</div>'
    );
    var lastRef = { current: false };
    var alive = false;
    var body = html;

    function addNav(title, action) {
      var btn = ns.dom.$(
        '<div class="lampa-ua-nav__btn selector">' + ns.escaping.escapeHtml(title) + '</div>'
      );
      ns.controllerHelper.rememberFocus(btn, lastRef);
      btn.on('hover:enter', action);
      html.find('.lampa-ua-nav').append(btn);
      return btn;
    }

    function ensureApiKeyNotice() {
      var notice = html.find('.lampa-ua-api-notice');
      if (!ns.api.resolveApiKey()) {
        notice
          .addClass('lampa-ua-notice--warn')
          .text(
            'Додайте TMDB API ключ у Налаштування → Lampa UA. Без ключа каталог не завантажиться.'
          );
        return false;
      }
      notice.text(
        'Статус української аудіодоріжки базується на кураторському каталозі та TMDB original_language=uk. ' +
          'Публічних офіційних API MEGOGO / SWEET.TV / Kyivstar TV / Takflix для перевірки дубляжу не підтверджено.'
      );
      return true;
    }

    function renderItems(items) {
      var grid = html.find('.lampa-ua-home-grid');
      grid.empty();
      items.slice(0, 12).forEach(function (item) {
        var card = ns.movieCard.createCard(item, function (selected) {
          ns.router.openDetails(selected);
        });
        ns.controllerHelper.rememberFocus(card, lastRef);
        grid.append(card);
      });
    }

    this.create = function () {
      alive = true;
      scroll.append(html);

      addNav('Популярні фільми', function () {
        ns.router.openCatalog('popular_movies', 'Популярні фільми');
      });
      addNav('Популярні серіали', function () {
        ns.router.openCatalog('popular_tv', 'Популярні серіали');
      });
      addNav('Пошук', function () {
        ns.router.openSearch();
      });
      addNav('Український дубляж', function () {
        ns.router.openCatalog('ukrainian_audio', 'Українська аудіодоріжка');
      });
      addNav('Доступно в Україні', function () {
        ns.router.openCatalog('available_ua', 'Доступно в Україні');
      });
      addNav('Налаштування', function () {
        if (Lampa.Settings && Lampa.Settings.create) {
          Lampa.Activity.push({
            url: '',
            title: 'Налаштування',
            component: 'settings',
            page: 1
          });
        } else if (Lampa.Noty) {
          Lampa.Noty.show('Відкрийте Налаштування → Lampa UA для API ключа');
        }
      });

      if (!ensureApiKeyNotice()) {
        this.activity.loader(false);
        return this.render();
      }

      this.activity.loader(true);
      ns.tmdb.trending(
        network,
        'movie',
        1,
        function (data) {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          renderItems(data.results || []);
          if (this.start) {
            // refresh focus pool after async render
          }
          Lampa.Controller.toggle('content');
        }.bind(this),
        function (err) {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          html
            .find('.lampa-ua-home-grid')
            .html(
              '<div class="lampa-ua-empty">' +
                ns.escaping.escapeHtml(
                  (err && err.code === 'MISSING_API_KEY'
                    ? 'Додайте TMDB API ключ у налаштуваннях плагіна.'
                    : 'Не вдалося завантажити дані TMDB. Перевірте ключ і мережу.')
                ) +
                '</div>'
            );
        }.bind(this)
      );

      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      if (network) {
        network.clear();
      }
      scroll.destroy();
      if (body && body.remove) {
        body.remove();
      }
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.HomeComponent = HomeComponent;
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/catalog.js ===== */
(function (ns) {
  'use strict';

  function CatalogComponent(object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var mode = (object && object.mode) || 'popular_movies';
    var lastRef = { current: false };
    var alive = false;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title"></div>' +
        '<div class="lampa-ua-screen__subtitle"></div>' +
        '</div>' +
        '<div class="lampa-ua-notice"></div>' +
        '<div class="lampa-ua-grid"></div>' +
        '</div>'
    );

    function titles() {
      if (mode === 'popular_tv') {
        return {
          title: 'Популярні серіали',
          subtitle: 'Популярні TV-шоу за даними TMDB.'
        };
      }
      if (mode === 'ukrainian_audio') {
        return {
          title: 'Українська аудіодоріжка',
          subtitle:
            'Лише записи з підтвердженим або заявленим українським аудіо: кураторський каталог і TMDB original_language=uk.'
        };
      }
      if (mode === 'available_ua') {
        return {
          title: 'Доступно в Україні',
          subtitle:
            'Контент, для якого TMDB Watch Providers повертає регіон UA. Це не означає наявність українського дубляжу.'
        };
      }
      return {
        title: 'Популярні фільми',
        subtitle: 'Популярні фільми за даними TMDB.'
      };
    }

    function renderItems(items, emptyMessage) {
      var grid = html.find('.lampa-ua-grid');
      grid.empty();

      if (!items || !items.length) {
        grid.html(
          '<div class="lampa-ua-empty">' +
            ns.escaping.escapeHtml(emptyMessage || 'Нічого не знайдено.') +
            '</div>'
        );
        return;
      }

      items.forEach(function (item) {
        var card = ns.movieCard.createCard(item, function (selected) {
          ns.router.openDetails(selected);
        });
        ns.controllerHelper.rememberFocus(card, lastRef);
        grid.append(card);
      });
    }

    function load() {
      var self = this;
      this.activity.loader(true);

      function done(data, emptyMessage) {
        if (!alive) {
          return;
        }
        self.activity.loader(false);
        renderItems((data && data.results) || [], emptyMessage);
        Lampa.Controller.toggle('content');
      }

      function fail(err) {
        if (!alive) {
          return;
        }
        self.activity.loader(false);
        var msg =
          err && err.code === 'MISSING_API_KEY'
            ? 'Додайте TMDB API ключ у Налаштування → Lampa UA.'
            : 'Помилка завантаження TMDB.';
        renderItems([], msg);
      }

      if (mode === 'popular_tv') {
        ns.tmdb.popular(network, 'tv', 1, done, fail);
        return;
      }

      if (mode === 'available_ua') {
        ns.tmdb.discoverAvailableInUkraine(network, 'movie', 1, done, fail);
        return;
      }

      if (mode === 'ukrainian_audio') {
        var curated = ns.curatedCatalog.listForDubbingSection();
        ns.tmdb.fetchCuratedDetails(
          network,
          curated,
          function (curatedItems) {
            ns.tmdb.discoverUkrainianOriginals(
              network,
              'movie',
              1,
              function (discovered) {
                var map = {};
                var merged = [];
                curatedItems.concat(discovered.results || []).forEach(function (item) {
                  var key = item.media_type + ':' + item.id;
                  if (!map[key] && ns.languageVerification.isEligibleForDubbingSection(item.audio)) {
                    map[key] = true;
                    merged.push(item);
                  }
                });
                done(
                  { results: merged },
                  'Поки немає недостатньо перевірених даних про український дубляж іноземних фільмів. Показано кураторські записи та україномовні оригінали з TMDB.'
                );
              },
              function () {
                done(
                  { results: curatedItems },
                  'Показано лише кураторський каталог. TMDB discover тимчасово недоступний.'
                );
              }
            );
          },
          fail
        );
        return;
      }

      ns.tmdb.popular(network, 'movie', 1, done, fail);
    }

    this.create = function () {
      alive = true;
      var meta = titles();
      html.find('.lampa-ua-screen__title').text(meta.title);
      html.find('.lampa-ua-screen__subtitle').text(meta.subtitle);

      if (mode === 'ukrainian_audio') {
        html
          .find('.lampa-ua-notice')
          .addClass('lampa-ua-notice--warn')
          .text(
            'Увага: офіційні публічні API українських стрімінгів для підтвердження дубляжу не інтегровані. ' +
              'Не підтверджуємо дубляж лише за доступністю в Україні.'
          );
      } else if (mode === 'available_ua') {
        html
          .find('.lampa-ua-notice')
          .text('Список базується на TMDB Watch Providers (region=UA).');
      } else {
        html.find('.lampa-ua-notice').hide();
      }

      scroll.append(html);
      load.call(this);
      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      if (network) {
        network.clear();
      }
      scroll.destroy();
      html.remove();
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.CatalogComponent = CatalogComponent;
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/search.js ===== */
(function (ns) {
  'use strict';

  function SearchComponent(_object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var lastRef = { current: false };
    var alive = false;
    var requestSeq = 0;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title">Пошук</div>' +
        '<div class="lampa-ua-screen__subtitle">Фільми та серіали (українською або англійською). Запити з дебаунсом.</div>' +
        '</div>' +
        '<div class="lampa-ua-search">' +
        '<input class="lampa-ua-search__input selector" type="text" placeholder="Назва фільму або серіалу" />' +
        '</div>' +
        '<div class="lampa-ua-notice"></div>' +
        '<div class="lampa-ua-grid"></div>' +
        '</div>'
    );
    var input = html.find('.lampa-ua-search__input');
    var notice = html.find('.lampa-ua-notice');
    var grid = html.find('.lampa-ua-grid');

    function setNotice(text, isWarn) {
      notice.toggleClass('lampa-ua-notice--warn', !!isWarn);
      if (!text) {
        notice.hide().text('');
        return;
      }
      notice.show().text(text);
    }

    function renderItems(items) {
      grid.empty();
      if (!items.length) {
        grid.html('<div class="lampa-ua-empty">Нічого не знайдено.</div>');
        return;
      }
      items.forEach(function (item) {
        var card = ns.movieCard.createCard(item, function (selected) {
          ns.router.openDetails(selected);
        });
        ns.controllerHelper.rememberFocus(card, lastRef);
        grid.append(card);
      });
    }

    function runSearch(query) {
      var q = (query || '').trim();
      if (!q) {
        setNotice('Введіть запит для пошуку.');
        grid.empty();
        return;
      }

      if (!ns.api.resolveApiKey()) {
        setNotice('Додайте TMDB API ключ у Налаштування → Lampa UA.', true);
        return;
      }

      var seq = ++requestSeq;
      setNotice('Пошук…');
      this.activity.loader(true);

      ns.tmdb.searchMulti(
        network,
        q,
        1,
        function (data) {
          if (!alive || seq !== requestSeq) {
            return;
          }
          this.activity.loader(false);
          var results = data.results || [];
          if (!results.length) {
            setNotice('За запитом нічого не знайдено.');
            renderItems([]);
          } else {
            setNotice('Знайдено: ' + (data.total_results || results.length));
            renderItems(results);
          }
          Lampa.Controller.toggle('content');
        }.bind(this),
        function (err) {
          if (!alive || seq !== requestSeq) {
            return;
          }
          this.activity.loader(false);
          setNotice(
            err && err.code === 'MISSING_API_KEY'
              ? 'Додайте TMDB API ключ.'
              : 'Помилка пошуку TMDB.',
            true
          );
        }.bind(this)
      );
    }

    var debouncedSearch = ns.compatibility.debounce(
      function (value) {
        runSearch.call(this, value);
      }.bind(this),
      ns.CONFIG.SEARCH_DEBOUNCE_MS
    );

    this.create = function () {
      alive = true;
      scroll.append(html);
      setNotice('Введіть запит. На TV: сфокусуйте поле та відкрийте клавіатуру кнопкою OK.');

      ns.controllerHelper.rememberFocus(input, lastRef);

      input.on('hover:enter', function () {
        if (Lampa.Input && typeof Lampa.Input.edit === 'function') {
          Lampa.Input.edit(
            {
              value: input.val() || '',
              title: 'Пошук Lampa UA',
              free: true,
              nosave: true
            },
            function (value) {
              input.val(value || '');
              debouncedSearch.cancel();
              runSearch.call(this, value || '');
            }.bind(this)
          );
        } else {
          input.focus();
        }
      }.bind(this));

      input.on('input', function () {
        debouncedSearch(input.val());
      });

      input.on('keydown', function (e) {
        if (e.keyCode === 13) {
          debouncedSearch.cancel();
          runSearch.call(this, input.val());
        }
      }.bind(this));

      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      debouncedSearch.cancel();
      if (network) {
        network.clear();
      }
      scroll.destroy();
      html.remove();
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.SearchComponent = SearchComponent;
})(window.LampaUA = window.LampaUA || {});

/* ===== src/components/details.js ===== */
(function (ns) {
  'use strict';

  function DetailsComponent(object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var lastRef = { current: false };
    var alive = false;
    var seed = (object && object.item) || {};
    var mediaType = (object && object.media_type) || seed.media_type || 'movie';
    var id = (object && object.id) || seed.id;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-details">' +
        '<div class="lampa-ua-details__poster"></div>' +
        '<div class="lampa-ua-details__content">' +
        '<div class="lampa-ua-details__title"></div>' +
        '<div class="lampa-ua-details__original"></div>' +
        '<div class="lampa-ua-chips"></div>' +
        '<div class="lampa-ua-status"></div>' +
        '<div class="lampa-ua-details__source"></div>' +
        '<div class="lampa-ua-details__overview"></div>' +
        '<div class="lampa-ua-section-title">Доступно в Україні</div>' +
        '<div class="lampa-ua-providers"></div>' +
        '<div class="lampa-ua-actions"></div>' +
        '</div>' +
        '</div>' +
        '</div>'
    );

    function renderDetails(item, providers) {
      var esc = ns.escaping.escapeHtml;
      var audio = item.audio || ns.languageVerification.classify(item);

      html.find('.lampa-ua-details__title').text(item.title || 'Без назви');
      html
        .find('.lampa-ua-details__original')
        .text(item.original_title && item.original_title !== item.title ? item.original_title : '');

      var posterBox = html.find('.lampa-ua-details__poster');
      posterBox.empty();
      if (item.poster) {
        posterBox.append(
          ns.dom.$(
            '<img src="' + ns.escaping.escapeAttr(item.poster) + '" alt="" />'
          )
        );
      } else {
        posterBox.append(ns.dom.$('<div class="lampa-ua-card__placeholder">Немає постера</div>'));
      }

      var chips = html.find('.lampa-ua-chips');
      chips.empty();
      [
        ns.movieCard.typeLabel(item.media_type),
        item.year || '',
        typeof item.vote_average === 'number' && item.vote_average > 0
          ? '★ ' + item.vote_average.toFixed(1)
          : '',
        (item.genres || []).slice(0, 3).join(', ')
      ]
        .filter(Boolean)
        .forEach(function (label) {
          chips.append(
            ns.dom.$('<div class="lampa-ua-chip">' + esc(label) + '</div>')
          );
        });

      var statusEl = html.find('.lampa-ua-status');
      statusEl
        .attr('class', 'lampa-ua-status ' + audio.className)
        .text(audio.label);

      html
        .find('.lampa-ua-details__source')
        .text('Джерело: ' + (audio.source || 'немає'));

      html.find('.lampa-ua-details__overview').text(item.overview || 'Опис відсутній.');

      var providersBox = html.find('.lampa-ua-providers');
      providersBox.empty();
      if (providers && providers.available) {
        var names = ns.providers.flattenNames(providers);
        providersBox.append(
          ns.dom.$(
            '<div class="lampa-ua-notice">Доступно в Україні: ' +
              esc(names.join(', ')) +
              '. ' +
              esc(providers.note || '') +
              '</div>'
          )
        );
      } else {
        var warn =
          (providers && providers.note) ||
          'Для цього тайтлу в TMDB/JustWatch немає запису провайдерів для регіону UA.';
        providersBox.append(
          ns.dom.$(
            '<div class="lampa-ua-notice lampa-ua-notice--warn">' + esc(warn) + '</div>'
          )
        );
      }

      var actions = html.find('.lampa-ua-actions');
      actions.empty();

      var openFull = ns.dom.$(
        '<div class="lampa-ua-action selector">Відкрити картку Lampa</div>'
      );
      ns.controllerHelper.rememberFocus(openFull, lastRef);
      openFull.on('hover:enter', function () {
        ns.router.openFullCard(item);
      });
      actions.append(openFull);

      if (providers && providers.link && ns.compatibility.isValidHttpUrl(providers.link)) {
        var openJustWatch = ns.dom.$(
          '<div class="lampa-ua-action selector">Де дивитись (JustWatch / TMDB)</div>'
        );
        ns.controllerHelper.rememberFocus(openJustWatch, lastRef);
        openJustWatch.on('hover:enter', function () {
          ns.compatibility.openExternal(providers.link);
        });
        actions.append(openJustWatch);
      }
    }

    this.create = function () {
      alive = true;
      scroll.append(html);

      if (!id) {
        html
          .find('.lampa-ua-details__title')
          .text('Немає ідентифікатора контенту');
        return this.render();
      }

      this.activity.loader(true);

      ns.tmdb.details(
        network,
        mediaType,
        id,
        function (item, raw, embeddedProviders) {
          if (!alive) {
            return;
          }

          var embedded = ns.providers.normalizeProviders(embeddedProviders || raw);
          if (embedded && embedded.available) {
            this.activity.loader(false);
            renderDetails(item, embedded);
            Lampa.Controller.toggle('content');
            return;
          }

          ns.providers.fetchProviders(
            network,
            item.media_type,
            item.id,
            function (providers) {
              if (!alive) {
                return;
              }
              this.activity.loader(false);
              renderDetails(item, providers);
              Lampa.Controller.toggle('content');
            }.bind(this),
            function (errProviders) {
              if (!alive) {
                return;
              }
              this.activity.loader(false);
              renderDetails(
                item,
                errProviders && errProviders.note ? errProviders : embedded
              );
              Lampa.Controller.toggle('content');
            }.bind(this)
          );
        }.bind(this),
        function () {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          if (seed && seed.id) {
            seed.audio = ns.languageVerification.classify(seed);
            renderDetails(seed, ns.providers.normalizeProviders(null));
          } else {
            html.find('.lampa-ua-details__title').text('Не вдалося завантажити деталі');
          }
        }.bind(this)
      );

      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      if (network) {
        network.clear();
      }
      scroll.destroy();
      html.remove();
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.DetailsComponent = DetailsComponent;
})(window.LampaUA = window.LampaUA || {});

/* ===== src/core/plugin.js ===== */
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

/* ===== src/index.js ===== */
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
  var cssText = '.lampa-ua-screen {\n  padding: 1.2em 1.5em 2em;\n  color: #f2f4f8;\n}\n\n.lampa-ua-screen__header {\n  margin-bottom: 1.2em;\n}\n\n.lampa-ua-screen__title {\n  font-size: 1.8em;\n  font-weight: 700;\n  margin: 0 0 0.25em;\n}\n\n.lampa-ua-screen__subtitle {\n  opacity: 0.75;\n  font-size: 1em;\n  max-width: 50em;\n  line-height: 1.45;\n}\n\n.lampa-ua-nav {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.7em;\n  margin: 1.2em 0 1.5em;\n}\n\n.lampa-ua-nav__btn {\n  min-width: 10em;\n  padding: 0.85em 1.1em;\n  border-radius: 0.45em;\n  background: rgba(255, 255, 255, 0.06);\n  border: 0.12em solid transparent;\n  color: #fff;\n  font-size: 1.05em;\n}\n\n.lampa-ua-nav__btn.focus,\n.lampa-ua-nav__btn.hover,\n.selector.lampa-ua-nav__btn.focus {\n  background: #1f6feb;\n  border-color: #79b8ff;\n  transform: translateY(-0.05em);\n}\n\n.lampa-ua-grid {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 1em;\n}\n\n.lampa-ua-card {\n  width: 10.5em;\n  background: rgba(18, 22, 30, 0.92);\n  border-radius: 0.55em;\n  overflow: hidden;\n  border: 0.14em solid transparent;\n  transition: border-color 0.12s ease, transform 0.12s ease;\n}\n\n.lampa-ua-card.focus,\n.lampa-ua-card.hover {\n  border-color: #79b8ff;\n  transform: scale(1.04);\n  z-index: 2;\n}\n\n.lampa-ua-card__poster {\n  position: relative;\n  height: 15.5em;\n  background: #10141c;\n}\n\n.lampa-ua-card__img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  display: block;\n}\n\n.lampa-ua-card__placeholder {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  height: 100%;\n  opacity: 0.55;\n  padding: 0.8em;\n  text-align: center;\n}\n\n.lampa-ua-card__type,\n.lampa-ua-card__rating {\n  position: absolute;\n  top: 0.45em;\n  padding: 0.18em 0.45em;\n  border-radius: 0.3em;\n  font-size: 0.75em;\n  background: rgba(0, 0, 0, 0.72);\n}\n\n.lampa-ua-card__type {\n  left: 0.45em;\n}\n\n.lampa-ua-card__rating {\n  right: 0.45em;\n  color: #ffd166;\n}\n\n.lampa-ua-card__body {\n  padding: 0.65em 0.7em 0.8em;\n}\n\n.lampa-ua-card__title {\n  font-size: 0.95em;\n  font-weight: 600;\n  line-height: 1.25;\n  max-height: 2.5em;\n  overflow: hidden;\n}\n\n.lampa-ua-card__original {\n  margin-top: 0.2em;\n  font-size: 0.78em;\n  opacity: 0.65;\n  max-height: 1.2em;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.lampa-ua-card__meta {\n  margin-top: 0.35em;\n  font-size: 0.78em;\n  opacity: 0.7;\n}\n\n.lampa-ua-status {\n  margin-top: 0.55em;\n  font-size: 0.72em;\n  line-height: 1.3;\n  padding: 0.35em 0.45em;\n  border-radius: 0.3em;\n  background: rgba(255, 255, 255, 0.06);\n}\n\n.lampa-ua-status--verified {\n  background: rgba(46, 160, 67, 0.25);\n  color: #7ee787;\n}\n\n.lampa-ua-status--available {\n  background: rgba(31, 111, 235, 0.28);\n  color: #9ecbff;\n}\n\n.lampa-ua-status--subs {\n  background: rgba(210, 153, 34, 0.25);\n  color: #ffdf5d;\n}\n\n.lampa-ua-status--unknown {\n  background: rgba(255, 255, 255, 0.06);\n  color: #c9d1d9;\n}\n\n.lampa-ua-status--unavailable {\n  background: rgba(248, 81, 73, 0.2);\n  color: #ff7b72;\n}\n\n.lampa-ua-notice {\n  margin: 1em 0;\n  padding: 1em 1.1em;\n  border-radius: 0.5em;\n  background: rgba(31, 111, 235, 0.15);\n  border: 0.08em solid rgba(121, 184, 255, 0.35);\n  line-height: 1.45;\n  max-width: 56em;\n}\n\n.lampa-ua-notice--warn {\n  background: rgba(210, 153, 34, 0.15);\n  border-color: rgba(255, 223, 93, 0.35);\n}\n\n.lampa-ua-search {\n  margin-bottom: 1.2em;\n}\n\n.lampa-ua-search__input {\n  width: 100%;\n  max-width: 36em;\n  padding: 0.9em 1em;\n  border-radius: 0.45em;\n  border: 0.12em solid rgba(255, 255, 255, 0.15);\n  background: rgba(0, 0, 0, 0.35);\n  color: #fff;\n  font-size: 1.15em;\n}\n\n.lampa-ua-search__input.focus,\n.lampa-ua-search__input:focus {\n  border-color: #79b8ff;\n  outline: none;\n}\n\n.lampa-ua-details {\n  display: flex;\n  gap: 1.4em;\n  align-items: flex-start;\n}\n\n.lampa-ua-details__poster {\n  width: 16em;\n  min-width: 14em;\n  border-radius: 0.55em;\n  overflow: hidden;\n  background: #10141c;\n}\n\n.lampa-ua-details__poster img {\n  width: 100%;\n  display: block;\n}\n\n.lampa-ua-details__content {\n  flex: 1;\n  min-width: 0;\n}\n\n.lampa-ua-details__title {\n  font-size: 2em;\n  margin: 0 0 0.2em;\n}\n\n.lampa-ua-details__original {\n  opacity: 0.7;\n  margin-bottom: 0.8em;\n}\n\n.lampa-ua-details__overview {\n  line-height: 1.55;\n  max-width: 48em;\n  margin: 1em 0;\n  opacity: 0.9;\n}\n\n.lampa-ua-chips {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.5em;\n  margin: 0.8em 0;\n}\n\n.lampa-ua-chip {\n  padding: 0.35em 0.7em;\n  border-radius: 999px;\n  background: rgba(255, 255, 255, 0.08);\n  font-size: 0.9em;\n}\n\n.lampa-ua-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.7em;\n  margin-top: 1.2em;\n}\n\n.lampa-ua-action {\n  padding: 0.85em 1.2em;\n  border-radius: 0.45em;\n  background: rgba(255, 255, 255, 0.08);\n  border: 0.12em solid transparent;\n}\n\n.lampa-ua-action.focus,\n.lampa-ua-action.hover {\n  background: #1f6feb;\n  border-color: #79b8ff;\n}\n\n.lampa-ua-empty {\n  padding: 2em 0.5em;\n  opacity: 0.8;\n  font-size: 1.1em;\n}\n\n.lampa-ua-section-title {\n  margin: 1.4em 0 0.8em;\n  font-size: 1.25em;\n  font-weight: 600;\n}\n\n@media (max-width: 720px) {\n  .lampa-ua-details {\n    flex-direction: column;\n  }\n\n  .lampa-ua-details__poster {\n    width: 12em;\n  }\n}\n';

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

})();
