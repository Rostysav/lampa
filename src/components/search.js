(function (ns) {
  'use strict';

  function SearchComponent(_object) {
    var network = ns.api.createNetwork();
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var lastRef = { current: false };
    var alive = false;
    var requestSeq = 0;
    var html = ns.dom.$(
      '<div class="lampa-ua-screen">' +
        '<div class="lampa-ua-screen__header">' +
        '<div class="lampa-ua-screen__title">Пошук</div>' +
        '<div class="lampa-ua-screen__subtitle">Фільми та серіали (українською або англійською). Запити з дебаунсом.</div>' +
        '</div>' +
        '<div class="lampa-ua-search">' +
        '<input class="lampa-ua-search__input selector" type="text" placeholder="Назва фільму або серіалу" />' +
        '</div>' +
        '<div class="lampa-ua-notice"></div>' +
        '<div class="lampa-ua-grid"></div>' +
        '</div>'
    );
    var input = html.find('.lampa-ua-search__input');
    var notice = html.find('.lampa-ua-notice');
    var grid = html.find('.lampa-ua-grid');

    function setNotice(text, isWarn) {
      notice.toggleClass('lampa-ua-notice--warn', !!isWarn);
      if (!text) {
        notice.hide().text('');
        return;
      }
      notice.show().text(text);
    }

    function renderItems(items) {
      grid.empty();
      if (!items.length) {
        grid.html('<div class="lampa-ua-empty">Нічого не знайдено.</div>');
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

    function runSearch(query) {
      var q = (query || '').trim();
      if (!q) {
        setNotice('Введіть запит для пошуку.');
        grid.empty();
        return;
      }

      if (!ns.api.resolveApiKey()) {
        setNotice('Додайте TMDB API ключ у Налаштування → Lampa UA.', true);
        return;
      }

      var seq = ++requestSeq;
      setNotice('Пошук…');
      this.activity.loader(true);

      ns.tmdb.searchMulti(
        network,
        q,
        1,
        function (data) {
          if (!alive || seq !== requestSeq) {
            return;
          }
          this.activity.loader(false);
          var results = data.results || [];
          if (!results.length) {
            setNotice('За запитом нічого не знайдено.');
            renderItems([]);
          } else {
            setNotice('Знайдено: ' + (data.total_results || results.length));
            renderItems(results);
          }
          Lampa.Controller.toggle('content');
        }.bind(this),
        function (err) {
          if (!alive || seq !== requestSeq) {
            return;
          }
          this.activity.loader(false);
          setNotice(
            err && err.code === 'MISSING_API_KEY'
              ? 'Додайте TMDB API ключ.'
              : 'Помилка пошуку TMDB.',
            true
          );
        }.bind(this)
      );
    }

    var debouncedSearch = ns.compatibility.debounce(
      function (value) {
        runSearch.call(this, value);
      }.bind(this),
      ns.CONFIG.SEARCH_DEBOUNCE_MS
    );

    this.create = function () {
      alive = true;
      scroll.append(html);
      setNotice('Введіть запит. На TV: сфокусуйте поле та відкрийте клавіатуру кнопкою OK.');

      ns.controllerHelper.rememberFocus(input, lastRef);

      input.on('hover:enter', function () {
        if (Lampa.Input && typeof Lampa.Input.edit === 'function') {
          Lampa.Input.edit(
            {
              value: input.val() || '',
              title: 'Пошук Lampa UA',
              free: true,
              nosave: true
            },
            function (value) {
              input.val(value || '');
              debouncedSearch.cancel();
              runSearch.call(this, value || '');
            }.bind(this)
          );
        } else {
          input.focus();
        }
      }.bind(this));

      input.on('input', function () {
        debouncedSearch(input.val());
      });

      input.on('keydown', function (e) {
        if (e.keyCode === 13) {
          debouncedSearch.cancel();
          runSearch.call(this, input.val());
        }
      }.bind(this));

      return this.render();
    };

    this.start = function () {
      ns.controllerHelper.bindContentController(scroll, lastRef);
    };

    this.pause = function () {};
    this.stop = function () {};

    this.destroy = function () {
      alive = false;
      debouncedSearch.cancel();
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
  ns.components.SearchComponent = SearchComponent;
})(window.LampaUA = window.LampaUA || {});
