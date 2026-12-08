(function (ns) {
  'use strict';

  /**
   * Community-maintained curated entries for Ukrainian audio verification.
   * Only include titles with a documented verification basis.
   *
   * status: VERIFIED_UKRAINIAN_DUBBING | UKRAINIAN_AUDIO_AVAILABLE | UKRAINIAN_SUBTITLES_ONLY | UKRAINIAN_AUDIO_NOT_AVAILABLE
   * audioKind: original | dubbing
   * source: human-readable provenance shown in UI
   */
  var ENTRIES = [
    {
      tmdbId: 9074,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Тіні забутих предків)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 265177,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Плем\'я)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 611012,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Атлантида)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 567604,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Додому)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 726739,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Погані дороги)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 985939,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (Памфір)',
      note: 'Український оригінал'
    },
    {
      tmdbId: 1084242,
      mediaType: 'movie',
      status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
      audioKind: 'original',
      source: 'Кураторський каталог: оригінальна українська аудіодоріжка (20 днів у Маріуполі)',
      note: 'Український оригінал'
    }
  ];

  function keyOf(mediaType, id) {
    return String(mediaType || 'movie') + ':' + String(id);
  }

  function buildIndex() {
    var map = {};
    ENTRIES.forEach(function (entry) {
      map[keyOf(entry.mediaType, entry.tmdbId)] = entry;
    });
    return map;
  }

  var INDEX = buildIndex();

  function find(mediaType, id) {
    return INDEX[keyOf(mediaType, id)] || null;
  }

  function listVerified() {
    return ENTRIES.slice();
  }

  function listForDubbingSection() {
    return ENTRIES.filter(function (entry) {
      return (
        entry.status === ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING ||
        entry.status === ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
      );
    });
  }

  ns.curatedCatalog = {
    entries: ENTRIES,
    find: find,
    listVerified: listVerified,
    listForDubbingSection: listForDubbingSection
  };
})(window.LampaUA = window.LampaUA || {});
