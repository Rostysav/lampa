'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('normalizeItem handles missing metadata', function () {
  var ns = loadPlugin();
  var item = ns.tmdb.normalizeItem({
    id: 1,
    media_type: 'movie'
  });

  assert.equal(item.title, 'Без назви');
  assert.equal(item.year, '');
  assert.equal(item.poster, '');
  assert.equal(item.audio.status, ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN);
});

test('normalizeItem rejects invalid payloads', function () {
  var ns = loadPlugin();
  assert.equal(ns.tmdb.normalizeItem(null), null);
  assert.equal(ns.tmdb.normalizeItem({}), null);
  assert.equal(ns.tmdb.normalizeItem({ id: 2, media_type: 'person' }), null);
});

test('normalizeList filters persons and maps movies/tv', function () {
  var ns = loadPlugin();
  var list = ns.tmdb.normalizeList({
    page: 1,
    total_pages: 1,
    total_results: 3,
    results: [
      { id: 10, media_type: 'movie', title: 'A', release_date: '2020-01-01', vote_average: 7.25 },
      { id: 11, media_type: 'tv', name: 'B', first_air_date: '2021-05-05' },
      { id: 12, media_type: 'person', name: 'Actor' },
      { title: 'broken' }
    ]
  });

  assert.equal(list.results.length, 2);
  assert.equal(list.results[0].year, '2020');
  assert.equal(list.results[0].vote_average, 7.25);
  assert.equal(list.results[1].media_type, 'tv');
});

test('normalizeList handles invalid API responses', function () {
  var ns = loadPlugin();
  var empty = ns.tmdb.normalizeList(undefined);
  assert.equal(empty.results.length, 0);
  assert.equal(empty.total_results, 0);
});
