# TESTING_STANDARDS
- Сайт: `cd services-site && python3 gen.py && python3 check.py` (ожидаем 0 ошибок). Последний прогон 2026-12-18: 17 562 страницы, 0 ошибок, 0 предупреждений.
- Python-скрипты: `python3 -m py_compile` на изменённых файлах; для новой логики добавлять один тест.
- Автопост: пробный запуск в режиме без публикации.
- Соавтор: `cd apps/mobile && npm run typecheck && npm test`; `cd supabase && bash tests/run.sh`.
- Для каждой страницы: DoD из Master TZ §15.1.
