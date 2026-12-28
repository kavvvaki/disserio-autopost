#!/bin/sh
# Сборка зала (esbuild из portfolio/node_modules) в assets/hall.js. Картинки: рисунки владельца → python3 cut.py ../assets/cast (вырезка кота и пса, студия, портреты).
set -e; cd "$(dirname "$0")"; NODE_PATH="$(cd ../../../../portfolio/node_modules && pwd)"; export NODE_PATH
"$NODE_PATH/.bin/esbuild" hall.js --bundle --minify --format=iife --target=es2021 --outfile=../assets/hall.js --legal-comments=none
