# TOOL_REGISTRY (проверено 2026-12-18)

| Инструмент | Адрес | Лицензия | Статус | Где работает | Для чего |
|---|---|---|---|---|---|
| Superpowers | github.com/obra/superpowers | MIT | установлен в аккаунт Claude | чат, Claude Code | планирование, TDD, ревью. Много субагентов: тратит лимит, включать на крупных задачах |
| claude-code-setup | anthropics/claude-plugins-official | Anthropic | установлен | чат, Claude Code | read-only рекомендации автоматизаций |
| context7 | github.com/upstash/context7 | MIT | установлен | чат, Claude Code | актуальная документация библиотек |
| Playwright MCP | github.com/microsoft/playwright-mcp | Apache-2.0 | установлен | чат, Claude Code | браузерные проверки. Для кода экономнее playwright-cli |
| frontend-design | anthropics/claude-plugins-official | Anthropic | установлен | чат, Claude Code | не шаблонный UI |
| Ponytail | github.com/DietrichGebert/ponytail | MIT | скилл предложен карточкой | Claude Code | меньше кода; реальная экономия по тесту JetBrains около 10% стоимости |
| Unslop | github.com/heydamir/unslop | CC BY 4.0 | не установлен | Claude Code | аудит «ИИ-интерфейса»; ставить копированием в `.claude/skills/` |
| EGM | github.com/google/elephant-goldfish-model | Apache-2.0 | не установлен | Claude Code | только для крупных спецификаций: каждая сессия платная |
| Agent Reach | github.com/Panniantong/Agent-Reach | MIT | не установлен | Claude Code | чтение соцсетей без API; риск нарушить правила платформ, не использовать для публикации |
| Gitleaks | github.com/gitleaks/gitleaks | MIT | workflow добавлен | GitHub Actions | секреты в git |
| Dependabot | GitHub | бесплатно | конфиг добавлен | GitHub | обновления pip и actions |

Не проверены: LSP, Vitest, Storybook, axe-core, Lighthouse CI, k6, Semgrep, Trivy, OWASP ZAP, PostHog, Sentry, OpenTelemetry. Проверять и ставить по мере появления задачи, которой они нужны (см. матрицу). PostHog и Sentry уже подключены как коннекторы к аккаунту Claude.
