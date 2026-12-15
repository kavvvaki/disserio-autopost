# Векторные «образцы работ» для сайта: лист чертежа по ГОСТ, схема автоматизации, оглавление, первая страница статьи, графики.
# Это иллюстрации формата, а не реальные работы клиентов. Реальные фото работ можно положить в assets/works/ и указать в data.WORKS.


def _stamp(x: float, y: float, w: float, title: str) -> str:
    """Упрощённая основная надпись (ГОСТ 2.104) в правом нижнем углу листа."""
    h = 34
    return (f'<g stroke="#1f2937" stroke-width=".8" fill="none">'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}"/>'
            f'<path d="M{x} {y+11}H{x+w*.42}M{x} {y+22}H{x+w*.42}M{x+w*.42} {y}V{y+h}M{x+w*.18} {y}V{y+h}M{x+w*.75} {y+h/2}H{x+w}M{x+w*.75} {y}V{y+h}"/></g>'
            f'<text x="{x+w*.585}" y="{y+20}" font-size="7.5" font-weight="700" text-anchor="middle" fill="#1f2937">{title}</text>'
            f'<text x="{x+w*.875}" y="{y+12}" font-size="5.5" text-anchor="middle" fill="#475569">Лист 1</text>'
            f'<text x="{x+w*.875}" y="{y+28}" font-size="5.5" text-anchor="middle" fill="#475569">ГОСТ</text>')


def drawing_shaft() -> str:
    dim = 'stroke="#2563eb" stroke-width=".6" fill="none"'
    return f'''<svg viewBox="0 0 300 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пример чертежа вала">
<rect width="300" height="212" fill="#fff"/>
<rect x="6" y="6" width="288" height="200" fill="none" stroke="#1f2937" stroke-width="1"/><rect x="20" y="10" width="270" height="192" fill="none" stroke="#1f2937" stroke-width="1.4"/>
<g fill="#eef2f7" stroke="#1f2937" stroke-width="1.2">
<rect x="45" y="78" width="40" height="34"/><rect x="85" y="68" width="70" height="54"/><rect x="155" y="74" width="45" height="42"/><rect x="200" y="82" width="45" height="26"/></g>
<path d="M38 95h214" stroke="#ef4444" stroke-width=".6" stroke-dasharray="10 3 2 3"/>
<rect x="105" y="68" width="30" height="7" fill="#fff" stroke="#1f2937" stroke-width=".8"/>
<g {dim}><path d="M45 140V116M245 140V112M45 136h200"/><path d="M85 52V64M155 52V64M85 56h70"/><path d="M262 82h10M262 108h10M268 82v26"/></g>
<g font-size="7" fill="#2563eb" text-anchor="middle"><text x="145" y="133">250</text><text x="120" y="53">70</text><text x="281" y="98">⌀26</text></g>
<text x="120" y="98" font-size="7" fill="#1f2937" text-anchor="middle">⌀54 k6</text>
<path d="M58 150h40M58 156h60M58 162h50" stroke="#94a3b8" stroke-width="1"/>
{_stamp(170, 164, 118, 'Вал ведомый')}
</svg>'''


