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
