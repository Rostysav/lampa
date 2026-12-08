(function (ns) {
  'use strict';

  function ratingText(value) {
    if (typeof value !== 'number' || isNaN(value) || value <= 0) {
      return '';
    }
    return value.toFixed(1);
  }

  function typeLabel(mediaType) {
    return mediaType === 'tv' ? 'Серіал' : 'Фільм';
  }

  function createCard(item, onEnter) {
    var esc = ns.escaping.escapeHtml;
    var audio = item.audio || ns.languageVerification.classify(item);
    var rating = ratingText(item.vote_average);
    var poster = item.poster || '';
    var title = item.title || 'Без назви';
    var original = item.original_title && item.original_title !== title ? item.original_title : '';
    var year = item.year || '';
    var genre = (item.genres && item.genres[0]) || '';

    var html =
      '<div class="lampa-ua-card selector" tabindex="0">' +
      '<div class="lampa-ua-card__poster">' +
      (poster
        ? '<img class="lampa-ua-card__img" src="' +
          ns.escaping.escapeAttr(poster) +
          '" alt="" loading="lazy" />'
        : '<div class="lampa-ua-card__placeholder">Немає постера</div>') +
      '<div class="lampa-ua-card__type">' +
      esc(typeLabel(item.media_type)) +
      '</div>' +
      (rating ? '<div class="lampa-ua-card__rating">' + esc(rating) + '</div>' : '') +
      '</div>' +
      '<div class="lampa-ua-card__body">' +
      '<div class="lampa-ua-card__title">' +
      esc(title) +
      '</div>' +
      (original ? '<div class="lampa-ua-card__original">' + esc(original) + '</div>' : '') +
      '<div class="lampa-ua-card__meta">' +
      esc([year, genre].filter(Boolean).join(' · ')) +
      '</div>' +
      '<div class="lampa-ua-status ' +
      esc(audio.className) +
      '">' +
      esc(audio.label) +
      '</div>' +
      '</div>' +
      '</div>';

    var $card = ns.dom.$(html);
    if (typeof window.$ === 'function') {
      $card.on('hover:enter', function () {
        if (onEnter) {
          onEnter(item);
        }
      });
    } else if ($card && $card.addEventListener) {
      $card.addEventListener('click', function () {
        if (onEnter) {
          onEnter(item);
        }
      });
    }

    return $card;
  }

  ns.movieCard = {
    createCard: createCard,
    ratingText: ratingText,
    typeLabel: typeLabel
  };
})(window.LampaUA = window.LampaUA || {});
