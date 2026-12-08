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
