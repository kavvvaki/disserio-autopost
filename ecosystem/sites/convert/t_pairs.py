"""Страницы одного преобразования: адрес, что принимает, какое действие, и по две правды на каждом языке: что останется и что изменится.
Каждая строка описывает поведение нашего движка и проверена на файлах. Нет языка — нет страницы на этом языке."""
D = "docx,docm"
# slug: (из, в, действие, расширения, раздел, {язык: (останется, изменится)})
_P = {
"md-to-docx": ("Markdown", "Word", "to:docx", ".md,.markdown,.txt", "doc", {
 "ru": ("Заголовки становятся стилями Word, поэтому оглавление собирается одной кнопкой. Таблицы с линиями, списки задач, сноски, ссылки, код на сером фоне и формулы из $…$ как настоящие уравнения Word.", "Картинки по ссылкам из интернета не подтягиваются: положите их файлы рядом с .md в тот же лоток, и они встанут на свои места."),
 "en": ("Headings become Word styles, so a table of contents takes one click. Tables with lines, task lists, footnotes, links, code on grey and formulas from $…$ as real Word equations.", "Pictures that are links to the web are not fetched: drop their files next to the .md and they take their places."),
 "kk": ("Тақырыптар Word стиліне айналады, сондықтан мазмұн бір батырмамен жиналады. Сызықты кестелер, тапсырма тізімдері, сілтемелер, сұр фондағы код және $…$ формулалары Word теңдеуі болып қалады.", "Интернеттегі суреттер жүктелмейді: файлдарын .md жанына тастаңыз, олар өз орнына тұрады.")}),
"md-to-pdf": ("Markdown", "PDF", "to:pdf", ".md,.markdown,.txt", "doc", {
 "ru": ("Готовый к печати A4: заголовки, таблицы, списки, сноски, код. Текст в PDF настоящий, его можно искать и копировать.", "Формулы сложнее степеней и индексов лучше выводить через DOCX. PDF с иероглифами и арабским письмом не создаём."),
 "en": ("A4 ready for print: headings, tables, lists, footnotes, code. The text in the PDF is real, you can search and copy it.", "Formulas beyond powers and indices are better through DOCX. We do not make PDF with Chinese or Arabic letters."),
 "kk": ("Басып шығаруға дайын A4: тақырыптар, кестелер, тізімдер, сілтемелер, код. PDF мәтіні шынайы, іздеуге және көшіруге болады.", "Күрделі формулаларды DOCX арқылы шығарған дұрыс. Иероглиф пен араб жазуымен PDF жасамаймыз.")}),
"md-to-html": ("Markdown", "HTML", "to:html", ".md,.markdown,.txt", "doc", {
 "ru": ("Одна самостоятельная страница: стили внутри файла, картинки, положенные рядом, встроены в неё же, формулы в MathML. Открывается без интернета.", "Скрипты и подсветка кода по языкам остаются такими, какими их делает Pandoc, без сторонних библиотек."),
 "en": ("One page that needs nothing else: styles are inside the file, pictures dropped next to it are built in, formulas are MathML. Opens offline.", "Code highlighting is the one Pandoc makes, without outside libraries."),
 "kk": ("Бір дербес бет: стильдер файл ішінде, жанына қойылған суреттер ендіріледі, формулалар MathML. Интернетсіз ашылады.", "Код бояуы Pandoc жасаған күйде, бөгде кітапханасыз.")}),
"md-to-epub": ("Markdown", "EPUB", "to:epub", ".md,.markdown", "book", {
 "ru": ("Каждый заголовок первого уровня начинает новую главу, оглавление строится само. Название и автора можно задать строками title и author в начале файла.", "Обложка не рисуется. Её добавляет, например, Calibre."),
 "en": ("Every first-level heading starts a chapter and the contents are built from them. Title and author come from the title and author lines at the top of the file.", "No cover is drawn. Calibre, for example, can add one."),
 "kk": ("Бірінші деңгейлі әр тақырып жаңа тарау бастайды, мазмұн өзі құрылады. Атауы мен авторын файл басындағы title және author жолдары береді.", "Мұқаба салынбайды. Оны, мысалы, Calibre қосады.")}),
"docx-to-md": ("Word", "Markdown", "to:md", ".docx,.doc,.odt,.rtf", "doc", {
 "ru": ("Заголовки, списки, ссылки, сноски и простые таблицы становятся чистым Markdown для GitHub, Obsidian и Notion. Если в документе есть картинки, получите ZIP: файл .md и папку images.", "Цвета, шрифты и колонтитулы в Markdown не существуют. Если в Word заголовки сделаны просто жирным шрифтом, они и останутся жирным текстом."),
 "en": ("Headings, lists, links, footnotes and simple tables become clean Markdown for GitHub, Obsidian and Notion. If the document has pictures, you get a ZIP: the .md file and a folder images.", "Colours, fonts and page headers do not exist in Markdown. Headings that were only bold text in Word stay bold text."),
 "kk": ("Тақырыптар, тізімдер, сілтемелер мен қарапайым кестелер GitHub, Obsidian, Notion үшін таза Markdown болады. Құжатта сурет болса, ZIP аласыз: .md файлы және images қалтасы.", "Markdown-та түс, қаріп, колонтитул жоқ. Word-та жай қалың қаріппен жасалған тақырып қалың мәтін болып қалады.")}),
"docx-to-html": ("Word", "HTML", "to:html", ".docx,.doc,.odt,.rtf", "doc", {
 "ru": ("Чистая разметка без мусора, который добавляет сам Word: заголовки, абзацы, таблицы, сноски. Картинки встроены в файл.", "Точный вид страницы не повторяется: это веб-страница, а не копия листа."),
 "en": ("Clean markup without the clutter that Word itself adds: headings, paragraphs, tables, footnotes. Pictures are built into the file.", "The exact look of the page is not repeated: this is a web page, not a copy of a sheet."),
 "kk": ("Word өзі қосатын артық белгілерсіз таза белгілеу: тақырыптар, абзацтар, кестелер, сілтемелер. Суреттер файлға ендірілген.", "Беттің дәл көрінісі қайталанбайды: бұл парақ көшірмесі емес, веб-бет.")}),
"docx-to-txt": ("Word", "TXT", "to:txt", ".docx,.doc,.odt,.rtf", "doc", {
 "ru": ("Весь текст с пустой строкой между абзацами, номера списков, таблицы ровными столбцами, сноски в конце. Кодировка UTF-8.", "Картинок и оформления в TXT не бывает."),
 "en": ("All the text with an empty line between paragraphs, list numbers, tables in even columns, footnotes at the end. UTF-8.", "There are no pictures or styles in TXT."),
 "kk": ("Абзацтар арасында бос жолы бар толық мәтін, тізім нөмірлері, тегіс бағанды кестелер, соңында сілтемелер. UTF-8.", "TXT-де сурет пен безендіру болмайды.")}),
"docx-to-epub": ("Word", "EPUB", "to:epub", ".docx,.odt,.rtf", "book", {
 "ru": ("Книга для Apple Books, PocketBook и Google Play Книг: главы по стилю «Заголовок 1», оглавление, картинки, сноски.", "Без стилей заголовков книга выйдет одной длинной главой. Поля и номера страниц читалка расставит сама."),
 "en": ("A book for Apple Books, PocketBook and Google Play Books: chapters by the style Heading 1, contents, pictures, footnotes.", "Without heading styles the book is one long chapter. Margins and page numbers are up to the reader app."),
 "kk": ("Apple Books, PocketBook, Google Play Books үшін кітап: «1-тақырып» стилі бойынша тараулар, мазмұн, суреттер, сілтемелер.", "Тақырып стилі болмаса, кітап бір ұзын тарау болады. Жиек пен бет нөмірін оқу қолданбасы қояды.")}),
"docx-to-fb2": ("Word", "FB2", "to:fb2", ".docx,.doc,.odt,.rtf", "book", {
 "ru": ("Главы, курсив, сноски и картинки внутри одного файла FB2 для ридеров и FBReader.", "Обложку, серию и жанр FB2 мы не заполняем: их добавит редактор книг."),
 "en": ("Chapters, italics, notes and pictures inside one FB2 file for e-readers and FBReader.", "We do not fill in the cover, series and genre: a book editor adds them."),
 "kk": ("Тараулар, курсив, сілтемелер мен суреттер ридерлер мен FBReader үшін бір FB2 файлында.", "Мұқаба, серия, жанр толтырылмайды: оларды кітап редакторы қосады.")}),
"docx-to-odt": ("Word", "ODT", "to:odt", ".docx,.doc,.rtf", "doc", {
 "ru": ("Структура документа для LibreOffice и OpenOffice: стили, списки, таблицы, сноски, картинки.", "Шрифты и поля берутся стандартные, без цветных надписей и фигур Word."),
 "en": ("The structure of the document for LibreOffice and OpenOffice: styles, lists, tables, footnotes, pictures.", "Fonts and margins are the default ones; text boxes and shapes of Word are left out."),
 "kk": ("LibreOffice пен OpenOffice үшін құжат құрылымы: стильдер, тізімдер, кестелер, сілтемелер, суреттер.", "Қаріп пен жиектер стандартты, Word фигуралары алынбайды.")}),
"doc-to-docx": ("DOC", "DOCX", "to:docx", ".doc", "doc", {
 "ru": ("Текст старого Word 97–2003 открывается в новом Word, абзацы на месте. Часто .doc внутри оказывается RTF или DOCX: тогда переносится и оформление.", "Из настоящего старого DOC берём только текст: без картинок, таблиц и шрифтов."),
 "en": ("The text of an old Word 97–2003 file opens in the new Word, paragraphs stay. A .doc is often RTF or DOCX inside: then the look is carried over too.", "From a real old DOC we take only the text: no pictures, tables or fonts."),
 "kk": ("Word 97–2003 мәтіні жаңа Word-та ашылады, абзацтар орнында. Кейде .doc ішінде RTF не DOCX болады: онда безендіру де көшеді.", "Нағыз ескі DOC-тан тек мәтін аламыз: сурет, кесте, қаріпсіз.")}),
"odt-to-docx": ("ODT", "Word", "to:docx", ".odt,.ott,.fodt", "doc", {
 "ru": ("Заголовки, списки, таблицы, сноски, формулы и картинки из LibreOffice в стилях Word.", "Цвета и шрифты заменяются нашим спокойным оформлением: A4, Calibri 11."),
 "en": ("Headings, lists, tables, footnotes, formulas and pictures from LibreOffice in Word styles.", "Colours and fonts give way to our plain look: A4, Calibri 11."),
 "kk": ("LibreOffice тақырыптары, тізімдері, кестелері, сілтемелері, формулалары мен суреттері Word стилінде.", "Түс пен қаріп біздің қарапайым безендіруге ауысады: A4, Calibri 11.")}),
"odt-to-pdf": ("ODT", "PDF", "to:pdf", ".odt,.ott,.fodt", "doc", {
 "ru": ("Документ LibreOffice можно отправить тому, у кого его нет: A4, настоящий текст, таблицы, картинки, сноски.", "Вёрстка ведётся заново, поэтому число страниц может отличаться от исходного."),
 "en": ("A LibreOffice document for someone who does not have it: A4, real text, tables, pictures, footnotes.", "The pages are laid out anew, so their number may differ from the original."),
 "kk": ("LibreOffice жоқ адамға жіберуге болатын құжат: A4, шынайы мәтін, кестелер, суреттер, сілтемелер.", "Беттер қайта беттеледі, сондықтан саны өзгеше болуы мүмкін.")}),
"rtf-to-docx": ("RTF", "Word", "to:docx", ".rtf", "doc", {
 "ru": ("Жирный, курсив, списки, таблицы, ссылки и картинки. Русские и казахские буквы читаются верно и в старых файлах Windows.", "Точные отступы и цвета RTF не переносятся."),
 "en": ("Bold, italics, lists, tables, links and pictures. Letters of old Windows files are read correctly.", "Exact indents and colours of RTF are not carried over."),
 "kk": ("Қалың, курсив, тізімдер, кестелер, сілтемелер мен суреттер. Ескі Windows файлдарындағы әріптер дұрыс оқылады.", "RTF-тің дәл шегіністері мен түстері көшпейді.")}),
"html-to-md": ("HTML", "Markdown", "to:md", ".html,.htm,.xhtml", "doc", {
 "ru": ("Сохранённая веб-страница превращается в заметку: заголовки, списки, ссылки, таблицы, код.", "Меню и подвал сайта тоже попадут в текст, если были в файле. Скрипты и стили отбрасываются."),
 "en": ("A saved web page becomes a note: headings, lists, links, tables, code.", "The menu and footer of the site also get into the text if they were in the file. Scripts and styles are dropped."),
 "kk": ("Сақталған веб-бет жазбаға айналады: тақырыптар, тізімдер, сілтемелер, кестелер, код.", "Сайт мәзірі мен төменгі бөлігі файлда болса, мәтінге түседі. Скрипттер мен стильдер алынбайды.")}),
"html-to-docx": ("HTML", "Word", "to:docx", ".html,.htm,.xhtml", "doc", {
 "ru": ("Текст страницы со стилями заголовков, таблицами и встроенными картинками, готовый к правке в Word.", "Картинки, лежащие на сайте, не скачиваются: добавьте их файлы рядом. Вид сайта не копируется."),
 "en": ("The text of the page with heading styles, tables and built-in pictures, ready to edit in Word.", "Pictures that live on the site are not downloaded: add their files next to it. The look of the site is not copied."),
 "kk": ("Тақырып стильдері, кестелері, ендірілген суреттері бар бет мәтіні, Word-та түзетуге дайын.", "Сайттағы суреттер жүктелмейді: файлдарын жанына қосыңыз. Сайт көрінісі көшірілмейді.")}),
"html-to-pdf": ("HTML", "PDF", "to:pdf", ".html,.htm,.xhtml", "doc", {
 "ru": ("Содержание страницы на листах A4 с настоящим текстом: удобно для статьи или справки.", "Это версия для чтения, а не снимок экрана: цвета, колонки и меню сайта не повторяются."),
 "en": ("The content of the page on A4 sheets with real text: handy for an article or a help page.", "This is a version for reading, not a screenshot: colours, columns and the site menu are not repeated."),
 "kk": ("Бет мазмұны A4 парақтарында, шынайы мәтінмен: мақала не анықтамаға ыңғайлы.", "Бұл экран суреті емес, оқуға арналған нұсқа: сайт түстері, бағандары мен мәзірі қайталанбайды.")}),
"epub-to-pdf": ("EPUB", "PDF", "to:pdf", ".epub", "book", {
 "ru": ("Вся книга на листах A4: главы, картинки, сноски, текст можно искать. Подходит для печати и чтения на компьютере.", "Книги с защитой DRM из магазинов не открываются. Книга на 500 страниц собирается около минуты."),
 "en": ("The whole book on A4 sheets: chapters, pictures, notes, searchable text. Good for print and for reading on a computer.", "Books with DRM from shops do not open. A book of 500 pages takes about a minute."),
 "kk": ("Бүкіл кітап A4 парақтарында: тараулар, суреттер, сілтемелер, іздеуге болатын мәтін. Басып шығаруға және компьютерде оқуға жарайды.", "Дүкендердің DRM қорғанысы бар кітаптары ашылмайды. 500 беттік кітап шамамен бір минутта жиналады.")}),
"epub-to-fb2": ("EPUB", "FB2", "to:fb2", ".epub", "book", {
 "ru": ("Главы, сноски, курсив и картинки для ридеров, которые понимают только FB2.", "Своё оформление и шрифты издателя в FB2 не переносятся: у формата их нет."),
 "en": ("Chapters, notes, italics and pictures for e-readers that know only FB2.", "The publisher's own styles and fonts are not carried over: FB2 has none."),
 "kk": ("Тек FB2 түсінетін ридерлерге арналған тараулар, сілтемелер, курсив пен суреттер.", "Баспаның безендіруі мен қаріптері көшпейді: FB2-де олар жоқ.")}),
"epub-to-docx": ("EPUB", "Word", "to:docx", ".epub", "book", {
 "ru": ("Книга для правки: главы со стилями заголовков, таблицы, сноски и картинки в одном документе Word.", "Книги с защитой DRM не открываются. Обложка переносится, если она вставлена в текст."),
 "en": ("A book you can edit: chapters with heading styles, tables, notes and pictures in one Word document.", "Books with DRM do not open. The cover comes along if it is part of the text."),
 "kk": ("Түзетуге арналған кітап: тақырып стильді тараулар, кестелер, сілтемелер мен суреттер бір Word құжатында.", "DRM қорғалған кітаптар ашылмайды. Мұқаба мәтін ішінде болса ғана көшеді.")}),
"epub-to-txt": ("EPUB", "TXT", "to:txt", ".epub", "book", {
 "ru": ("Чистый текст всей книги в UTF-8: для озвучки, поиска, простых читалок.", "Картинки и шрифты остаются за бортом. Книги с DRM не открываются."),
 "en": ("The clean text of the whole book in UTF-8: for reading aloud, search and simple readers.", "Pictures and fonts are left out. Books with DRM do not open."),
 "kk": ("Бүкіл кітаптың UTF-8 таза мәтіні: дыбыстауға, іздеуге, қарапайым оқу құралдарына.", "Суреттер мен қаріптер алынбайды. DRM кітаптары ашылмайды.")}),
"fb2-to-epub": ("FB2", "EPUB", "to:epub", ".fb2,.zip", "book", {
 "ru": ("Книга из библиотеки открывается в Apple Books и на Kindle: главы, сноски, картинки, название и автор. Архивы .fb2.zip распаковываются сами, старая кодировка windows-1251 читается верно.", "Стихи и эпиграфы переносятся обычными абзацами."),
 "en": ("The book opens in Apple Books and on Kindle: chapters, notes, pictures, title and author. Archives .fb2.zip are unpacked for you, the old windows-1251 encoding is read correctly.", "Verses and epigraphs become ordinary paragraphs."),
 "kk": ("Кітап Apple Books пен Kindle-де ашылады: тараулар, сілтемелер, суреттер, атауы мен авторы. .fb2.zip өзі ашылады, ескі windows-1251 дұрыс оқылады.", "Өлеңдер мен эпиграфтар кәдімгі абзац болады.")}),
"fb2-to-pdf": ("FB2", "PDF", "to:pdf", ".fb2,.zip", "book", {
 "ru": ("Книга на листах A4 с главами, сносками и картинками. Архив .fb2.zip распаковывать не нужно.", "Размер листа только A4. Для телефона удобнее EPUB: он подстраивается под экран."),
 "en": ("The book on A4 sheets with chapters, notes and pictures. No need to unpack .fb2.zip.", "The sheet is always A4. EPUB is better for a phone: it fits the screen."),
 "kk": ("Тараулары, сілтемелері, суреттері бар A4 кітап. .fb2.zip ашудың қажеті жоқ.", "Парақ тек A4. Телефонға EPUB ыңғайлы: ол экранға бейімделеді.")}),
"fb2-to-docx": ("FB2", "Word", "to:docx", ".fb2,.zip", "book", {
 "ru": ("Текст книги в Word со стилями глав: можно править, печатать, собрать оглавление.", "Описание книги (серия, жанр, издатель) в документ не попадает."),
 "en": ("The text of the book in Word with chapter styles: edit it, print it, build the contents.", "The description of the book (series, genre, publisher) does not get into the document."),
 "kk": ("Тарау стильдері бар кітап мәтіні Word-та: түзетуге, басуға, мазмұн жинауға болады.", "Кітап сипаттамасы (серия, жанр, баспа) құжатқа түспейді.")}),
"txt-to-docx": ("TXT", "Word", "to:docx", ".txt,.log", "doc", {
 "ru": ("Абзацы по пустым строкам, переносы внутри абзаца на месте. Кодировка определяется сама: UTF-8, Windows-1251 и DOS не превращаются в «кракозябры».", "Заголовков в TXT нет, их придётся отметить в Word вручную."),
 "en": ("Paragraphs by empty lines, line breaks inside a paragraph stay. The encoding is detected: old Windows and DOS files do not turn into nonsense.", "TXT has no headings, mark them in Word yourself."),
 "kk": ("Бос жолдар бойынша абзацтар, ішкі жол ауысулары сақталады. Кодтау өзі анықталады: UTF-8, Windows-1251, DOS бұзылмайды.", "TXT-де тақырып жоқ, оларды Word-та өзіңіз белгілейсіз.")}),
"ipynb-to-docx": ("Jupyter", "Word", "to:docx", ".ipynb", "doc", {
 "ru": ("Ячейки Markdown как текст отчёта, код на сером фоне, вывод ячеек и графики PNG на своих местах. Удобно сдать лабораторную или отчёт.", "Интерактивные графики и виджеты в Word не живут: останется то, что сохранено картинкой."),
 "en": ("Markdown cells as the text of a report, code on grey, output and PNG charts in their places. Handy for a lab report.", "Interactive charts and widgets do not live in Word: only what was saved as a picture stays."),
 "kk": ("Markdown ұяшықтары есеп мәтіні, код сұр фонда, нәтижелер мен PNG графиктер өз орнында. Зертханалық жұмыс тапсыруға ыңғайлы.", "Интерактивті графиктер Word-та жұмыс істемейді: сурет болып сақталғаны ғана қалады.")}),
"tex-to-docx": ("LaTeX", "Word", "to:docx", ".tex,.latex", "doc", {
 "ru": ("Разделы, списки, таблицы, сноски и формулы, которые в Word становятся настоящими редактируемыми уравнениями.", "Свои макросы, TikZ и пакеты оформления журнала не выполняются. Список литературы из .bib не подставляется."),
 "en": ("Sections, lists, tables, footnotes and formulas, which become real editable equations in Word.", "Your own packages, TikZ and journal styles are not executed. References from .bib are not filled in."),
 "kk": ("Бөлімдер, тізімдер, кестелер, сілтемелер және Word-та өңделетін нағыз теңдеуге айналатын формулалар.", "TikZ пен журнал стильдері орындалмайды. .bib әдебиеттер тізімі қойылмайды.")}),
"pptx-to-md": ("PowerPoint", "Markdown", "to:md", ".pptx", "doc", {
 "ru": ("Заголовки слайдов, пункты, таблицы, заметки докладчика и картинки в папке images: готовый конспект презентации.", "Расположение на слайде, анимация и фигуры не переносятся."),
 "en": ("Slide titles, points, tables, speaker notes and pictures in the folder images: a ready outline of the talk.", "Positions on the slide, animation and shapes are not carried over."),
 "kk": ("Слайд тақырыптары, тармақтар, кестелер, баяндамашы жазбалары және images қалтасындағы суреттер: презентацияның дайын конспектісі.", "Слайдтағы орналасу, анимация мен фигуралар көшпейді.")}),
"pdf-to-md": ("PDF", "Markdown", "to:md", ".pdf", "pdf", {
 "ru": ("Абзацы собираются из строк, таблицы с линиями распознаются, картинки складываются в images. Подходит, чтобы отдать документ ИИ-помощнику или в базу знаний.", "Заголовки узнаются по размеру букв и иногда ошибаются. Сканы не читаются: для них есть Textavera."),
 "en": ("Paragraphs are put together from lines, ruled tables are recognised, pictures go to images. Good for giving a document to an AI assistant or a knowledge base.", "Headings are recognised by the size of letters and are sometimes wrong. Scans are not read: Textavera does that."),
 "kk": ("Абзацтар жолдардан жиналады, сызықты кестелер танылады, суреттер images қалтасына түседі. Құжатты ЖИ көмекшісіне беруге жарайды.", "Тақырыптар әріп өлшемі бойынша танылады, кейде қателеседі. Скандар оқылмайды: ол үшін Textavera бар.")}),
"pdf-to-epub": ("PDF", "EPUB", "to:epub", ".pdf", "book", {
 "ru": ("Текст отрывается от листа и подстраивается под экран телефона или ридера, картинки остаются.", "Хорошо выходят книги и статьи в одну колонку. Журнальная вёрстка и сканы не подходят."),
 "en": ("The text leaves the sheet and fits the screen of a phone or e-reader, pictures stay.", "Works well for books and articles in one column. Magazine layouts and scans are not suitable."),
 "kk": ("Мәтін парақтан ажырап, телефон не ридер экранына бейімделеді, суреттер қалады.", "Бір бағанды кітап пен мақалаға жақсы. Журнал беттемесі мен скандарға келмейді.")}),
"pdf-to-jpg": ("PDF", "JPG", "pdf2img", ".pdf", "pdf", {
 "ru": ("Каждая страница отдельной картинкой с чёткостью 150, 200 или 300 dpi, можно выбрать нужные страницы и формат PNG. Все вместе скачиваются архивом.", "Текст на картинке уже нельзя выделить. Для правки лучше перевести PDF в Word."),
 "en": ("Every page as a picture at 150, 200 or 300 dpi; choose pages and PNG if you need it. All of them download as one archive.", "Text in a picture cannot be selected. To edit, turn the PDF into Word instead."),
 "kk": ("Әр бет 150, 200 немесе 300 dpi бөлек сурет, қажет беттер мен PNG таңдауға болады. Бәрі бір архивпен жүктеледі.", "Суреттегі мәтінді белгілеуге болмайды. Түзету үшін PDF-ті Word-қа аударыңыз.")}),
"jpg-to-pdf": ("JPG", "PDF", "img2pdf", "image/*,.heic,.heif", "pic", {
 "ru": ("Все фото в одном PDF в том порядке, который вы зададите стрелками. Лист по размеру снимка или A4 с полями, поворот снимка с телефона учитывается. Принимаются и PNG, WebP, HEIC.", "Снимки сохраняются как JPEG с качеством 92: на глаз разницы нет, файл меньше."),
 "en": ("All photos in one PDF in the order you set with the arrows. The sheet fits the picture or is A4 with margins, the rotation of phone photos is respected. PNG, WebP and HEIC are welcome too.", "Pictures are saved as JPEG at quality 92: no visible difference, a smaller file."),
 "kk": ("Барлық фото бір PDF-те, ретін көрсеткімен қоясыз. Парақ сурет өлшемімен немесе жиекті A4, телефон фотосының бұрылуы ескеріледі. PNG, WebP, HEIC те болады.", "Суреттер 92 сапалы JPEG болып сақталады: көзге айырмасы жоқ, файл кішірек.")}),
"heic-to-jpg": ("HEIC", "JPG", "jpg", ".heic,.heif", "pic", {
 "ru": ("Фото с айфона открываются на любом компьютере и сайте. Можно сразу всю папку, размер в пикселях не меняется.", "Живое фото превращается в обычный кадр, данные о месте и дате съёмки в JPG не переносятся."),
 "en": ("iPhone photos open on any computer and website. Drop a whole folder; the size in pixels does not change.", "A Live Photo becomes a still; the place and date of the shot are not written into the JPG."),
 "kk": ("iPhone фотолары кез келген компьютер мен сайтта ашылады. Бүкіл қалтаны бірден тастауға болады, пиксель өлшемі өзгермейді.", "Live Photo кәдімгі кадр болады, түсірілген орны мен күні JPG-ге жазылмайды.")}),
"webp-to-jpg": ("WebP", "JPG", "jpg", ".webp", "pic", {
 "ru": ("Картинка с сайта открывается в старых программах и принимается формами, где нужен JPG. Пачкой, с выбором качества.", "Прозрачный фон станет белым, от анимации останется первый кадр."),
 "en": ("A picture from the web opens in old programs and passes forms that want JPG. In batches, with a choice of quality.", "A transparent background becomes white, an animation keeps its first frame."),
 "kk": ("Сайттан алынған сурет ескі бағдарламаларда ашылады, JPG сұрайтын формаларға өтеді. Топтап, сапасын таңдап.", "Мөлдір фон ақ болады, анимациядан бірінші кадр қалады.")}),
"png-to-jpg": ("PNG", "JPG", "jpg", ".png", "pic", {
 "ru": ("Фотографии и снимки экрана становятся в несколько раз легче. Качество и наибольшую сторону можно задать самому.", "Прозрачный фон станет белым. Для логотипов и схем с тонким текстом лучше оставить PNG или взять WebP."),
 "en": ("Photos and screenshots become several times lighter. Set the quality and the longest side yourself.", "A transparent background becomes white. For logos and diagrams with small text keep PNG or take WebP."),
 "kk": ("Фото мен экран суреттері бірнеше есе жеңілдейді. Сапасы мен ең ұзын қабырғасын өзіңіз қоясыз.", "Мөлдір фон ақ болады. Логотип пен ұсақ мәтінді сызбаға PNG не WebP дұрыс.")}),
"svg-to-png": ("SVG", "PNG", "png", ".svg", "pic", {
 "ru": ("Вектор рисуется крупно, от 1024 точек по большей стороне, с прозрачным фоном. Маленькие значки не размываются.", "Шрифты, которых нет внутри SVG, заменятся системными. Переведите текст в кривые, если это логотип."),
 "en": ("The vector is drawn large, from 1024 px on the longer side, with a transparent background. Small icons do not blur.", "Fonts that are not inside the SVG are replaced by system ones. For a logo, turn the text into curves first."),
 "kk": ("Вектор ірі салынады, ұзын қабырғасы 1024 нүктеден, фоны мөлдір. Кіші белгішелер бұлдырамайды.", "SVG ішінде жоқ қаріптер жүйелік қаріпке ауысады. Логотип болса, мәтінді қисыққа айналдырыңыз.")}),
"png-to-ico": ("PNG", "ICO", "ico", ".png,.svg,.jpg,.webp", "pic", {
 "ru": ("Один файл favicon.ico с четырьмя размерами: 16, 32, 48 и 256 точек. Прозрачность сохраняется, подойдёт и SVG.", "Прямоугольная картинка вписывается в квадрат с прозрачными полями. Мелкий текст в 16 точках не прочитать никому."),
 "en": ("One favicon.ico with four sizes: 16, 32, 48 and 256 px. Transparency stays, SVG works too.", "A rectangular picture is fitted into a square with clear margins. Nobody can read small text at 16 px."),
 "kk": ("Төрт өлшемі бар бір favicon.ico: 16, 32, 48 және 256 нүкте. Мөлдірлік сақталады, SVG де болады.", "Тікбұрышты сурет мөлдір жиекпен шаршыға сыяды. 16 нүктеде ұсақ мәтін оқылмайды.")}),
"csv-to-xlsx": ("CSV", "Excel", "to:xlsx", ".csv,.tsv,.txt", "tab", {
 "ru": ("Запятая, точка с запятой или табуляция определяются сами, русские буквы не ломаются. Числа становятся числами, а номера с нулём впереди остаются текстом: 007 не превратится в 7.", "Даты остаются такими, как записаны в CSV: мы не гадаем, где день, а где месяц."),
 "en": ("Comma, semicolon or tab is detected, letters do not break. Numbers become numbers, while codes with a leading zero stay text: 007 does not turn into 7.", "Dates stay as they are written in the CSV: we do not guess which part is the day."),
 "kk": ("Үтір, нүктелі үтір не табуляция өзі анықталады, әріптер бұзылмайды. Сандар сан болады, нөлден басталатын кодтар мәтін болып қалады: 007 саны 7 болмайды.", "Күндер CSV-дегі күйінде қалады: күн мен айды болжамаймыз.")}),
"xlsx-to-ods": ("Excel", "ODS", "to:ods", ".xlsx,.xlsm,.xls,.csv,.tsv,.json", "tab", {
 "ru": ("Таблица для LibreOffice Calc и Google Таблиц: листы, числа, даты и да/нет сохраняются, первая строка выделяется жирным.", "Формулы заменяются их результатами, цвета и графики не переносятся."),
 "en": ("A spreadsheet for LibreOffice Calc and Google Sheets: sheets, numbers, dates and yes/no are kept, the first row is bold.", "Formulas are replaced by their results; colours and charts are not carried over."),
 "kk": ("LibreOffice Calc пен Google Кестелеріне арналған кесте: парақтар, сандар, күндер мен иә/жоқ сақталады, бірінші жол қалың.", "Формулалар нәтижесімен ауысады, түстер мен графиктер көшірілмейді.")}),
"ods-to-xlsx": ("ODS", "Excel", "to:xlsx", ".ods", "tab", {
 "ru": ("Файл LibreOffice Calc становится обычным .xlsx: все листы, числа и даты на месте, ширина столбцов подбирается.", "Формулы заменяются результатами, оформление и графики не переносятся."),
 "en": ("A LibreOffice Calc file becomes a plain .xlsx: every sheet, number and date is there, column widths are picked for you.", "Formulas are replaced by results; styling and charts are not carried over."),
 "kk": ("LibreOffice Calc файлы кәдімгі .xlsx болады: барлық парақ, сан мен күн орнында, баған ені таңдалады.", "Формулалар нәтижемен ауысады, безендіру мен графиктер көшірілмейді.")}),
"csv-to-ods": ("CSV", "ODS", "to:ods", ".csv,.tsv,.json", "tab", {
 "ru": ("Разделитель определяется сам, числа становятся числами, а коды с нулём впереди остаются текстом. Открывается в LibreOffice Calc и Google Таблицах.", "Даты остаются как в файле: мы не гадаем, где день, а где месяц."),
 "en": ("The separator is detected, numbers become numbers and codes with a leading zero stay text. Opens in LibreOffice Calc and Google Sheets.", "Dates stay as written in the file: we do not guess which part is the day."),
 "kk": ("Бөлгіш өзі анықталады, сандар сан болады, нөлден басталатын кодтар мәтін болып қалады. LibreOffice Calc пен Google Кестелерінде ашылады.", "Күндер файлдағы күйінде қалады: күн мен айды болжамаймыз.")}),
"xlsx-to-csv": ("Excel", "CSV", "to:csv", ".xlsx,.xlsm,.xls,.ods", "tab", {
 "ru": ("Каждый лист отдельным файлом, даты в виде 2026-12-27, вместо формул их результаты. Открывается в Excel без «кракозябр».", "Цвета, объединённые ячейки и графики в CSV не существуют. Старый .xls 1997–2003 годов читается тоже."),
 "en": ("Every sheet as its own file, dates as 2026-12-27, results in place of formulas. Opens in Excel with the right letters.", "Colours, merged cells and charts do not exist in CSV. An old .xls of 1997–2003 is read too."),
 "kk": ("Әр парақ бөлек файл, күндер 2026-12-27 түрінде, формула орнына нәтижесі. Excel-де әріптер бұзылмай ашылады.", "CSV-де түс, біріктірілген ұяшық, график жоқ. 1997–2003 жылдардағы ескі .xls те оқылады.")}),
"xlsx-to-json": ("Excel", "JSON", "to:json", ".xlsx,.xlsm,.xls,.ods,.csv", "tab", {
 "ru": ("Первая строка становится именами полей, каждая следующая записью. Числа и да/нет остаются числами и true/false. Несколько листов складываются в один объект по именам.", "Пустые заголовки получают имена column1, column2, повторы номер."),
 "en": ("The first row becomes field names, every next one a record. Numbers and yes/no stay numbers and true/false. Several sheets go into one object by name.", "Empty headers are named column1, column2; repeated ones get a number."),
 "kk": ("Бірінші жол өріс атаулары болады, келесі әр жол жазба. Сандар мен иә/жоқ сол күйі қалады. Бірнеше парақ атауымен бір нысанға жиналады.", "Бос тақырыптар column1, column2 атын алады, қайталанғандары нөмір алады.")}),
"xlsx-to-md": ("Excel", "Markdown", "to:md", ".xlsx,.xlsm,.xls,.ods,.csv", "tab", {
 "ru": ("Готовая таблица Markdown для GitHub, Notion и чата с ИИ. Столбцы с числами выравниваются вправо, каждый лист под своим заголовком.", "Объединённые ячейки разъединяются: значение остаётся в первой."),
 "en": ("A ready Markdown table for GitHub, Notion and a chat with an AI. Columns of numbers align right, every sheet has its own heading.", "Merged cells come apart: the value stays in the first one."),
 "kk": ("GitHub, Notion және ЖИ чатына дайын Markdown кестесі. Сан бағандары оңға тураланады, әр парақ өз тақырыбымен.", "Біріктірілген ұяшықтар ажыратылады: мән біріншісінде қалады.")}),
"xls-to-xlsx": ("XLS", "XLSX", "to:xlsx", ".xls", "tab", {
 "ru": ("Все листы старого Excel 97–2003: текст, числа, даты и результаты формул. Файлы, которые программы сохраняют под именем .xls, а внутри лежит веб-страница или обычный текст, тоже открываются.", "Формулы становятся своими последними значениями. Цвета, графики, макросы и объединение ячеек не переносятся. Файл с паролем сначала откройте в Excel и снимите пароль."),
 "en": ("All sheets of an old Excel 97–2003 file: text, numbers, dates and results of formulas. Files that a program saved as .xls although a web page or plain text is inside open too.", "Formulas become their last values. Colours, charts, macros and merged cells are not carried over. If the file has a password, remove it in Excel first."),
 "kk": ("Excel 97–2003 файлының барлық парағы: мәтін, сандар, күндер және формула нәтижелері. Ішінде веб-бет не жай мәтін жатқан .xls файлдары да ашылады.", "Формулалар соңғы мәніне айналады. Түс, график, макрос және біріктірілген ұяшықтар көшпейді. Құпиясөзі бар файлдың құпиясөзін алдымен Excel-де алып тастаңыз.")}),
"json-to-xlsx": ("JSON", "Excel", "to:xlsx", ".json,.jsonl,.ndjson", "tab", {
 "ru": ("Список записей становится таблицей, вложенные поля столбцами вида address.city. JSON Lines тоже читается. Несколько списков внутри одного объекта ложатся на разные листы.", "Массив внутри ячейки остаётся строкой JSON: разворачивать его наугад мы не стали."),
 "en": ("A list of records becomes a table, nested fields become columns like address.city. JSON Lines is read too. Several lists inside one object go to separate sheets.", "An array inside a cell stays a JSON string: we do not unfold it by guess."),
 "kk": ("Жазбалар тізімі кесте болады, кірістірілген өрістер address.city түріндегі баған. JSON Lines де оқылады. Бір нысандағы бірнеше тізім бөлек параққа түседі.", "Ұяшық ішіндегі массив JSON жолы болып қалады: оны болжап жаймаймыз.")}),
"compress-pdf": ("PDF", "", "compress", ".pdf", "pdf", {
 "ru": ("Пересохраняются только фотографии внутри: текст остаётся текстом, схемы чёткими, ссылки рабочими. Презентации и отчёты со снимками худеют сильнее всего.", "PDF из одного текста почти не уменьшится. Если выигрыша нет, мы так и скажем, а не подсунем худшую копию."),
 "en": ("Only the photos inside are saved again: text stays text, diagrams stay sharp, links work. Slides and reports with photos lose the most weight.", "A PDF of plain text will hardly shrink. If there is no gain, we say so instead of handing you a worse copy."),
 "kk": ("Ішіндегі фотолар ғана қайта сақталады: мәтін мәтін болып, сызбалар анық, сілтемелер жұмыс істейді. Фотосы көп презентация мен есеп көбірек жеңілдейді.", "Тек мәтіннен тұратын PDF кішіреймейді дерлік. Пайда болмаса, нашар көшірме бермей, солай айтамыз.")}),
"merge-pdf": ("PDF", "", "merge", ".pdf", "pdf", {
 "ru": ("Сколько угодно файлов в один, порядок меняется стрелками. Страницы переносятся без пересжатия, качество не падает.", "Закладки и поля форм исходных файлов не сохраняются. Файл с паролем сначала снимите с защиты."),
 "en": ("Any number of files into one, the arrows change the order. Pages are moved without recompression, quality does not drop.", "Bookmarks and form fields of the originals are not kept. Remove a password first."),
 "kk": ("Қанша файл болса да біреуге, ретін көрсеткі өзгертеді. Беттер қайта сығылмай көшеді, сапа төмендемейді.", "Бастапқы файлдардың бетбелгілері мен форма өрістері сақталмайды. Құпиясөзді алдымен алып тастаңыз.")}),
"split-pdf": ("PDF", "", "split", ".pdf", "pdf", {
 "ru": ("Впишите страницы, например 1-3, 7, 12-15, и получите их одним файлом или каждую отдельно. Поле пустое: возьмём все.", "Номера считаются от начала файла, а не по цифрам, напечатанным на листах."),
 "en": ("Type the pages, for example 1-3, 7, 12-15, and get them as one file or one by one. Leave the field empty to take them all.", "Numbers count from the start of the file, not by the digits printed on the sheets."),
 "kk": ("Беттерді жазыңыз, мысалы 1-3, 7, 12-15, бір файл не әрқайсысын бөлек аласыз. Бос қалдырсаңыз, бәрін аламыз.", "Нөмірлер параққа басылған санмен емес, файл басынан саналады.")}),
}
_W = {
 "ru": dict(h="{a} в {b}", t="{a} в {b} онлайн бесплатно | DISSERIO", d="Конвертер {a} в {b} в браузере: без регистрации, пачкой, файлы не уходят на сервер. {k}", keep="Что сохранится", lose="Что изменится", how="Как это сделать", s1="Нажмите «Выбрать файлы» или перетащите их в лоток. Можно сразу несколько.", s2="Преобразование начнётся само.", s2o="Проверьте настройки и нажмите «Сделать».", s3="Скачайте результат: по одному или архивом.", rel="Похожие преобразования", all="Все форматы",
  **{"compress-pdf": ("Сжать PDF", "Сжать PDF онлайн без потери текста | DISSERIO"), "merge-pdf": ("Объединить PDF", "Объединить PDF в один файл онлайн | DISSERIO"), "split-pdf": ("Разделить PDF", "Разделить PDF на страницы онлайн | DISSERIO")}),
 "en": dict(h="{a} to {b}", t="{a} to {b} converter online, free | DISSERIO", d="Convert {a} to {b} in your browser: no sign-up, in batches, files are not uploaded. {k}", keep="What stays", lose="What changes", how="How to do it", s1="Press “Choose files” or drop them into the tray. Several at once are fine.", s2="The conversion starts by itself.", s2o="Check the settings and press the button.", s3="Download the result: one by one or as an archive.", rel="Similar conversions", all="All formats",
  **{"compress-pdf": ("Compress PDF", "Compress PDF online, text stays sharp | DISSERIO"), "merge-pdf": ("Merge PDF", "Merge PDF files into one online | DISSERIO"), "split-pdf": ("Split PDF", "Split PDF into pages online | DISSERIO")}),
 "kk": dict(h="{a} → {b}", t="{a} → {b} онлайн түрлендіру, тегін | DISSERIO", d="{a} файлын {b} пішіміне браузерде түрлендіру: тіркелусіз, топтап, файлдар серверге кетпейді. {k}", keep="Не сақталады", lose="Не өзгереді", how="Қалай жасалады", s1="«Файлдарды таңдау» батырмасын басыңыз немесе науаға тастаңыз. Бірнешеуі де болады.", s2="Түрлендіру өзі басталады.", s2o="Баптауларды тексеріп, батырманы басыңыз.", s3="Нәтижені жүктеп алыңыз: бір-бірлеп не архивпен.", rel="Ұқсас түрлендірулер", all="Барлық пішімдер",
  **{"compress-pdf": ("PDF сығу", "PDF онлайн сығу, мәтін анық қалады | DISSERIO"), "merge-pdf": ("PDF біріктіру", "PDF файлдарын біріктіру онлайн | DISSERIO"), "split-pdf": ("PDF бөлу", "PDF беттерге бөлу онлайн | DISSERIO")}),
}


# Переводы страниц преобразований на другие языки: {язык: {"w": слова, "p": {slug: [останется, изменится]}}}.
# Машинный перевод из ветки claude/translate-3, проверен правилами переводчика. Страница выходит только там, где текст есть.
import glob as _g, json as _j, os as _o
for _f in sorted(_g.glob(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "pairs", "*.json"))):
    _l, _d = _o.path.basename(_f)[:-5], _j.load(open(_f, encoding="utf-8"))
    _W[_l] = {k: (tuple(v) if isinstance(v, list) else v) for k, v in _d["w"].items()}
    for _slug, _t in _d["p"].items():
        if _slug in _P:
            _P[_slug][5][_l] = tuple(_t)
