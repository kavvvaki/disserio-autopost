# Отчёт по выкладке PR #20 (до согласия владельца не сливать)

Контекст: PR #14 (SHA-закрепление actions, lockfile, Semgrep, реестры) уже влит 19.12.2026; он запустил только deploy-units #30 (успешно, содержимое сайтов прежнее) и security #78 (успешно). Основной сайт им не выкладывался. Этот отчёт — для PR #20 (ветка claude/p0-complete).

## Что запускает каждый Worker

| Workflow | Worker | Запуск | Пути, которые его запускают |
|---|---|---|---|
| `deploy-site-r2.yml` | `disserio` (disserio.com, www) | push в main; каждый понедельник 01:00 UTC; вручную; вызов из `daily-article.yml` и `translate-blog.yml` | `services-site/**` (кроме `services-site/r2site/**`) |
| `deploy-units.yml` | `disserio-units` (`*.disserio.com/*`) | push в main; вручную | `ecosystem/**`, `tests/**`, `DISSERIO/BRAND/units/**`, `DISSERIO/DEVELOPMENT/*.csv`, `DISSERIO/DEVELOPMENT/MASTER_PLAN.md` |
| `deploy-units-split.yml` | 26 Worker `du-<id>` | **только вручную**, ввод SPLIT-UNITS | — (слияние его не запускает) |
| `deploy-site.yml` | `disserio` без R2 | только вручную, ввод LEGACY-NO-R2 | — |

## Что сделает слияние PR #20

PR меняет `services-site/**` и `ecosystem/**`, `tests/**`, `DISSERIO/DEVELOPMENT/*.csv` → **запустятся оба деплоя.**

**disserio.com (deploy-site-r2):**
- Содержимое страниц не меняется (заливка только изменённого — ожидаемо 0 объектов после текущей полной заливки).
- Новый код Worker: правила 301/410 из `_routes.json` (правил нет → поведение прежнее), заголовки безопасности и на 404.
- В бакет добавятся служебные `_routes.json` (пустой) и `_stale.json` (отчёт). Ничего не удаляется.
- После выкладки — автоматическая проверка живого сайта `smoke.py` (9 адресов + правила). Сбой = красный workflow.
- Окружение `production`: GitHub создаст его сам; если вы включите в нём обязательное подтверждение, каждая выкладка будет ждать кнопки (включая автостатьи).

**Поддомены (deploy-units):**
- Пересборка тех же 26 сайтов; добавятся `/404.html` и `_headers` в каждый сайт (для будущей миграции), общий Worker перестаёт отдавать адреса, начинающиеся с `/_`.
- После выкладки — `status_check.py` по всем 26 staging + портал + Соавтор (staging обязан быть noindex).

**Остальные workflow (без деплоя сайтов):** автопост, кампании, постеры, превью и автостатьи ставят Python-пакеты из `requirements.lock` с хешами (те же версии, что ставились по `>=`); actions закреплены по SHA; Semgrep и pip-audit — в каждом PR. Риск: если пакет не встанет, очередной автопост не выйдет (не опубликует ошибочное).

## Откат

1. GitHub → PR #20 → Revert → слить revert-PR. Оба деплоя перезапустятся с прежним кодом.
2. R2: удалять ничего не нужно — `_routes.json` с пустыми правилами и `_stale.json` безвредны.
3. Если нужен мгновенный откат Worker без git: Cloudflare → Workers → `disserio` / `disserio-units` → Deployments → Rollback на предыдущую версию.

## Перед слиянием

- Дождаться окончания текущей выкладки `deploy-site-r2 #7` (полная перезаливка 17 293 объектов после правки geo.js; идёт ~1 ч). Новый запуск встанет в очередь, но лучше сливать после.
- Все проверки PR #20 должны быть зелёными: `pr-gate` (tests, site, ecosystem) и `security` (gitleaks, semgrep, pip-audit).
