'use strict';

var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');
var distDir = path.join(root, 'dist');
var outFile = path.join(distDir, 'lampa-ua.js');

var files = [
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
  'src/core/plugin.js',
  'src/index.js'
];

function escapeForJsString(css) {
  return css
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, '\\n');
}

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), 'utf8');
}

function stripModuleWrappers(code) {
  // Keep as-is; modules already use IIFE namespaces.
  return code.trim() + '\n';
}

function build() {
  var css = read('src/styles/main.css');
  var cssLiteral = escapeForJsString(css);
  var banner =
    '/**\n' +
    ' * Lampa UA — client-side Lampa plugin\n' +
    ' * Build generated: ' +
    new Date().toISOString() +
    '\n' +
    ' * Do not edit dist/lampa-ua.js directly; edit src/ and run npm run build.\n' +
    ' */\n' +
    '(function(){\n' +
    "'use strict';\n";

  var parts = [banner];

  files.forEach(function (rel) {
    var code = stripModuleWrappers(read(rel));
    if (rel === 'src/index.js') {
      code = code.replace("'__LAMPA_UA_CSS__'", "'" + cssLiteral + "'");
      code = code.replace('"__LAMPA_UA_CSS__"', '"' + cssLiteral + '"');
    }
    parts.push('\n/* ===== ' + rel + ' ===== */\n');
    parts.push(code);
  });

  parts.push('\n})();\n');

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  var output = parts.join('');
  fs.writeFileSync(outFile, output, 'utf8');
  console.log('Built ' + path.relative(root, outFile) + ' (' + output.length + ' bytes)');
}

build();
