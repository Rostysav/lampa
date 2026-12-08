(function (ns) {
  'use strict';

  function createEl(tag, className, html) {
    var el = document.createElement(tag || 'div');
    if (className) {
      el.className = className;
    }
    if (html !== undefined && html !== null) {
      el.innerHTML = html;
    }
    return el;
  }

  function clear(node) {
    if (!node) {
      return;
    }
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function text(node, value) {
    if (!node) {
      return;
    }
    node.textContent = value === null || value === undefined ? '' : String(value);
  }

  function addClass(node, className) {
    if (!node || !className) {
      return;
    }
    if (node.classList) {
      node.classList.add(className);
    } else if ((' ' + node.className + ' ').indexOf(' ' + className + ' ') === -1) {
      node.className += (node.className ? ' ' : '') + className;
    }
  }

  function removeClass(node, className) {
    if (!node || !className) {
      return;
    }
    if (node.classList) {
      node.classList.remove(className);
    } else {
      node.className = (' ' + node.className + ' ')
        .replace(' ' + className + ' ', ' ')
        .replace(/^\s+|\s+$/g, '');
    }
  }

  function $(html) {
    if (typeof window.$ === 'function') {
      return window.$(html);
    }

    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    return wrap.childNodes.length === 1 ? wrap.firstChild : wrap;
  }

  ns.dom = {
    createEl: createEl,
    clear: clear,
    text: text,
    addClass: addClass,
    removeClass: removeClass,
    $: $
  };
})(window.LampaUA = window.LampaUA || {});
