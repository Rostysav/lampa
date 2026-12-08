(function (ns) {
  'use strict';

  function HomeComponent(_object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title">Lampa UA</div>' +
        '<div class="lampa-ua-screen__subtitle">' +
        'Каталог фільмів і серіалів з акцентом на українську аудіодоріжку та доступність в Україні. ' +
        'Дубляж ніколи не виводиться з назви, субтитрів чи наявності у стрімінгу.' +
        '</div>' +
        '</div>' +
        '<div class="lampa-ua-nav"></div>' +
        '<div class="lampa-ua-notice lampa-ua-api-notice"></div>' +
        '<div class="lampa-ua-section-title">Популярне зараз</div>' +
        '<div class="lampa-ua-grid lampa-ua-home-grid"></div>' +
        '</div>'
    );
    var lastRef = { current: false };
    var alive = false;
    var body = html;

    function addNav(title, action) {
      var btn = ns.dom.$(
        '<div class="lampa-ua-nav__btn selector">' + ns.escaping.escapeHtml(title) + '</div>'
      );
      ns.controllerHelper.rememberFocus(btn, lastRef);
      btn.on('hover:enter', action);
      html.find('.lampa-ua-nav').append(btn);
      return btn;
    }

    function ensureApiKeyNotice() {
      var notice = html.find('.lampa-ua-api-notice');
      if (!ns.api.resolveApiKey()) {
        notice
          .addClass('lampa-ua-notice--warn')
          .text(
            'Додайте TMDB API ключ у Налаштування → Lampa UA. Без ключа каталог не завантажиться.'
          );
        return false;
      }
      notice.text(
        'Статус української аудіодоріжки базується на кураторському каталозі та TMDB original_language=uk. ' +
          'Публічних офіційних API MEGOGO / SWEET.TV / Kyivstar TV / Takflix для перевірки дубляжу не підтверджено.'
      );
      return true;
    }

    function renderItems(items) {
      var grid = html.find('.lampa-ua-home-grid');
      grid.empty();
      items.slice(0, 12).forEach(function (item) {
        var card = ns.movieCard.createCard(item, function (selected) {
          ns.router.openDetails(selected);
        });
        ns.controllerHelper.rememberFocus(card, lastRef);
        grid.append(card);
      });
    }

    this.create = function () {
      alive = true;
      scroll.append(html);

      addNav('Популярні фільми', function () {
        ns.router.openCatalog('popular_movies', 'Популярні фільми');
      });
      addNav('Популярні серіали', function () {
        ns.router.openCatalog('popular_tv', 'Популярні серіали');
      });
      addNav('Пошук', function () {
        ns.router.openSearch();
      });
      addNav('Український дубляж', function () {
        ns.router.openCatalog('ukrainian_audio', 'Українська аудіодоріжка');
      });
      addNav('Доступно в Україні', function () {
        ns.router.openCatalog('available_ua', 'Доступно в Україні');
      });
      addNav('Налаштування', function () {
        if (Lampa.Settings && Lampa.Settings.create) {
          Lampa.Activity.push({
            url: '',
            title: 'Налаштування',
            component: 'settings',
            page: 1
          });
        } else if (Lampa.Noty) {
          Lampa.Noty.show('Відкрийте Налаштування → Lampa UA для API ключа');
        }
      });

      if (!ensureApiKeyNotice()) {
        this.activity.loader(false);
        return this.render();
      }

      this.activity.loader(true);
      ns.tmdb.trending(
        network,
        'movie',
        1,
        function (data) {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          renderItems(data.results || []);
          if (this.start) {
            // refresh focus pool after async render
          }
          Lampa.Controller.toggle('content');
        }.bind(this),
        function (err) {
          if (!alive) {
            return;
          }
          this.activity.loader(false);
          html
            .find('.lampa-ua-home-grid')
            .html(
              '<div class="lampa-ua-empty">' +
                ns.escaping.escapeHtml(
                  (err && err.code === 'MISSING_API_KEY'
                    ? 'Додайте TMDB API ключ у налаштуваннях плагіна.'
                    : 'Не вдалося завантажити дані TMDB. Перевірте ключ і мережу.')
                ) +
                '</div>'
            );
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
      if (body && body.remove) {
        body.remove();
      }
    };

    this.render = function () {
      return scroll.render();
    };
  }

  ns.components = ns.components || {};
  ns.components.HomeComponent = HomeComponent;
})(window.LampaUA = window.LampaUA || {});
