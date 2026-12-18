# AUTOMATION_MAP
- autopost.yml: 5 запусков в день (Telegram, Instagram, Facebook, Threads).
- daily-article.yml: статьи 3 раза в день; translate-blog.yml; seo.yml (IndexNow); deploy-site.yml (Cloudflare Workers); posters, campaign, stats-report, v8-preview.
- Новое в ветке claude/setup-config: security.yml (Gitleaks), site-check.yml (сборка сайта на PR, предупреждение при 18 500 файлах), dependabot.yml.
- Kill switch: отключить workflow в Actions или поставить `AUTOPOST_PAUSED=1` (в код пока не добавлено).
