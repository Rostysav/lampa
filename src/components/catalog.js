(function (ns) {
  'use strict';

  function CatalogComponent(object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var mode = (object && object.mode) || 'popular_movies';
    var lastRef = { current: false };
    var alive = false;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title"></div>' +
        '<div class="lampa-ua-screen__subtitle"></div>' +
        '</div>' +
        '<div class="lampa-ua-notice"></div>' +
        '<div class="lampa-ua-grid"></div>' +
        '</div>'
    );

    function titles() {
      if (mode === 'popular_tv') {
        return {
          title: 'Популярні серіали',
          subtitle: 'Популярні TV-шоу за даними TMDB.'
        };
      }
      if (mode === 'ukrainian_audio') {
        return {
          title: 'Українська аудіодоріжка',
          subtitle:
            'Лише записи з підтвердженим або заявленим українським аудіо: кураторський каталог і TMDB original_language=uk.'
        };
      }
      if (mode === 'available_ua') {
        return {
          title: 'Доступно в Україні',
          subtitle:
            'Контент, для якого TMDB Watch Providers повертає регіон UA. Це не означає наявність українського дубляжу.'
        };
      }
      return {
        title: 'Популярні фільми',
        subtitle: 'Популярні фільми за даними TMDB.'
      };
    }

    function renderItems(items, emptyMessage) {
      var grid = html.find('.lampa-ua-grid');
      grid.empty();

      if (!items || !items.length) {
        grid.html(
          '<div class="lampa-ua-empty">' +
            ns.escaping.escapeHtml(emptyMessage || 'Нічого не знайдено.') +
            '</div>'
        );
        return;
      }

      items.forEach(function (item) {
        var card = ns.movieCard.createCard(item, function (selected) {
          ns.router.openDetails(selected);
        });
        ns.controllerHelper.rememberFocus(card, lastRef);
        grid.append(card);
      });
    }

    function load() {
      var self = this;
      this.activity.loader(true);

      function done(data, emptyMessage) {
        if (!alive) {
          return;
        }
        self.activity.loader(false);
        renderItems((data && data.results) || [], emptyMessage);
        Lampa.Controller.toggle('content');
      }

      function fail(err) {
        if (!alive) {
          return;
        }
        self.activity.loader(false);
        var msg =
          err && err.code === 'MISSING_API_KEY'
            ? 'Додайте TMDB API ключ у Налаштування → Lampa UA.'
            : 'Помилка завантаження TMDB.';
        renderItems([], msg);
      }

      if (mode === 'popular_tv') {
        ns.tmdb.popular(network, 'tv', 1, done, fail);
        return;
      }

      if (mode === 'available_ua') {
        ns.tmdb.discoverAvailableInUkraine(network, 'movie', 1, done, fail);
        return;
      }

      if (mode === 'ukrainian_audio') {
        var curated = ns.curatedCatalog.listForDubbingSection();
        ns.tmdb.fetchCuratedDetails(
          network,
          curated,
          function (curatedItems) {
            ns.tmdb.discoverUkrainianOriginals(
              network,
              'movie',
              1,
              function (discovered) {
                var map = {};
                var merged = [];
                curatedItems.concat(discovered.results || []).forEach(function (item) {
                  var key = item.media_type + ':' + item.id;
                  if (!map[key] && ns.languageVerification.isEligibleForDubbingSection(item.audio)) {
                    map[key] = true;
                    merged.push(item);
                  }
                });
                done(
                  { results: merged },
                  'Поки немає недостатньо перевірених даних про український дубляж іноземних фільмів. Показано кураторські записи та україномовні оригінали з TMDB.'
                );
              },
              function () {
                done(
                  { results: curatedItems },
                  'Показано лише кураторський каталог. TMDB discover тимчасово недоступний.'
                );
              }
            );
          },
          fail
        );
        return;
      }

      ns.tmdb.popular(network, 'movie', 1, done, fail);
    }

    this.create = function () {
      alive = true;
      var meta = titles();
      html.find('.lampa-ua-screen__title').text(meta.title);
      html.find('.lampa-ua-screen__subtitle').text(meta.subtitle);

      if (mode === 'ukrainian_audio') {
        html
          .find('.lampa-ua-notice')
          .addClass('lampa-ua-notice--warn')
          .text(
            'Увага: офіційні публічні API українських стрімінгів для підтвердження дубляжу не інтегровані. ' +
              'Не підтверджуємо дубляж лише за доступністю в Україні.'
          );
      } else if (mode === 'available_ua') {
        html
          .find('.lampa-ua-notice')
          .text('Список базується на TMDB Watch Providers (region=UA).');
      } else {
        html.find('.lampa-ua-notice').hide();
      }

      scroll.append(html);
      load.call(this);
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
  ns.components.CatalogComponent = CatalogComponent;
})(window.LampaUA = window.LampaUA || {});
