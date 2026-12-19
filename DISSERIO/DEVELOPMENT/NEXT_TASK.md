# NEXT TASK

**Задача:** шаг 1–2 из `HANDOFF_v4.0.md` — read-only аудит: таблица расхождений паспорт v4 ↔ код ↔ TRACEABILITY ↔ PROGRESS.

**Область:** только чтение и отчёт `DISSERIO/DEVELOPMENT/AUDIT_v4_GAPS.md`. Без деплоя, без правок production.

**Как:**
1. Скриптом собрать по `ecosystem/units.json`, `TRACEABILITY.csv`, `TOOLS_REGISTRY.csv`, `SERVICES_REGISTRY.csv` список единиц/инструментов/услуг и их статусы.
2. Для каждого инструмента найти код (`rg` по адресу/ID), e2e-тест и живой URL (HTTP 200 + noindex).
3. Пометить `working / partial / stub / not started / blocked`. Без доказательства — не `working`.
4. Отдельно: верхнее меню disserio.com — есть ли «Все продукты».

**Готово, когда:** есть AUDIT_v4_GAPS.md с таблицей и списком провалов; SESSION_BRIEF.md и этот файл обновлены.

**Блокер, не мешающий задаче:** GitHub Actions (OWNER_ACTIONS 33) — проверки запускать локально.
