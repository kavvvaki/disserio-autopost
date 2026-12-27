# disserio-autopost + disserio.com

Правила для Claude (коротко, не раздувать контекст):
- Отвечать по-русски, просто и коротко.
- Секреты (токены, ключи) никогда не писать в код, чат и файлы. Только GitHub Secrets.
- Сайт: `cd services-site && python3 gen.py && python3 check.py`. Деплой только `deploy-site-r2.yml` (обычные файлы Worker, не больше 20 000; R2 с 27.12.2026 не используется).
- Экосистема: `python3 ecosystem/build_units.py && python3 ecosystem/check_units.py`. Индексация только через `index_status` в `ecosystem/units.json`, глобального LAUNCH нет.
- Тесты: `python3 -m unittest discover -s tests && node --test "tests/*.test.mjs"`.
- В начале сессии читать только `DISSERIO/DEVELOPMENT/SESSION_BRIEF.md` и `NEXT_TASK.md`. Паспорт `PROJECT_PASSPORT.md`, `PROGRESS.md`, `MASTER_PLAN.md`, `EXECUTION_BRIEF_v2.1.md` — по нужному разделу через `rg`, не целиком (индекс: `DOCS_INDEX.md`).
- Раннер Actions: `runs-on: ${{ vars.RUNNER || 'ubuntu-latest' }}`; не возвращать жёсткий `ubuntu-latest`.
- Автопосты идут по расписанию в Actions. Публикация в соцсети только по расписанию, одобренному владельцем.
- Платные сервисы и тарифы только с согласия владельца; сначала показать цену и бесплатную альтернативу.
- Не удалять `history.json`. Не менять ID платформ без просьбы.
- Стиль контента: живой, не «ИИ-шный». Подробности в скилле brand-voice.
- Перед «готово» запускать проверки и показывать результат, не обещания.
- Дизайн и новые сайты: только по навыку `design-process` (бриф → 3 арт-дирекции → выбор владельца → макеты → реализация → `tools/visual_qa/prod_check.mjs` на 6 ширинах). Не говорить «использовал навык», если его SKILL.md не прочитан.
- Сайты портфеля: по одному за раз; «готово» только со скриншотами, тестами и проверкой живого сайта. Выдуманные цифры помечать как симуляцию.
- Партнёрки (Amazon, Admitad, Travelpayouts и др.): перед работой над любым сайтом открыть `DISSERIO/DEVELOPMENT/PARTNERS.md`, решить, что подходит этому сайту, и дописать туда.
- Индексация: поисковики и ИИ-ассистенты (Google, Bing, Яндекс, ChatGPT, Claude, Perplexity) разрешены; блокируются только SEO-скрейперы.
