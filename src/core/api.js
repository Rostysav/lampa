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