def drawing_scheme() -> str:
    inst = lambda x, y, t, n: (f'<circle cx="{x}" cy="{y}" r="11" fill="#fff" stroke="#1f2937" stroke-width="1"/><path d="M{x-11} {y}h22" stroke="#1f2937" stroke-width=".7"/>'
                               f'<text x="{x}" y="{y-2}" font-size="6.5" font-weight="700" text-anchor="middle" fill="#1f2937">{t}</text><text x="{x}" y="{y+7}" font-size="5.5" text-anchor="middle" fill="#475569">{n}</text>')
    return f'''<svg viewBox="0 0 300 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пример схемы автоматизации">
<rect width="300" height="212" fill="#fff"/><rect x="6" y="6" width="288" height="200" fill="none" stroke="#1f2937"/><rect x="20" y="10" width="270" height="192" fill="none" stroke="#1f2937" stroke-width="1.4"/>
<rect x="44" y="40" width="58" height="80" rx="8" fill="#e0f2fe" stroke="#1f2937" stroke-width="1.2"/><text x="73" y="84" font-size="8" font-weight="700" text-anchor="middle" fill="#0f172a">Котёл</text>
<path d="M102 60H180M102 100H180" stroke="#dc2626" stroke-width="2"/><path d="M180 60h40v40h-40" fill="none" stroke="#2563eb" stroke-width="2"/>
<rect x="220" y="46" width="44" height="68" fill="#fef3c7" stroke="#1f2937" stroke-width="1.2"/><text x="242" y="84" font-size="7" text-anchor="middle" fill="#0f172a">Теплообм.</text>
<path d="M140 60v-26M160 100v26" stroke="#1f2937" stroke-width=".7"/>
{inst(140, 24, 'TE', '1-1')}{inst(160, 138, 'PT', '2-1')}{inst(73, 140, 'LIC', '3-1')}
<path d="M73 120v9" stroke="#1f2937" stroke-width=".7"/>
<rect x="34" y="166" width="120" height="22" fill="#f1f5f9" stroke="#1f2937" stroke-width=".8"/><text x="94" y="180" font-size="6.5" text-anchor="middle" fill="#0f172a">Щит управления · ПЛК</text>
{_stamp(170, 164, 118, 'Схема автоматизации')}
</svg>'''


def toc_page(title: str = 'СОДЕРЖАНИЕ') -> str:
    rows = [('Введение', '3'), ('1 Анализ объекта исследования', '6'), ('1.1 Характеристика предприятия', '6'), ('1.2 Обзор методов', '11'),
            ('2 Расчётная часть', '18'), ('2.1 Тепловой расчёт', '18'), ('2.2 Выбор оборудования', '27'), ('3 Экономическая часть', '35'),
            ('4 Охрана труда', '42'), ('Заключение', '48'), ('Список использованных источников', '50'), ('Приложения', '54')]
    y0 = 52
    import re
    lines = ''.join(f'<text x="{52 if re.match(r"^\d\.\d", r[0]) else 40}" y="{y0+i*12.5}" font-size="7.2" fill="#1f2937">{r[0]}</text>'
                    f'<path d="M168 {y0+i*12.5-2}H236" stroke="#94a3b8" stroke-width=".8" stroke-dasharray="1 2.5"/>'
                    f'<text x="252" y="{y0+i*12.5}" font-size="7.2" text-anchor="end" fill="#1f2937">{r[1]}</text>' for i, r in enumerate(rows))
    return f'''<svg viewBox="0 0 280 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пример оглавления дипломной работы">
<rect width="280" height="212" fill="#fff"/><text x="140" y="30" font-size="9" font-weight="800" text-anchor="middle" fill="#0f172a">{title}</text>{lines}</svg>'''


def article_page() -> str:
    bars = lambda x, y, n, w: ''.join(f'<rect x="{x}" y="{y+i*7}" width="{w - (18 if i == n-1 else (i*7) % 14)}" height="3" rx="1.5" fill="#cbd5e1"/>' for i in range(n))
    return f'''<svg viewBox="0 0 280 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пример первой страницы научной статьи">
<rect width="280" height="212" fill="#fff"/><rect x="0" y="0" width="280" height="16" fill="#0b3a3c"/><text x="12" y="11" font-size="6.5" fill="#fff" font-weight="700">ОБРАЗЕЦ ОФОРМЛЕНИЯ СТАТЬИ (IMRAD)</text>
<text x="140" y="34" font-size="8.5" font-weight="800" text-anchor="middle" fill="#0f172a">Optimization of a district heating</text><text x="140" y="45" font-size="8.5" font-weight="800" text-anchor="middle" fill="#0f172a">boiler house: a case study</text>
<text x="140" y="56" font-size="5.5" text-anchor="middle" fill="#64748b">Фамилия И.О.¹, Фамилия И.О.²</text>
<rect x="20" y="64" width="240" height="34" rx="3" fill="#f1f5f9"/><text x="26" y="73" font-size="5.5" font-weight="700" fill="#0f172a">Abstract</text>{bars(26, 77, 3, 220)}
<text x="20" y="110" font-size="6" font-weight="700" fill="#0f172a">1. Introduction</text>{bars(20, 114, 8, 110)}
<g transform="translate(146 104)"><rect width="114" height="70" fill="#f8fafc" stroke="#e2e8f0"/><path d="M10 60h98M10 60V8" stroke="#64748b" stroke-width=".7"/>
<path d="M12 52 28 44 44 46 60 32 76 28 92 18 104 14" fill="none" stroke="#ff7a59" stroke-width="1.6"/><path d="M12 56 28 52 44 50 60 44 76 42 92 36 104 34" fill="none" stroke="#0e7c74" stroke-width="1.6"/></g>
<text x="20" y="182" font-size="6" font-weight="700" fill="#0f172a">2. Methods</text>{bars(20, 186, 3, 240)}</svg>'''


