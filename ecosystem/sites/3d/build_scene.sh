#!/bin/sh
# Пересборка assets/scene.js из src/scene.mjs (three.js r187, MIT; лицензия — assets/three.LICENSE.txt).
# Нужен node и пакеты three@0.187.0 + esbuild (npm i three@0.187.0 esbuild в любой временной папке, путь — NODE_DIR).
set -e
NODE_DIR=${NODE_DIR:-/tmp/three}
cd "$(dirname "$0")"
NODE_PATH="$NODE_DIR/node_modules" "$NODE_DIR/node_modules/.bin/esbuild" src/scene.mjs --bundle --minify --format=iife --target=es2020 --legal-comments=none \
  --alias:three="$NODE_DIR/node_modules/three" --outfile=assets/scene.js
