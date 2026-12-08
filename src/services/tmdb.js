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