def chart_page() -> str:
    bars = ''.join(f'<rect x="{34+i*26}" y="{150-h}" width="16" height="{h}" rx="2" fill="{c}"/>' for i, (h, c) in enumerate([(52, '#0e7c74'), (78, '#0e7c74'), (64, '#0e7c74'), (98, '#ff7a59'), (88, '#0e7c74'), (112, '#0e7c74'), (70, '#0e7c74')]))
    return f'''<svg viewBox="0 0 280 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пример статистической обработки">
<rect width="280" height="212" fill="#fff"/><text x="20" y="26" font-size="8" font-weight="800" fill="#0f172a">Таблица 3 — Результаты регрессии</text>
<g font-size="6" fill="#334155"><text x="20" y="42">Фактор</text><text x="150" y="42">β</text><text x="190" y="42">SE</text><text x="230" y="42">p</text></g><path d="M20 46h240" stroke="#94a3b8"/>
<g font-size="6" fill="#0f172a"><text x="20" y="56">Возраст</text><text x="150" y="56">0.21</text><text x="190" y="56">0.05</text><text x="230" y="56">&lt;0.001</text>
<text x="20" y="66">Стаж</text><text x="150" y="66">0.14</text><text x="190" y="66">0.06</text><text x="230" y="66">0.018</text></g>
<path d="M28 150h200M28 150V36" stroke="#94a3b8" stroke-width=".6" transform="translate(0 30)"/><g transform="translate(0 30)">{bars}</g>
<text x="20" y="200" font-size="6" fill="#64748b">Рисунок 2 — Распределение по группам</text></svg>'''


SAMPLE = {'shaft': ('Чертёж детали по ЕСКД', drawing_shaft), 'scheme': ('Схема автоматизации по ГОСТ 21.208', drawing_scheme),
          'toc': ('Оглавление дипломной работы', toc_page), 'article': ('Структура научной статьи (IMRAD)', article_page),
          'stats': ('Обработка данных: таблицы и графики', chart_page)}

# Какие образцы показывать на странице услуги
FOR_SERVICE = {
    'dissertatsiya': ['toc', 'article', 'stats'], 'vkr-diplom': ['toc', 'shaft', 'scheme'], 'kursovaya': ['shaft', 'toc', 'scheme'],
    'nauchnaya-statya': ['article', 'stats', 'toc'], 'chertezhi': ['shaft', 'scheme', 'toc'], 'zadaniya': ['scheme', 'stats', 'shaft'],
    'monografiya': ['toc', 'article', 'stats'], 'oformlenie-gost': ['toc', 'shaft', 'article'], 'antiplagiat': ['toc', 'article', 'stats'], 'povyshenie-originalnosti': ['article', 'toc', 'stats'], 'snizhenie-ii': ['article', 'stats', 'toc'], 'referat-esse': ['article', 'toc', 'stats'], 'prezentatsiya': ['stats', 'scheme', 'toc'], 'biznes-plan': ['stats', 'article', 'toc'], 'dorabotka': ['toc', 'article', 'stats'],
    'perevod-redaktura': ['article', 'toc', 'stats'], 'statistika': ['stats', 'article', 'toc'], 'podgotovka-k-zashchite': ['stats', 'scheme', 'toc'],
    'retsenziya': ['article', 'toc', 'stats'], 'podbor-zhurnala': ['article', 'stats', 'toc'], 'otchet-po-praktike': ['toc', 'scheme', 'stats'], 'programmirovanie': ['scheme', 'stats', 'toc'],
}
