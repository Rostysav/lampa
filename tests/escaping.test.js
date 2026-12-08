'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('escapeHtml escapes dangerous characters', function () {
  var ns = loadPlugin();
  assert.equal(ns.escaping.escapeHtml('<script>"x"&\'y\'</script>'),
    '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
});

test('escapeHtml handles nullish values', function () {
  var ns = loadPlugin();
  assert.equal(ns.escaping.escapeHtml(null), '');
  assert.equal(ns.escaping.escapeHtml(undefined), '');
});
