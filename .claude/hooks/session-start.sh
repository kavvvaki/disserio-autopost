#!/bin/sh
# Короткая сводка при старте сессии. Без вызовов ИИ.
echo "DISSERIO: ветка $(git rev-parse --abbrev-ref HEAD 2>/dev/null), изменённых файлов: $(git status --short 2>/dev/null | wc -l)"
echo "Правила: CLAUDE.md. План: DISSERIO/DEVELOPMENT/ACTION_PLAN.md. Матрица проверок: TOOL_SELECTION_MATRIX.md"
n=$(find services-site/site -type f 2>/dev/null | wc -l)
[ "$n" -gt 0 ] && echo "Файлов в собранном сайте: $n из 20000"
exit 0
