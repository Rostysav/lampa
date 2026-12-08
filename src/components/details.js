(function (ns) {
  'use strict';

  function DetailsComponent(object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var lastRef = { current: false };
    var alive = false;
    var seed = (object && object.item) || {};
    var mediaType = (object && object.media_type) || seed.media_type || 'movie';
    var id = (object && object.id) || seed.id;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-details">' +
        '<div class="lampa-ua-details__poster"></div>' +
        '<div class="lampa-ua-details__content">' +
        '<div class="lampa-ua-details__title"></div>' +
        '<div class="lampa-ua-details__original"></div>' +
        '<div class="lampa-ua-chips"></div>' +
        '<div class="lampa-ua-status"></div>' +
        '<div class="lampa-ua-details__source"></div>' +
        '<div class="lampa-ua-details__overview"></div>' +
        '<div class="lampa-ua-section-title">Доступно в Україні</div>' +
        '<div class="lampa-ua-providers"></div>' +
        '<div class="lampa-ua-actions"></div>' +
        '</div>' +
        '</div>' +
        '</div>'
    );

    function renderDetails(item, providers) {
      var esc = ns.escaping.escapeHtml;
      var audio = item.audio || ns.languageVerification.classify(item);

      html.find('.lampa-ua-details__title').text(item.title || 'Без назви');
      html
        .find('.lampa-ua-details__original')
        .text(item.original_title && item.original_title !== item.title ? item.original_title : '');

      var posterBox = html.find('.lampa-ua-details__poster');
      posterBox.empty();
      if (item.poster) {
        posterBox.append(
          ns.dom.$(
            '<img src="' + ns.escaping.escapeAttr(item.poster) + '" alt="" />'
          )
        );
      } else {
        posterBox.append(ns.dom.$('<div class="lampa-ua-card__placeholder">Немає постера</div>'));
      }

      var chips = html.find('.lampa-ua-chips');
      chips.empty();
      [
        ns.movieCard.typeLabel(item.media_type),
        item.year || '',
        typeof item.vote_average === 'number' && item.vote_average > 0
          ? '★ ' + item.vote_average.toFixed(1)
          : '',
        (item.genres || []).slice(0, 3).join(', ')
      ]
        .filter(Boolean)
        .forEach(function (label) {
          chips.append(
            ns.dom.$('<div class="lampa-ua-chip">' + esc(label) + '</div>')
          );
        });

      var statusEl = html.find('.lampa-ua-status');
      statusEl
        .attr('class', 'lampa-ua-status ' + audio.className)
        .text(audio.label);

      html
        .find('.lampa-ua-details__source')
        .text('Джерело: ' + (audio.source || 'немає'));

      html.find('.lampa-ua-details__overview').text(item.overview || 'Опис відсутній.');

      var providersBox = html.find('.lampa-ua-providers');
      providersBox.empty();
      if (providers && providers.available) {
        var names = ns.providers.flattenNames(providers);
        providersBox.append(
          ns.dom.$(
            '<div class="lampa-ua-notice">Доступно в Україні: ' +
              esc(names.join(', ')) +
              '. ' +
              esc(providers.note || '') +
              '</div>'
          )
        );
      } else {
        var warn =
          (providers && providers.note) ||
          'Для цього тайтлу в TMDB/JustWatch немає запису провайдерів для регіону UA.';
        providersBox.append(
          ns.dom.$(
            '<div class="lampa-ua-notice lampa-ua-notice--warn">' + esc(warn) + '</div>'
          )
        );
      }

      var actions = html.find('.lampa-ua-actions');
      actions.empty();

      var openFull = ns.dom.$(
        '<div class="lampa-ua-action selector">Відкрити картку Lampa</div>'
      );
      ns.controllerHelper.rememberFocus(openFull, lastRef);
      openFull.on('hover:enter', function () {
        ns.router.openFullCard(item);
      });
      actions.append(openFull);

      if (providers && providers.link && ns.compatibility.isValidHttpUrl(providers.link)) {
        var openJustWatch = ns.dom.$(
          '<div class="lampa-ua-action selector">Де дивитись (JustWatch / TMDB)</div>'
        );
        ns.controllerHelper.rememberFocus(openJustWatch, lastRef);
        openJustWatch.on('hover:enter', function () {
          ns.compatibility.openExternal(providers.link);
        });
        actions.append(openJustWatch);
      }
    }

    this.create = function () {
      alive = true;
      scroll.append(html);

      if (!id) {
        html
          .find('.lampa-ua-details__title')
          .text('Немає ідентифікатора контенту');
        return this.render();
      }

      this.activity.loader(true);

      ns.tmdb.details(
        network,
        mediaType,
        id,
        function (item, raw, embeddedProviders) {
          if (!alive) {
            return;
          }

          var embedded = ns.providers.normalizeProviders(embeddedProviders || raw);
          if (embedded && embedded.available) {
            this.activity.loader(false);
            renderDetails(item, embedded);
            Lampa.Controller.toggle('content');
            return;
          }

          ns.providers.fetchProviders(
            network,
            item.media_type,
            item.id,
            function (providers) {
              if (!alive) {
                return;
              }
              this.activity.loader(false);
              renderDetails(item, providers);
              Lampa.Controller.toggle('content');
            }.bind(this),
            function (errProviders) {
              if (!alive) {
                return;
              }
              this.activity.loader(false);
              renderDetails(
                item,
                errProviders && errProviders.note ? errProviders : embedded
              );
              Lampa.Controller.toggle('content');
            }.bind(this)
          );
        }.bind(this),
        function () {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          if (seed && seed.id) {
            seed.audio = ns.languageVerification.classify(seed);
            renderDetails(seed, ns.providers.normalizeProviders(null));
          } else {
            html.find('.lampa-ua-details__title').text('Не вдалося завантажити деталі');
          }
        }.bind(this)
      );

      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      if (network) {
        network.clear();
      }
      scroll.destroy();
      html.remove();
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.DetailsComponent = DetailsComponent;
})(window.LampaUA = window.LampaUA || {});
