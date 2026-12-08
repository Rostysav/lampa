'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..', '..');

var FILES = [
  'src/config.js',
  'src/utils/escaping.js',
  'src/utils/compatibility.js',
  'src/utils/dom.js',
  'src/core/storage.js',
  'src/core/api.js',
  'src/core/router.js',
  'src/services/curated-catalog.js',
  'src/services/language-verification.js',
  'src/services/providers.js',
  'src/services/tmdb.js',
  'src/components/controller-helper.js',
  'src/components/movie-card.js',
  'src/components/settings.js',
  'src/components/home.js',
  'src/components/catalog.js',
  'src/components/search.js',
  'src/components/details.js',
  'src/core/plugin.js'
];

function loadPlugin(mocks) {
  mocks = mocks || {};

  var sandbox = {
    console: console,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    Date: Date,
    JSON: JSON,
    encodeURIComponent: encodeURIComponent,
    Array: Array,
    Object: Object,
    String: String,
    Number: Number,
    Boolean: Boolean,
    Error: Error,
    Math: Math,
    parseInt: parseInt,
    isNaN: isNaN,
    URL: typeof URL !== 'undefined' ? URL : undefined,
    document: mocks.document || {
      createElement: function () {
        return {
          className: '',
          innerHTML: '',
          style: {},
          appendChild: function () {},
          removeChild: function () {},
          classList: { add: function () {}, remove: function () {} }
        };
      },
      getElementById: function () {
        return null;
      },
      querySelector: function () {
        return null;
      },
      body: { appendChild: function () {} }
    },
    $: mocks.$ || function () {
      return {
        on: function () { return this; },
        find: function () { return this; },
        append: function () { return this; },
        empty: function () { return this; },
        html: function () { return this; },
        text: function () { return this; },
        hide: function () { return this; },
        show: function () { return this; },
        addClass: function () { return this; },
        toggleClass: function () { return this; },
        attr: function () { return this; },
        val: function () { return ''; },
        focus: function () { return this; },
        remove: function () { return this; },
        eq: function () { return this; }
      };
    },
    Lampa: mocks.Lampa || undefined,
    Navigator: mocks.Navigator || undefined
  };

  sandbox.window = sandbox;
  sandbox.global = sandbox;

  var context = vm.createContext(sandbox);

  FILES.forEach(function (rel) {
    var code = fs.readFileSync(path.join(root, rel), 'utf8');
    vm.runInContext(code, context, { filename: rel });
  });

  return context.LampaUA;
}

module.exports = {
  loadPlugin: loadPlugin
};
