// Names of public holidays in the languages of the site. Nager.Date gives only the local and the English name.
const LOC = ['ru', 'es', 'de', 'fr', 'it', 'pt', 'tr', 'pl', 'uk', 'kk'];
const T = `New Year's Day|Новый год|Año Nuevo|Neujahr|Jour de l’an|Capodanno|Ano-Novo|Yılbaşı|Nowy Rok|Новий рік|Жаңа жыл
New Year holiday|Новогодние каникулы|Vacaciones de Año Nuevo|Neujahrsferien|Vacances du Nouvel An|Vacanze di Capodanno|Recesso de Ano-Novo|Yılbaşı tatili|Ferie noworoczne|Новорічні канікули|Жаңа жылдық демалыс
Day after New Year's Day|Второй день Нового года|Segundo día de Año Nuevo|Tag nach Neujahr|Lendemain du jour de l’an|Secondo giorno dell’anno|Dia seguinte ao Ano-Novo|Yılbaşının ertesi günü|Drugi dzień Nowego Roku|Другий день Нового року|Жаңа жылдың екінші күні
New Year's Eve|Канун Нового года|Nochevieja|Silvester|Saint-Sylvestre|San Silvestro|Véspera de Ano-Novo|Yılbaşı gecesi|Sylwester|Переддень Нового року|Жаңа жыл қарсаңы
Epiphany|Богоявление|Epifanía|Heilige Drei Könige|Épiphanie|Epifania|Epifania|Epifani|Trzech Króli|Богоявлення|Богоявление мейрамы
Christmas Day (Orthodox)|Православное Рождество|Navidad ortodoxa|Orthodoxes Weihnachtsfest|Noël orthodoxe|Natale ortodosso|Natal ortodoxo|Ortodoks Noeli|Prawosławne Boże Narodzenie|Православне Різдво|Православиелік Рождество
Epiphany (Orthodox)|Крещение|Epifanía ortodoxa|Orthodoxe Epiphanie|Épiphanie orthodoxe|Epifania ortodossa|Epifania ortodoxa|Ortodoks Epifani|Prawosławne Trzech Króli|Водохреще|Православиелік Шоқыну
Christmas Eve|Сочельник|Nochebuena|Heiligabend|Réveillon de Noël|Vigilia di Natale|Véspera de Natal|Noel arifesi|Wigilia|Святвечір|Рождество қарсаңы
Christmas Day|Рождество|Navidad|Weihnachten|Noël|Natale|Natal|Noel|Boże Narodzenie|Різдво|Рождество
St. Stephen's Day|Второй день Рождества|San Esteban|Zweiter Weihnachtstag|Lendemain de Noël|Santo Stefano|Segundo dia de Natal|Noel’in ikinci günü|Drugi dzień Bożego Narodzenia|Другий день Різдва|Рождествоның екінші күні
Good Friday|Страстная пятница|Viernes Santo|Karfreitag|Vendredi saint|Venerdì Santo|Sexta-feira Santa|Kutsal Cuma|Wielki Piątek|Страсна п’ятниця|Қасіретті жұма
Maundy Thursday|Великий четверг|Jueves Santo|Gründonnerstag|Jeudi saint|Giovedì Santo|Quinta-feira Santa|Kutsal Perşembe|Wielki Czwartek|Великий четвер|Ұлы бейсенбі
Holy Saturday|Великая суббота|Sábado Santo|Karsamstag|Samedi saint|Sabato Santo|Sábado Santo|Kutsal Cumartesi|Wielka Sobota|Велика субота|Ұлы сенбі
Easter Sunday|Пасха|Domingo de Pascua|Ostersonntag|Dimanche de Pâques|Pasqua|Páscoa|Paskalya|Wielkanoc|Великдень|Пасха
Easter Monday|Пасхальный понедельник|Lunes de Pascua|Ostermontag|Lundi de Pâques|Lunedì dell’Angelo|Segunda-feira de Páscoa|Paskalya Pazartesisi|Poniedziałek Wielkanocny|Великодній понеділок|Пасха дүйсенбісі
Ascension Day|Вознесение|Ascensión|Christi Himmelfahrt|Ascension|Ascensione|Ascensão|Göğe Yükseliş Günü|Wniebowstąpienie|Вознесіння|Вознесение мейрамы
Pentecost|Троица|Pentecostés|Pfingstsonntag|Pentecôte|Pentecoste|Pentecostes|Pentikost|Zielone Świątki|Трійця|Троица мейрамы
Whit Monday|Духов день|Lunes de Pentecostés|Pfingstmontag|Lundi de Pentecôte|Lunedì di Pentecoste|Segunda-feira de Pentecostes|Pentikost Pazartesisi|Drugi dzień Zielonych Świątek|День Святого Духа|Троица дүйсенбісі
Corpus Christi|Праздник Тела и Крови Христовых|Corpus Christi|Fronleichnam|Fête-Dieu|Corpus Domini|Corpus Christi|Corpus Christi|Boże Ciało|Свято Тіла і Крові Христових|Христос тәні мейрамы
Assumption Day|Успение Богородицы|Asunción|Mariä Himmelfahrt|Assomption|Ferragosto|Assunção de Nossa Senhora|Meryem Ana’nın Göğe Kabulü|Wniebowzięcie NMP|Успіння Богородиці|Успение мейрамы
All Saints' Day|День всех святых|Todos los Santos|Allerheiligen|Toussaint|Ognissanti|Todos os Santos|Azizler Günü|Wszystkich Świętych|День усіх святих|Барлық әулиелер күні
All Souls' Day|День поминовения усопших|Día de los Difuntos|Allerseelen|Jour des défunts|Commemorazione dei defunti|Finados|Ölüleri Anma Günü|Zaduszki|День пам’яті померлих|Марқұмдарды еске алу күні
Immaculate Conception|Непорочное зачатие|Inmaculada Concepción|Mariä Empfängnis|Immaculée Conception|Immacolata Concezione|Imaculada Conceição|Lekesiz Gebelik|Niepokalane Poczęcie NMP|Непорочне зачаття|Мінсіз жаратылу мейрамы
Saint Peter and Saint Paul|День святых Петра и Павла|San Pedro y San Pablo|Peter und Paul|Saints Pierre et Paul|Santi Pietro e Paolo|São Pedro e São Paulo|Aziz Petrus ve Pavlus Günü|Świętych Piotra i Pawła|День святих Петра і Павла|Әулие Петр мен Павел күні
Saints Cyril and Methodius Day|День Кирилла и Мефодия|San Cirilo y San Metodio|Kyrill und Method|Saints Cyrille et Méthode|Santi Cirillo e Metodio|São Cirilo e São Metódio|Aziz Kiril ve Metodiy Günü|Świętych Cyryla i Metodego|День Кирила і Мефодія|Кирилл мен Мефодий күні
Saint George's Day|День святого Георгия|San Jorge|Georgstag|Saint-Georges|San Giorgio|São Jorge|Aziz Yorgi Günü|Świętego Jerzego|День святого Георгія|Әулие Георгий күні
Reformation Day|День Реформации|Día de la Reforma|Reformationstag|Fête de la Réformation|Festa della Riforma|Dia da Reforma|Reform Günü|Święto Reformacji|День Реформації|Реформация күні
Carnival|Карнавал|Carnaval|Karneval|Carnaval|Carnevale|Carnaval|Karnaval|Karnawał|Карнавал|Карнавал
Labour Day|День труда|Día del Trabajo|Tag der Arbeit|Fête du Travail|Festa del lavoro|Dia do Trabalho|İşçi Bayramı|Święto Pracy|День праці|Еңбек күні
International Women's Day|Международный женский день|Día Internacional de la Mujer|Internationaler Frauentag|Journée des femmes|Festa della donna|Dia da Mulher|Dünya Kadınlar Günü|Dzień Kobiet|Міжнародний жіночий день|Халықаралық әйелдер күні
Mother's Day|День матери|Día de la Madre|Muttertag|Fête des Mères|Festa della mamma|Dia das Mães|Anneler Günü|Dzień Matki|День матері|Аналар күні
Children's Day|День детей|Día del Niño|Kindertag|Fête des enfants|Giornata dei bambini|Dia das Crianças|Çocuk Bayramı|Dzień Dziecka|День дітей|Балалар күні
Youth Day|День молодёжи|Día de la Juventud|Tag der Jugend|Fête de la jeunesse|Festa della gioventù|Dia da Juventude|Gençlik Günü|Dzień Młodzieży|День молоді|Жастар күні
Independence Day|День независимости|Día de la Independencia|Unabhängigkeitstag|Fête de l’Indépendance|Festa dell’Indipendenza|Dia da Independência|Bağımsızlık Günü|Dzień Niepodległości|День Незалежності|Тәуелсіздік күні
Constitution Day|День Конституции|Día de la Constitución|Verfassungstag|Fête de la Constitution|Festa della Costituzione|Dia da Constituição|Anayasa Günü|Święto Konstytucji|День Конституції|Конституция күні
Republic Day|День Республики|Día de la República|Tag der Republik|Fête de la République|Festa della Repubblica|Dia da República|Cumhuriyet Bayramı|Święto Republiki|День Республіки|Республика күні
National Day|Национальный праздник|Fiesta Nacional|Nationalfeiertag|Fête nationale|Festa nazionale|Dia Nacional|Ulusal Bayram|Święto Narodowe|Національне свято|Ұлттық мереке
Statehood Day|День государственности|Día del Estado|Tag der Staatlichkeit|Fête de l’État|Giorno dello Stato|Dia do Estado|Devlet Günü|Dzień Państwowości|День Державності|Мемлекеттілік күні
Unity Day|День единства|Día de la Unidad|Tag der Einheit|Fête de l’Unité|Festa dell’Unità|Dia da Unidade|Birlik Günü|Dzień Jedności|День єдності|Бірлік күні
Freedom Day|День свободы|Día de la Libertad|Tag der Freiheit|Fête de la Liberté|Festa della Libertà|Dia da Liberdade|Özgürlük Günü|Dzień Wolności|День свободи|Бостандық күні
Liberation Day|День освобождения|Día de la Liberación|Tag der Befreiung|Fête de la Libération|Festa della Liberazione|Dia da Libertação|Kurtuluş Günü|Dzień Wyzwolenia|День визволення|Азаттық күні
Revolution Day|День революции|Día de la Revolución|Tag der Revolution|Fête de la Révolution|Giorno della Rivoluzione|Dia da Revolução|Devrim Günü|Dzień Rewolucji|День революції|Революция күні
Victory Day|День Победы|Día de la Victoria|Tag des Sieges|Jour de la Victoire|Giorno della Vittoria|Dia da Vitória|Zafer Günü|Dzień Zwycięstwa|День перемоги|Жеңіс күні
Armistice Day|День перемирия|Día del Armisticio|Tag des Waffenstillstands|Armistice|Giorno dell’Armistizio|Dia do Armistício|Ateşkes Günü|Dzień Zawieszenia Broni|День перемир’я|Бітім күні
Memorial Day|День памяти|Día de los Caídos|Gedenktag|Jour du Souvenir|Giorno della memoria|Dia da Memória|Anma Günü|Dzień Pamięci|День пам’яті|Еске алу күні
Martyrs' Day|День мучеников|Día de los Mártires|Tag der Märtyrer|Jour des Martyrs|Giorno dei Martiri|Dia dos Mártires|Şehitler Günü|Dzień Męczenników|День мучеників|Шейіттер күні
Defender of the Fatherland Day|День защитника Отечества|Día del Defensor de la Patria|Tag des Verteidigers des Vaterlandes|Jour du défenseur de la Patrie|Giorno del difensore della Patria|Dia do Defensor da Pátria|Vatan Savunucuları Günü|Dzień Obrońcy Ojczyzny|День захисника Вітчизни|Отан қорғаушылар күні
Army Day|День армии|Día del Ejército|Tag der Armee|Fête de l’Armée|Festa dell’Esercito|Dia do Exército|Ordu Günü|Święto Armii|День армії|Армия күні
King's Day|День короля|Día del Rey|Königstag|Fête du Roi|Festa del Re|Dia do Rei|Kral Günü|Dzień Króla|День короля|Король күні
Midsummer Day|Праздник середины лета|Solsticio de verano|Mittsommer|Fête de la Saint-Jean|Festa di mezza estate|Festa do solstício de verão|Yaz Ortası Bayramı|Święto przesilenia letniego|Свято середини літа|Жаз ортасы мерекесі
Midsummer Eve|Канун середины лета|Víspera del solsticio|Mittsommerabend|Veille de la Saint-Jean|Vigilia di mezza estate|Véspera do solstício de verão|Yaz Ortası Arifesi|Wigilia przesilenia letniego|Переддень середини літа|Жаз ортасы қарсаңы
Lunar New Year|Лунный Новый год|Año Nuevo Lunar|Mondneujahr|Nouvel An lunaire|Capodanno lunare|Ano-Novo Lunar|Ay Yeni Yılı|Księżycowy Nowy Rok|Місячний Новий рік|Ай күнтізбесіндегі Жаңа жыл
Chinese New Year|Китайский Новый год|Año Nuevo Chino|Chinesisches Neujahr|Nouvel An chinois|Capodanno cinese|Ano-Novo Chinês|Çin Yeni Yılı|Chiński Nowy Rok|Китайський Новий рік|Қытай Жаңа жылы
Khmer New Year|Кхмерский Новый год|Año Nuevo Jemer|Khmer-Neujahr|Nouvel An khmer|Capodanno khmer|Ano-Novo Khmer|Kmer Yeni Yılı|Khmerski Nowy Rok|Кхмерський Новий рік|Кхмер Жаңа жылы
Water Festival|Праздник воды|Festival del Agua|Wasserfest|Fête des Eaux|Festa dell’acqua|Festival da Água|Su Festivali|Święto Wody|Свято води|Су мерекесі
Mid-Autumn Festival|Праздник середины осени|Fiesta del Medio Otoño|Mondfest|Fête de la mi-automne|Festa di metà autunno|Festival do Meio do Outono|Sonbahar Ortası Bayramı|Święto Środka Jesieni|Свято середини осені|Күз ортасы мерекесі
Dragon Boat Festival|Праздник драконьих лодок|Festival del Bote del Dragón|Drachenbootfest|Fête des bateaux-dragons|Festa delle barche drago|Festival do Barco-Dragão|Ejderha Teknesi Festivali|Święto Smoczych Łodzi|Свято драконячих човнів|Айдаһар қайығы мерекесі
Buddha's Birthday|День рождения Будды|Nacimiento de Buda|Buddhas Geburtstag|Anniversaire de Bouddha|Nascita del Buddha|Aniversário de Buda|Buda’nın Doğum Günü|Urodziny Buddy|День народження Будди|Будданың туған күні
Nauryz Meyramy|Наурыз|Nauryz|Nauryz|Naouryz|Nauryz|Nauryz|Nevruz|Nauryz|Наурыз|Наурыз мейрамы
Nowruz|Навруз|Novruz|Nouruz|Norouz|Nowruz|Noruz|Nevruz|Nouruz|Навруз|Наурыз
Naadam Holiday|Надом|Naadam|Naadam|Naadam|Naadam|Naadam|Naadam|Naadam|Надом|Наадам
Islamic New Year|Исламский Новый год|Año Nuevo Islámico|Islamisches Neujahr|Nouvel An islamique|Capodanno islamico|Ano-Novo Islâmico|Hicri Yılbaşı|Islamski Nowy Rok|Ісламський Новий рік|Хижра Жаңа жылы
Thanksgiving Day|День благодарения|Día de Acción de Gracias|Erntedankfest|Action de grâce|Giorno del Ringraziamento|Dia de Ação de Graças|Şükran Günü|Święto Dziękczynienia|День подяки|Алғыс айту күні
Columbus Day|День Колумба|Día de Colón|Kolumbustag|Jour de Christophe Colomb|Giorno di Colombo|Dia de Colombo|Kolomb Günü|Dzień Kolumba|День Колумба|Колумб күні`;
const SAME = { 'All Saints Day': "All Saints' Day", 'All Saints’ Day': "All Saints' Day", 'International Workers\' Day': 'Labour Day', 'May Day': 'Labour Day', "May Day / International Workers' Day": 'Labour Day', "Workers' Day": 'Labour Day', "Worker's Day": 'Labour Day', 'Boxing Day': "St. Stephen's Day", 'Second day of Christmas': "St. Stephen's Day", 'Assumption of Mary': 'Assumption Day', Assumption: 'Assumption Day', 'Assumption of the Virgin Mary': 'Assumption Day', 'Immaculate Conception Day': 'Immaculate Conception', 'National Holiday': 'National Day', "Women's Day": "International Women's Day", 'International Women’s Day': "International Women's Day", 'Carnival Monday': 'Carnival', 'Carnival Tuesday': 'Carnival', Thanksgiving: 'Thanksgiving Day', 'Chinese New Year (Spring Festival)': 'Chinese New Year', 'Lunar New Year (Tsagaan Sar)': 'Lunar New Year', 'Orthodox Christmas': 'Christmas Day (Orthodox)', 'Orthodox Epiphany': 'Epiphany (Orthodox)' };
// Where the local name is already in the language of the page, it is better than the English one.
const OWN = { es: 'ES MX AR CL CO PE EC UY CU PA CR DO GT HN NI PY SV VE BO PR', de: 'DE AT CH LI', fr: 'FR MC SN MG', it: 'IT', pt: 'PT BR', tr: 'TR', pl: 'PL', uk: 'UA', ru: 'RU', kk: 'KZ' };
const key = (t) => t.toLowerCase().replace(/[^a-z]/g, ''), ALSO = new Map(Object.entries(SAME).map(([a, b]) => [key(a), key(b)]));
const MAP = new Map(T.split('\n').map((l) => { const [en, ...x] = l.split('|'); if (x.length !== LOC.length) throw new Error(`holnames: ${en}`); return [key(en), x]; }));
export function holName(land, [, local, en], loc) { if (loc === 'en' || !en) return en || local; if (OWN[loc]?.split(' ').includes(land)) return local; const k = key(en), x = MAP.get(ALSO.get(k) || k); return x ? x[LOC.indexOf(loc)] || en : en; }
