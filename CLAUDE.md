# disserio-autopost + disserio.com

Правила для Claude (коротко, не раздувать контекст):
- Отвечать по-русски, просто и коротко.
- Секреты (токены, ключи) никогда не писать в код, чат и файлы. Только GitHub Secrets.
- Сайт: `cd services-site && python3 gen.py && python3 check.py`. Большие разделы в R2, деплой только `deploy-site-r2.yml` (старый `deploy-site.yml` заблокирован).
- Экосистема: `python3 ecosystem/build_units.py && python3 ecosystem/check_units.py`. Индексация только через `index_status` в `ecosystem/units.json`, глобального LAUNCH нет.
- Тесты: `python3 -m unittest discover -s tests && node --test "tests/*.test.mjs"`.
- В начале сессии читать `DISSERIO/DEVELOPMENT/PROGRESS.md`, рабочее задание — `EXECUTION_BRIEF_v2.1.md`.
- Автопосты идут по расписанию в Actions. Публикация в соцсети только по расписанию, одобренному владельцем.
- Платные сервисы и тарифы только с согласия владельца; сначала показать цену и бесплатную альтернативу.
- Не удалять `history.json`. Не менять ID платформ без просьбы.
- Стиль контента: живой, не «ИИ-шный». Подробности в скилле brand-voice.
- Перед «готово» запускать проверки и показывать результат, не обещания.
