#!/bin/sh
# Быстрая проверка перед публикацией: синтаксис всех .py и грубый поиск секретов.
rc=0
PY=$(command -v python3 || command -v python) || { echo 'Python не найден, проверка не выполнена' >&2; exit 1; }
for f in $(git ls-files '*.py'); do "$PY" -m py_compile "$f" || rc=1; done
if git grep -nIE '(AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9]{32,})' -- . ':!DISSERIO' >/dev/null; then
  echo "Похоже на секрет в коде. Проверьте: git grep -n ..." >&2; rc=1
fi
exit $rc
