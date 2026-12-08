'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('normalizeProviders returns unavailable for missing UA region', function () {
  var ns = loadPlugin();
  var result = ns.providers.normalizeProviders({ results: { US: { flatrate: [] } } });
  assert.equal(result.available, false);
  assert.match(result.note, /немає запису провайдерів|UA/);
});

test('normalizeProviders accepts append_to_response watch/providers block', function () {
  var ns = loadPlugin();
  var result = ns.providers.normalizeProviders({
    'watch/providers': {
      results: {
        UA: {
          flatrate: [{ provider_id: 8, provider_name: 'Netflix' }]
        }
      }
    }
  });
  assert.equal(result.available, true);
  assert.equal(result.flatrate[0].name, 'Netflix');
});

test('normalizeProviders maps UA providers without claiming dubbing', function () {
  var ns = loadPlugin();
  var result = ns.providers.normalizeProviders({
    results: {
      UA: {
        link: 'https://www.themoviedb.org/movie/1/watch',
        flatrate: [{ provider_id: 1, provider_name: 'MEGOGO', logo_path: '/x.png' }]
      }
    }
  });

  assert.equal(result.available, true);
  assert.equal(result.flatrate.length, 1);
  assert.equal(result.flatrate[0].name, 'MEGOGO');
  assert.match(result.note, /не підтверджує/);
});
