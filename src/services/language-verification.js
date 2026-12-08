(function (ns) {
  'use strict';

  var STATUS_META = {};
  STATUS_META[ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING] = {
    label: 'Український дубляж підтверджено',
    className: 'lampa-ua-status--verified',
    priority: 1
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE] = {
    label: 'Українська аудіодоріжка',
    className: 'lampa-ua-status--available',
    priority: 2
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_SUBTITLES_ONLY] = {
    label: 'Лише українські субтитри',
    className: 'lampa-ua-status--subs',
    priority: 3
  };
  STATUS_META[ns.AudioStatus.UKRAINIAN_AUDIO_NOT_AVAILABLE] = {
    label: 'Українська аудіодоріжка недоступна',
    className: 'lampa-ua-status--unavailable',
    priority: 4
  };
  STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN] = {
    label: 'Інформація про аудіодоріжку відсутня',
    className: 'lampa-ua-status--unknown',
    priority: 5
  };

  function createResult(status, source, extra) {
    var meta = STATUS_META[status] || STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN];
    var result = {
      status: status,
      label: meta.label,
      className: meta.className,
      source: source || 'немає джерела',
      evidence: []
    };

    if (extra) {
      Object.keys(extra).forEach(function (key) {
        result[key] = extra[key];
      });
    }

    return result;
  }

  /**
   * Classify Ukrainian audio status.
   * Never infers dubbing from title, description, country, subtitles, or UA providers.
   */
  function classify(item, options) {
    options = options || {};
    var mediaType = (item && (item.media_type || item.type)) || options.mediaType || 'movie';
    var id = item && item.id;
    var evidence = [];

    if (id) {
      var curated = ns.curatedCatalog.find(mediaType, id);
      if (curated) {
        evidence.push({
          type: 'curated',
          source: curated.source,
          status: curated.status
        });
        return createResult(curated.status, curated.source, {
          evidence: evidence,
          audioKind: curated.audioKind,
          note: curated.note
        });
      }
    }

    var originalLanguage = item && item.original_language;
    if (originalLanguage === 'uk') {
      evidence.push({
        type: 'tmdb_original_language',
        source: 'TMDB original_language=uk',
        status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
      });
      return createResult(
        ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE,
        'TMDB: original_language = uk (українськомовний оригінал)',
        {
          evidence: evidence,
          audioKind: 'original',
          note: 'Оригінальна мова виробництва — українська. Це не підтверджує дубляж іноземного контенту.'
        }
      );
    }

    // spoken_languages from TMDB describes production languages, not streaming dub tracks.
    // Do not treat spoken_languages as verified Ukrainian dubbing for foreign titles.
    if (options.allowSpokenLanguagesHint && item && item.spoken_languages) {
      var hasUkSpoken = false;
      (item.spoken_languages || []).forEach(function (lang) {
        if (lang && (lang.iso_639_1 === 'uk' || lang.name === 'Ukrainian')) {
          hasUkSpoken = true;
        }
      });
      if (hasUkSpoken && originalLanguage === 'uk') {
        evidence.push({
          type: 'tmdb_spoken_languages',
          source: 'TMDB spoken_languages includes uk',
          status: ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
        });
      }
    }

    return createResult(
      ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN,
      'Немає надійного джерела про українську аудіодоріжку',
      {
        evidence: evidence,
        note: 'Наявність у провайдерів України або українські субтитри / назва не підтверджують дубляж.'
      }
    );
  }

  function getMeta(status) {
    return STATUS_META[status] || STATUS_META[ns.AudioStatus.AUDIO_LANGUAGE_UNKNOWN];
  }

  function isEligibleForDubbingSection(result) {
    if (!result) {
      return false;
    }
    return (
      result.status === ns.AudioStatus.VERIFIED_UKRAINIAN_DUBBING ||
      result.status === ns.AudioStatus.UKRAINIAN_AUDIO_AVAILABLE
    );
  }

  ns.languageVerification = {
    classify: classify,
    createResult: createResult,
    getMeta: getMeta,
    isEligibleForDubbingSection: isEligibleForDubbingSection,
    STATUS_META: STATUS_META
  };
})(window.LampaUA = window.LampaUA || {});
