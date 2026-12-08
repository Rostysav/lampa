'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('searchMulti with empty query returns empty results without network', function () {
  var ns = loadPlugin();
  var called = false;
  var fakeNetwork = {
    last: function () {
      called = true;
    },
    silent: function () {
      called = true;
    }
  };

  var received = null;
  ns.tmdb.searchMulti(fakeNetwork, '   ', 1, function (data) {
    received = data;
  });

  assert.equal(called, false);
  assert.equal(received.total_results, 0);
  assert.equal(received.results.length, 0);
});

test('debounce delays repeated calls', function (t, done) {
  var ns = loadPlugin();
  var count = 0;
  var fn = ns.compatibility.debounce(function () {
    count += 1;
  }, 40);

  fn();
  fn();
  fn();

  setTimeout(function () {
    assert.equal(count, 1);
    done();
  }, 80);
});
