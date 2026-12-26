#!/bin/sh
# Brings finished translations from the branch claude/translate-3 into the sites: sh portfolio/tools/take-translations.sh   (from the repository root)
git fetch -q origin claude/translate-3 || exit 1
git ls-tree -r --name-only FETCH_HEAD out | grep -E '^out/[^/]+/[a-z]+\.mjs$' | while read -r f; do
  s=${f#out/}; l=${s#*/}; s=${s%%/*}
  case $s in u-*) d=ecosystem/sites/${s#u-}/i18n;; *-goods) d=portfolio/sites/${s%-goods}/goods/i18n;; *-ui) d=portfolio/sites/${s%-ui}/ui/i18n;; *-words) d=portfolio/sites/${s%-words}/words/i18n;; *-extra) d=portfolio/sites/${s%-extra}/extra/i18n;; *-hero) d=portfolio/sites/${s%-hero}/hero/i18n;; *-more) d=portfolio/sites/${s%-more}/more/i18n;; *-v2) d=portfolio/sites/${s%-v2}/v2/i18n;; *) d=portfolio/sites/$s/i18n;; esac
  [ -d "$d" ] && git show "FETCH_HEAD:$f" > "$d/$l"
done
git status --short | grep -c i18n
