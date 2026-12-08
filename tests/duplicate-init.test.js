'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var fs = require('fs');
var path = require('path');
var vm = require('vm');

test('duplicate initialization guard prevents second boot side effects', function () {
  var root = path.join(__dirname, '..');
  var initCount = 0;

  var sandbox = {
    console: { log: function () {} },
    document: {
      getElementById: function () { return null; },
      querySelector: function () { return null; },
      createElement: function () { return {}; },
      body: { appendChild: function () {} }
    },
    $: function () {
      return {
        on: function () { return this; },
        append: function () { return this; },
        eq: function () { return this; },
        addClass: function () { return this; }
      };
    },
    Lampa: {
      Listener: { follow: function () {} },
      Template: {
        add: function () {},
        get: function () { return '<style></style>'; }
      },
      Lang: { add: function () {} },
      Component: {
        get: function () { return true; },
        add: function () {}
      },
      SettingsApi: {
        addComponent: function () {},
        addParam: function () {}
      },
      Manifest: {},
      Menu: { addButton: function () { initCount += 1; return { addClass: function () {} }; } }
    },
    appready: true
  };
  sandbox.window = sandbox;

  var context = vm.createContext(sandbox);

  // Minimal namespace bootstrap for plugin.init path via index
  var config = fs.readFileSync(path.join(root, 'src/config.js'), 'utf8');
  var escaping = fs.readFileSync(path.join(root, 'src/utils/escaping.js'), 'utf8');
  var compatibility = fs.readFileSync(path.join(root, 'src/utils/compatibility.js'), 'utf8');
  var plugin = fs.readFileSync(path.join(root, 'src/core/plugin.js'), 'utf8');
  var settings = fs.readFileSync(path.join(root, 'src/components/settings.js'), 'utf8');
  var router = fs.readFileSync(path.join(root, 'src/core/router.js'), 'utf8');

  vm.runInContext(config, context);
  vm.runInContext(escaping, context);
  vm.runInContext(compatibility, context);
  vm.runInContext(router, context);
  vm.runInContext(settings, context);
  context.LampaUA.components = {
    HomeComponent: function () {},
    CatalogComponent: function () {},
    SearchComponent: function () {},
    DetailsComponent: function () {}
  };
  vm.runInContext(plugin, context);

  var index = fs.readFileSync(path.join(root, 'src/index.js'), 'utf8')
    .replace("'__LAMPA_UA_CSS__'", "''");

  vm.runInContext(index, context);
  vm.runInContext(index, context);

  assert.equal(sandbox.window.lampa_ua_plugin_ready, true);
  assert.equal(initCount, 1);
});
