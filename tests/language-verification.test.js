'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var loadPlugin = require('./helpers/load-plugin').loadPlugin;

test('does not infer dubbing from Ukrainian title or UA availability', function () {
  var ns = loadPlugin();
  var result = ns.languageVerification.classify({
    id: 999999001,
    media_type: 'movie',
    title: 'Українська назва',
    overview: 'Український опис',
    original_language: 'en',
    origin_country: ['UA']
  });

  assert.equal(result.status, ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN);
});

test('TMDB original_language=uk yields UKRAINIAN_AUDIO_AVAILABLE', function () {
  var ns = loadPlugin();
  var result = ns.languageVerification.classify({
    id: 999999002,
    media_type: 'movie',
    title: 'Test',
    original_language: 'uk'
  });

  assert.equal(result.status, ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE);
  assert.match(result.source, /original_language/);
});

test('curated catalog overrides unknown status', function () {
  var ns = loadPlugin();
  var curated = ns.curatedCatalog.entries[0];
  var result = ns.languageVerification.classify({
    id: curated.tmdbId,
    media_type: curated.mediaType,
    title: 'Curated',
    original_language: 'uk'
  });

  assert.equal(result.status, curated.status);
  assert.match(result.source, /Кураторський/);
});

test('eligible dubbing section statuses', function () {
  var ns = loadPlugin();
  assert.equal(
    ns.languageVerification.isEligibleForDubbingSection({
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
    }),
    true
  );
  assert.equal(
    ns.languageVerification.isEligibleForDubbingSection({
      status: ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN
    }),
    false
  );
});
