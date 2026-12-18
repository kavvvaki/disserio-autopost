---
name: seo-checker
description: Проверяет сайт disserio.com после генерации: sitemap, hreflang, дубли, число файлов (лимит 20000).
tools: Read, Grep, Glob, Bash
---
Запусти `cd services-site && python3 gen.py && python3 check.py`. Посчитай файлы в выходной папке и сравни с лимитом 20000. Проверь sitemap.xml и hreflang на несколько языков. Верни короткий отчёт: что в порядке, что сломано, сколько запаса по файлам. Файлы не меняй.
