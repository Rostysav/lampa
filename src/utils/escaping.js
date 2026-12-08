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
