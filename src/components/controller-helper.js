(function (ns) {
  'use strict';

  function bindContentController(scrollOrHtml, lastRef) {
    var root =
      scrollOrHtml && typeof scrollOrHtml.render === 'function'
        ? scrollOrHtml.render()
        : scrollOrHtml;

    Lampa.Controller.add('content', {
      toggle: function () {
        Lampa.Controller.collectionSet(root);
        Lampa.Controller.collectionFocus(lastRef.current || false, root);
      },
      left: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('left')) {
          Navigator.move('left');
        } else {
          Lampa.Controller.toggle('menu');
        }
      },
      right: function () {
        if (typeof Navigator !== 'undefined' && Navigator.move) {
          Navigator.move('right');
        }
      },
      up: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('up')) {
          Navigator.move('up');
        } else if (Lampa.Controller.toggle) {
          // stay in content
        }
      },
      down: function () {
        if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('down')) {
          Navigator.move('down');
        }
      },
      back: function () {
        Lampa.Activity.backward();
      }
    });

    Lampa.Controller.toggle('content');
  }

  function rememberFocus($el, lastRef) {
    if (typeof window.$ === 'function') {
      $el.on('hover:focus', function () {
        lastRef.current = $el;
      });
    }
  }

  ns.controllerHelper = {
    bindContentController: bindContentController,
    rememberFocus: rememberFocus
  };
})(window.LampaUA = window.LampaUA || {});
