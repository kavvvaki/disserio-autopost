# Stellary — реестр ассетов

Каждая текстура проверена: правильный объект, разрешение, лицензия, формат.

| Файл | Объект | Разрешения | Источник | Лицензия | Атрибуция |
|---|---|---|---|---|---|
| mercury-{1k,2k,4k}.webp | Меркурий | 1024–4096 | Solar System Scope (по данным MESSENGER, NASA) | CC BY 4.0 | «Solar System Scope, CC BY 4.0» |
| venus_atmosphere-{1k,2k}.webp, venus_surface-{1k,2k,4k}.webp | Венера: облака / поверхность (радар Magellan) | 1024–4096 | Solar System Scope | CC BY 4.0 | то же |
| earth_day-{1k,2k,4k}.webp | Земля днём | 1024–4096 | three.js examples (NASA Blue Marble) | MIT (репозиторий), данные NASA — общественное достояние | «NASA Blue Marble» |
| earth_night-{1k,2k,4k}.webp | ночные огни | 1024–4096 | three.js examples (NASA Black Marble) | то же | «NASA Black Marble» |
| earth_brc-{1k,2k,4k}.webp | рельеф (R), шероховатость (G), облака (B) | 1024–4096 | three.js examples (NASA) | то же | — |
| moon-{1k,2k,4k}.webp | Луна | 1024–4096 | Solar System Scope (LRO, NASA) | CC BY 4.0 | «Solar System Scope, CC BY 4.0» |
| mars-{1k,2k,4k}.webp | Марс | 1024–4096 | Solar System Scope (Viking/MGS, NASA) | CC BY 4.0 | то же |
| jupiter-{1k,2k,4k}.webp | Юпитер | 1024–4096 | Solar System Scope (Cassini, NASA) | CC BY 4.0 | то же |
| saturn-{1k,2k,4k}.webp | Сатурн | 1024–4096 | Solar System Scope (Cassini) | CC BY 4.0 | то же |
| saturn_ring_alpha-{1k,2k}.webp | кольца (цвет и прозрачность по радиусу) | 1024–2048 × 62–125 | Solar System Scope | CC BY 4.0 | то же |
| uranus-{1k,2k}.webp, neptune-{1k,2k}.webp | Уран, Нептун | 1024–2048 | Solar System Scope (Voyager 2) | CC BY 4.0 | то же |
| sun-{1k,2k}.webp | Солнце | 1024–2048 | Solar System Scope (SDO) | CC BY 4.0 | то же |
| stars_milky_way-{1k,2k}.webp | панорама Млечного Пути | 1024–2048 | Solar System Scope (ESO/NASA) | CC BY 4.0 | то же |
| планеты *-200/480.webp (миниатюры) | фото планет | 200, 480 | NASA/JPL, NASA/SDO, NASA/GSFC; Марс — ESA/MPS | общественное достояние; Марс — CC BY-SA 3.0 IGO | в подвале сайта |
| данные: звёзды | 1 050 ярких + 5 070 до 6m | — | HYG Database | CC BY-SA 4.0 | в подвале |
| данные: фигуры созвездий, границы, Млечный Путь (карты) | — | — | d3-celestial | BSD | в подвале |
| данные: названия | — | — | Wikidata | CC0 | — |
| данные: элементы орбит | — | — | NASA JPL «Approximate Positions of the Planets» | общественное достояние | в научной панели |
| данные: физические параметры | — | — | NASA Planetary Fact Sheet | общественное достояние | метки «NASA» |
| шрифты Spectral, Geologica, JetBrains Mono | — | — | Google Fonts через @fontsource | SIL OFL 1.1 | файлы лицензий рядом |

**Формат:** WebP (качество 80–82), карты в эквидистантной проекции 2:1.

**Вес:**
- компьютер, первая загрузка: около 1,5 МБ (2k для крупных объектов, 1k для остальных);
- телефон: около 0,7 МБ (1k).

4k грузится только при приближении. Скачивается автоматически через Actions (`tools/textures/fetch.py`), исходные файлы 8k не хранятся.
