'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('isValidHttpUrl accepts http and https only', function () {
  var ns = loadPlugin();
  assert.equal(ns.compatibility.isValidHttpUrl('https://www.themoviedb.org/'), true);
  assert.equal(ns.compatibility.isValidHttpUrl('http://example.com/path'), true);
  assert.equal(ns.compatibility.isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(ns.compatibility.isValidHttpUrl('ftp://example.com'), false);
  assert.equal(ns.compatibility.isValidHttpUrl(''), false);
  assert.equal(ns.compatibility.isValidHttpUrl(null), false);
});
