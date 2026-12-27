// Polish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "check": "Sprawdź",
  "refs": "Lista bibliograficzna",
  "style": "Jasność tekstu",
  "compare": "Porównaj wersje",
  "langs": "Języki",
  "method": "Jak to działa",
  "about": "O serwisie",
  "privacy": "Prywatność",
  "terms": "Regulamin",
  "contact": "Kontakt"
 },
 "ui": {
  "skip": "Przejdź do treści",
  "menu": "Menu",
  "lang": "Język",
  "nf": "Nie znaleziono takiej strony",
  "nfT": "Adres może zawierać literówkę.",
  "back": "Wróć do sprawdzania",
  "foot": "Samo wystąpienie podobieństwa nie dowodzi plagiatu. Decyzję podejmuje człowiek.",
  "close": "Zamknij",
  "theme": "Jasny lub ciemny motyw"
 },
 "home": {
  "title": "Sprawdzanie podobieństwa tekstu ze źródłami i cytatami",
  "description": "Prześlij plik Word lub PDF: Textavera wskaże fragmenty pasujące do źródeł, sprawdzi Twoją listę bibliograficzną i pomoże poprawić pracę. Plik zostaje u Ciebie.",
  "h": "Sprawdź źródła i cytaty przed oddaniem pracy",
  "lead": "Prześlij swoją pracę i zobacz, które frazy zostały już napisane, skąd pochodzą i co z nimi zrobić. Plik nigdy nie opuszcza Twojego urządzenia.",
  "howH": "Co dzieje się po przesłaniu pliku",
  "how": [
   [
    "Wyszukiwanie",
    "Krótka fraza z każdego zdania jest wyszukiwana w Wikipedii w języku pracy oraz w tekstach artykułów naukowych."
   ],
   [
    "Porównanie",
    "Znaleziony tekst jest porównywany z Twoim słowo po słowie. Widzisz oba fragmenty obok siebie."
   ],
   [
    "Bibliografia",
    "Każda pozycja na liście jest sprawdzana w katalogach naukowych: czy praca istnieje i czy rok jest poprawny?"
   ],
   [
    "Poprawki",
    "Dodajesz przypis, bierzesz frazę w cudzysłów lub piszesz ją ponownie. Otrzymany plik Word zawiera prawdziwe śledzone zmiany, które można zaakceptować lub odrzucić."
   ]
  ],
  "knowH": "Co oznacza podany procent",
  "know": [
   "Jest to udział Twojego tekstu, który pokrywa się ze źródłami, do których mamy dostęp. To nie jest procent plagiatu: cytat z przypisem również jest uznawany za dopasowanie i jest to poprawne.",
   "Textavera przeszukuje otwarte źródła. Nie posiadamy zamkniętych archiwów prac studenckich, więc wynik na Twojej uczelni może się różnić.",
   "Sprawdzanie nie sprawia, że tekst staje się „przejrzany” i nie ukrywa zapożyczeń. Pokazuje jedynie, gdzie brakuje przypisu lub własnych słów."
  ],
  "faqH": "Częste pytania",
  "faq": [
   [
    "Czy moja praca trafi do jakiejś bazy danych?",
    "Nie. Plik odczytuje Twoja przeglądarka. Do wyszukiwania wysyłane są tylko pojedyncze frazy po osiem słów oraz pozycje z Twojej listy bibliograficznej."
   ],
   [
    "Jakie pliki mogę wykorzystać?",
    "DOCX, ODT, TXT oraz PDF z warstwą tekstową. Stary plik DOC należy najpierw zapisać jako DOCX. Skanu bez tekstu nie można odczytać."
   ],
   [
    "Czym to się różni od sprawdzania na mojej uczelni?",
    "Uczelnia przeszukuje również swoją zamkniętą bazę prac. Textavera pomaga Ci wcześniej znaleźć otwarte źródła, zapomniane przypisy i błędy w bibliografii."
   ],
   [
    "Czy serwis wykrywa, czy tekst napisał AI?",
    "Nie, a nikt nie potrafi robić tego wiarygodnie. Wskazujemy schematyczne zwroty i monotonny rytm, abyś mógł sam zdecydować, co zmienić."
   ]
  ]
 },
 "app": {
  "side": {
   "new": "Nowe sprawdzanie",
   "docs": "Moje dokumenty",
   "sources": "Źródła",
   "refs": "Bibliografia",
   "versions": "Historia zmian",
   "settings": "Ustawienia"
  },
  "steps": [
   "Dokument",
   "Analiza",
   "Poprawki",
   "Eksport"
  ],
  "drop": "Przeciągnij plik DOCX, PDF, ODT lub TXT albo wklej tekst",
  "pick": "Wybierz plik",
  "paste": "Wklej tekst",
  "pasteH": "Wklej tekst swojej pracy",
  "pasteGo": "Sprawdź",
  "demo": "Przykład",
  "demoN": "Przykładowy raport z przykładowymi danymi",
  "local": "plik zostaje na tym urządzeniu",
  "name": "Wklejony tekst",
  "tabs": {
   "match": "Dopasowania",
   "refs": "Bibliografia",
   "style": "Styl",
   "ver": "Zmiany"
  },
  "mob": {
   "doc": "Dokument",
   "res": "Wyniki"
  },
  "taken": "Dopasowania",
  "cited": "Z przypisem",
  "own": "Bez dopasowań",
  "sources": "Źródła",
  "note": "Samo wystąpienie podobieństwa nie dowodzi plagiatu. Sprawdź kontekst i przypis.",
  "cover": "Sprawdzono zdań: {n} z {m}",
  "coverLow": "Praca jest długa, więc sprawdzono część zdań ze wszystkich jej sekcji.",
  "down": "Niektóre źródła nie odpowiedziały: {n}. Spróbuj ponownie później.",
  "none": "W otwartych źródłach nie znaleziono żadnych dopasowań.",
  "libs": {
   "wikipedia": "Wikipedia",
   "openalex": "Artykuł naukowy",
   "europepmc": "Artykuł medyczny",
   "mine": "Twój plik",
   "demo": "Przykład"
  },
  "match": "Dopasowanie: {n}%",
  "skip": "Pomiń",
  "count": "Uwzględnij",
  "filters": "Co uwzględnić",
  "fCited": "Uwzględnij frazy z przypisem lub w cudzysłowie",
  "fShort": "Uwzględnij dopasowania krótsze niż 10 słów",
  "first": "Przed wyłączeniami: {n}%",
  "frag": "Fragment",
  "yours": "W Twoim tekście",
  "theirs": "W źródle",
  "byPhrase": "Fraza została znaleziona w pełnym tekście tej pracy. Otwórz źródło, aby zobaczyć cały fragment.",
  "open": "Otwórz źródło",
  "kinds": {
   "exact": "Dosłowne dopasowanie",
   "phrase": "Fraza pasuje",
   "cited": "Już z przypisem lub w cudzysłowie",
   "common": "Krótkie dopasowanie, być może powszechny zwrot"
  },
  "tips": {
   "exact": "Umieść frazę w cudzysłowie i dodaj przypis lub przeredaguj myśl własnymi słowami wraz z przypisem.",
   "phrase": "Sprawdź źródło. Jeśli myśl pochodzi stamtąd, dodaj przypis.",
   "cited": "Upewnij się, że przypis prowadzi do tego konkretnego źródła.",
   "common": "Jeśli jest to powszechny zwrot, zostaw go bez zmian."
  },
  "quote": "Cudzysłów i przypis",
  "reword": "Własnymi słowami",
  "keep": "Zostaw bez zmian",
  "undo": "Cofnij zmianę",
  "prev": "Wstecz",
  "next": "Dalej",
  "editH": "Edytuj zdanie",
  "editP": "Przeredaguj myśl tak, jak ją rozumiesz. Przypis do źródła jest nadal wymagany.",
  "left": "Słów pod rząd pasujących do źródła: {n}",
  "clear": "Brak długich dopasowań ze źródłem",
  "save": "Zapisz zmianę",
  "cancel": "Anuluj",
  "tapHint": "Dotknij dowolnego zdania, aby je zmienić.",
  "after": "Poprawione fragmenty nie są wliczane do procentu. Aby uzyskać dokładny wynik, sprawdź tekst ponownie.",
  "edited": "Edytowano",
  "refsNone": "W pracy nie znaleziono listy bibliograficznej. Musi ona posiadać nagłówek taki jak „Bibliografia” lub „Literatura”.",
  "refsAsk": "Sprawdzanie pozycji: {n} z {m}",
  "st": {
   "real": "Znaleziono",
   "year": "Inny rok: {y}",
   "other": "DOI prowadzi do innej pracy",
   "law": "Prawo lub norma, sprawdź samodzielnie",
   "web": "Strona internetowa, sprawdź link",
   "none": "Nie udało się potwierdzić",
   "busy": "Katalog nie odpowiedział"
  },
  "refsOk": "Znaleziono",
  "refsBad": "Do sprawdzenia",
  "cites": "Przypisy w tekście",
  "orphan": "W tekście, ale nie ma w bibliografii",
  "unused": "W bibliografii, ale nie ma w tekście",
  "twice": "Powtarzają się",
  "noYear": "Bez roku",
  "refsNote": "„Nie udało się potwierdzić” nie oznacza, że źródło nie istnieje: katalogi często nie zawierają starych książek i zbiorów.",
  "styleNone": "Tekst jest zbyt krótki.",
  "styleP": "Wskazówki dla redaktora. Ludzie też tak piszą, więc nie jest to oznaka AI.",
  "stSent": "Zdań",
  "stAvg": "Słów średnio",
  "stMark": "Z uwagami",
  "why": {
   "stamp": "Schematyczny zwrot: {x}",
   "long": "Długie zdanie: {x} słów",
   "start": "Wiele zdań zaczyna się tak samo: „{x}”",
   "even": "Kilka zdań pod rząd ma tę samą długość"
  },
  "tricksH": "Znaki, które wyglądają podejrzanie",
  "mixed": "Litery innego alfabetu wewnątrz słów: {n}",
  "hidden": "Niewidoczne znaki: {n}",
  "odd": "Ukryty lub biały tekst w pliku: {n}",
  "fix": "Przywróć normalne znaki",
  "clean": "Brak zamienionych liter lub ukrytych znaków.",
  "verNone": "Brak zmian.",
  "verN": "Zmian: {n}",
  "undoAll": "Cofnij wszystko",
  "cmp": "Porównaj z innym plikiem",
  "refTitle": "Bibliografia",
  "accessed": "data dostępu",
  "exp": "Pobierz",
  "expWord": "Word ze śledzeniem zmian",
  "expClean": "Word bez oznaczeń",
  "expPdf": "Raport: druk lub PDF",
  "expTxt": "Sam tekst",
  "lost": "Nie udało się wprowadzić {n} poprawek do oryginalnego pliku. Znajdują się one w pliku „Sam tekst”.",
  "repH": "Raport podobieństwa tekstu",
  "repList": "Znalezione fragmenty",
  "repEd": "Procenty odnoszą się do tekstu przed poprawkami.",
  "repBy": "Sprawdzono w otwartych źródłach: Wikipedia, OpenAlex, Europe PMC, Crossref.",
  "lockH": "Pełny raport",
  "lockP": "Wszystkie źródła, porównanie fragmentów, weryfikacja bibliografii, raport PDF i plik Word ze śledzeniem zmian dla tej pracy.",
  "buy": "Otwórz za {x}",
  "freeNow": "Pełny raport jest bezpłatny podczas uruchamiania serwisu.",
  "hiddenSrc": "Źródło {n}",
  "payH": "Opłać raport",
  "mail": "E-mail do zamówienia",
  "payGo": "Kontynuuj",
  "payP": "Zamówienie {id}. Otwórz Kaspi, wpisz {x} i zapłać. Następnie wróć tutaj i kliknij „Zapłaciłem”.",
  "kaspi": "Otwórz Kaspi",
  "paidB": "Zapłaciłem",
  "wait": "Sprawdzamy płatność. Raport otworzy się tutaj automatycznie; możesz zamknąć stronę i wrócić później.",
  "payErr": "Nie udało się. Spróbuj ponownie za minutę.",
  "badMail": "Sprawdź adres e-mail.",
  "read": "Odczytywanie pliku",
  "find": "Szukanie tekstów zbieżnych",
  "stop": "Zatrzymaj",
  "found": "Źródła: {n}",
  "err": {
   "old": "To stary plik DOC lub RTF. Otwórz go w programie Word i zapisz jako DOCX.",
   "scan": "Ten plik PDF nie zawiera tekstu, a jedynie obrazy stron. Wymagany jest plik tekstowy.",
   "kind": "Nie można odczytać tego pliku. Obsługiwane formaty to DOCX, ODT, PDF i TXT.",
   "zip": "Plik jest uszkodzony lub chroniony hasłem.",
   "pdf": "Nie można otworzyć pliku PDF. Może on być chroniony hasłem.",
   "short": "Wymagane jest co najmniej 40 słów.",
   "big": "Plik jest większy niż 20 MB.",
   "net": "Nie można połączyć się ze źródłami. Sprawdź połączenie i spróbuj ponownie."
  },
  "docsH": "Moje dokumenty",
  "docsP": "Przechowywane tylko w tej przeglądarce.",
  "docsNone": "Sprawdzane prace pojawią się tutaj.",
  "del": "Usuń",
  "delAll": "Usuń wszystkie dokumenty",
  "delAsk": "Czy usunąć wszystkie dokumenty z tej przeglądarki? Tej operacji nie można cofnąć.",
  "openB": "Otwórz",
  "setH": "Ustawienia sprawdzania",
  "setLang": "Język pracy",
  "auto": "Wykryj automatycznie",
  "mineH": "Moje własne źródła",
  "mineP": "Dodaj swoje wcześniejsze prace lub artykuły, aby również je porównać. Pliki pozostają w przeglądarce.",
  "mineAdd": "Dodaj plik",
  "again": "Sprawdź ponownie",
  "full": "Pełny ekran",
  "zoom": "Rozmiar tekstu"
 },
 "demo": {
  "name": "Jak inflacja zmienia rynek konsumencki",
  "wiki": "Inflacja",
  "paper": "Polityka pieniężna i ceny",
  "mine": "Moja praca semestralna z zeszłego roku",
  "wikiPost": "Mierzy się ją za pomocą indeksu cen konsumpcyjnych.",
  "t": [
   [
    "o",
    "Jak inflacja zmienia rynek konsumencki"
   ],
   [
    "w",
    "Inflacja to wzrost ogólnego poziomu cen towarów i usług w gospodarce."
   ],
   [
    "o",
    " "
   ],
   [
    "w",
    "Gdy ceny rosną, ta sama kwota pieniędzy z czasem pozwala kupić mniej towarów."
   ],
   [
    "o",
    "Porównaliśmy ceny czterdziestu produktów w trzech sklepach miejskich przez sześć miesięcy. Najszybciej zdrożały jajka i masło, a ceny zbóż prawie się nie zmieniły.\nKiedy ceny stale rosną, kupujący zmieniają swoje nawyki."
   ],
   [
    "p",
    "Polityka pieniężna pozostaje głównym instrumentem, którego państwo używa do kontrolowania cen."
   ],
   [
    "o",
    "Nasza ankieta objęła 86 osób, a dwie trzecie z nich rzadziej kupuje teraz gotowe posiłki."
   ],
   [
    "c",
    "Według Harrisa [1] wzrost cen najmocniej uderzył w produkty mleczne."
   ],
   [
    "o",
    "Podsumowując, wyższe ceny żywności najbardziej dotykają rodziny o niskich dochodach."
   ],
   [
    "m",
    "Wydatki na żywność stanowią u nich większą część budżetu niż średnia w mieście."
   ],
   [
    "o",
    "Dlatego proponujemy osobny indeks dla piętnastu najczęściej kupowanych produktów.\nLiteratura\n1. Harris, P. Food prices in large cities. Londyn, 2021."
   ]
  ]
 },
 "refs": {
  "title": "Sprawdzanie bibliografii: czy Twoje źródła naprawdę istnieją?",
  "description": "Wklej spis bibliograficzny: każda pozycja jest wyszukiwana w Crossref i OpenAlex, nieistniejące prace są wyróżniane, a DOI staje się przypisem w APA, MLA lub innym stylu.",
  "h": "Sprawdź, czy Twoje źródła są prawdziwe",
  "lead": "Teksty generowane przez AI często cytują nieistniejące prace. Wklej listę, a sprawdzimy każdy wpis w katalogach naukowych.",
  "ph": "Wklej listę bibliograficzną, jeden wpis w nowej linii",
  "go": "Sprawdź listę",
  "ex": "Użyj przykładu",
  "fmtH": "Sformatuj źródło",
  "fmtP": "Wprowadź DOI lub tytuł artykułu. Dane pochodzą z Crossref: jeśli brakuje tam tomu lub stron, nie będziemy ich zmyślać.",
  "fmtPh": "Na przykład 10.1038/nature14539",
  "fmtGo": "Znajdź",
  "copy": "Kopiuj",
  "copied": "Skopiowano",
  "none": "Nic nie znaleziono. Spróbuj podać dokładny tytuł lub DOI.",
  "docs": "Sprawdź przypisy w tekście pracy",
  "facts": [
   [
    "Znaleziono",
    "Tytuł zgadza się z wpisem w katalogu, a rok jest taki sam lub różni się o nie więcej niż jeden."
   ],
   [
    "Inny rok",
    "Praca istnieje, ale w liście podano inny rok. To częsty błąd przy kopiowaniu."
   ],
   [
    "Ten DOI prowadzi do innej pracy",
    "Numer istnieje, ale dotyczy innego artykułu. Tak wyglądają przypisy wygenerowane przez AI."
   ],
   [
    "Nie udało się potwierdzić",
    "W katalogach nie ma nic podobnego. Należy sprawdzić stare książki, skrypty i zbiory w bibliotece."
   ]
  ]
 },
 "style": {
  "title": "Sprawdzanie jasności tekstu: frazesy i długie zdania",
  "description": "Wklej tekst, aby zobaczyć frazy szablonowe, zbyt długie zdania, powtarzające się początki i zamienione litery. Bez werdyktu „napisane przez AI”.",
  "h": "Popraw klarowność tekstu",
  "lead": "Narzędzie zaznaczy puste frazy, zdania na pół strony i monotonny rytm. To Ty decydujesz, co zmienić.",
  "ph": "Wklej akapit lub rozdział",
  "go": "Przeanalizuj tekst",
  "facts": [
   [
    "Fraza szablonowa",
    "Słowa, które można usunąć bez straty sensu: „należy zauważyć”, „w dzisiejszym świecie”."
   ],
   [
    "Długie zdanie",
    "Więcej niż 38 słów. Zazwyczaj zawiera dwie myśli, które lepiej rozdzielić."
   ],
   [
    "Powtarzające się początki",
    "Cztery lub więcej zdań zaczyna się tymi samymi słowami."
   ],
   [
    "Zamienione litery",
    "Cyrliczne „a” zamiast łacińskiego sprawia, że plik wygląda podejrzanie w każdym systemie sprawdzającym. Przywracamy standardowe litery."
   ]
  ]
 },
 "compare": {
  "title": "Porównaj dwie wersje dokumentu online",
  "description": "Wgraj starą i nową wersję w formacie Word lub PDF: dodane, usunięte i zmienione fragmenty są wyświetlane słowo po słowie. Pliki zostają u Ciebie.",
  "h": "Zobacz, co zmieniło się między wersjami",
  "lead": "Wgraj dwie wersje pracy. Zmienione słowa są od razu widoczne, nawet jeśli promotor edytował bez śledzenia zmian.",
  "a": "Poprzednia wersja",
  "b": "Nowa wersja",
  "ph": "Wklej tekst lub wybierz plik",
  "go": "Porównaj",
  "same": "Bez zmian",
  "changed": "Zmienione",
  "added": "Dodano",
  "removed": "Usunięto",
  "only": "Pokaż tylko zmiany",
  "equal": "Teksty są identyczne.",
  "facts": [
   [
    "Nie trzeba śledzenia zmian",
    "Porównywany jest sam tekst, więc wystarczą pliki bez oznaczeń, nawet w różnych formatach."
   ],
   [
    "Słowo po słowie",
    "W zmienionym akapicie widać, które słowo usunięto i co napisano w jego miejsce."
   ],
   [
    "Zostaje u Ciebie",
    "Przeglądarka odczytuje obie wersje. Nie są one przesyłane na serwer."
   ]
  ]
 },
 "langs": {
  "title": "Języki sprawdzania: co naprawdę działa",
  "description": "Tabela według języków: gdzie Textavera szuka dopasowań, jak analizuje tekst i gdzie podaje wskazówki stylistyczne. Informuje też o brakach.",
  "h": "Co jest sprawdzane w każdym języku",
  "lead": "Przetłumaczone menu nie oznacza pełnego sprawdzania. Tabela pokazuje możliwości samej wyszukiwarki.",
  "col": [
   "Język",
   "Menu",
   "Wikipedia",
   "Prace naukowe",
   "Słowa lub znaki",
   "Wskazówki stylistyczne"
  ],
  "yes": "Tak",
  "no": "Nie",
  "part": "Mniej źródeł",
  "w": "Słowa",
  "s": "Znaki",
  "notH": "Niedostępne jeszcze w żadnym języku",
  "not": [
   "Odczytywanie skanowanych stron.",
   "Wykrywanie tekstów przetłumaczonych z innego języka.",
   "Wyszukiwanie sparafrazowanego tekstu: znajdujemy pasujące słowa, a nie podobny sens.",
   "Dostęp do zamkniętych baz prac studenckich."
  ]
 },
 "method": {
  "title": "Jak Textavera znajduje dopasowania i oblicza udział tekstu",
  "description": "Jakie źródła są sprawdzane, jak obliczany jest udział pasującego tekstu, co opuszcza przeglądarkę i dlaczego ten procent to nie plagiat.",
  "h": "Jak to działa",
  "secs": [
   [
    "Gdzie szukamy",
    [
     "Wikipedia w języku pracy: cały artykuł jest porównywany z Twoim tekstem.",
     "OpenAlex: katalog badań z wyszukiwaniem w pełnych tekstach i abstraktach.",
     "Europe PMC: artykuły medyczne i biologiczne, dla prac w języku angielskim.",
     "Twoje własne pliki, jeśli je dodasz."
    ]
   ],
   [
    "Co uznaje się za dopasowanie",
    [
     "Co najmniej 7 identycznych słów pod rząd. 2 fragmenty, między którymi zmieniono 1 lub 2 słowa, są liczone jako 1.",
     "Fraza występująca w ponad 40 pracach jest traktowana jako powszechny zwrot i nie jest oznaczana."
    ]
   ],
   [
    "Jak obliczany jest procent",
    [
     "Analizowany jest tekst główny bez bibliografii. Procent to udział znaków w fragmentach zbieżnych.",
     "Zbieżności w cudzysłowie oraz w zdaniach z odwołaniem są wyświetlane oddzielnie."
    ]
   ],
   [
    "Co opuszcza przeglądarkę",
    [
     "Krótkie frazy do ośmiu słów trafiają do Wikipedia, OpenAlex i Europe PMC. Pozycje z listy bibliograficznej trafiają do Crossref i OpenAlex. Usługi te widzą Twój adres internetowy, tak jak przy każdej innej wizycie.",
     "Sam plik nie jest nigdzie przesyłany."
    ]
   ],
   [
    "Czego nie obiecujemy",
    [
     "Nie gwarantujemy, że inny system pokaże taki sam wynik: każdy ma własne bazy danych.",
     "Nie pomagamy w obchodzeniu kontroli. Porada jest zawsze ta sama: odwołanie, cudzysłów lub własne słowa."
    ]
   ]
  ]
 },
 "pages": {
  "about": [
   "O serwisie",
   [
    "Textavera pomaga sprawdzić pracę przed oddaniem: dopasowania, źródła, spis literatury i przejrzystość tekstu.",
    "Serwis jest częścią Disserio. Na jego stronach nie ma reklam."
   ]
  ],
  "privacy": [
   "Prywatność",
   [
    "Pliki i teksty są przetwarzane w przeglądarce i przechowywane wyłącznie w niej. Można je usunąć w sekcji „Moje dokumenty”.",
    "Aby znaleźć dopasowania, krótkie frazy są wysyłane do Wikipedii, OpenAlex i Europe PMC, a wpisy z bibliografii do Crossref i OpenAlex. Pełna treść tekstu nie jest nikomu udostępniana.",
    "Nie wykorzystujemy Twoich prac do trenowania modeli i nie dodajemy ich do żadnej bazy danych.",
    "Jeśli zamówisz raport, przechowujemy numer zamówienia, kwotę, Twój adres e-mail oraz cyfrowy odcisk dokumentu, z którego nie można odzyskać tekstu. Adres e-mail jest usuwany po 30 dniach.",
    "Firma hostingowa Cloudflare widzi zwykłe techniczne dane wizyty, takie jak adres internetowy."
   ]
  ],
  "terms": [
   "Regulamin",
   [
    "Raport wskazuje dopasowania do otwartych źródeł dostępnych w momencie sprawdzania. Nie zastępuje on weryfikacji na uczelni lub w redakcji czasopisma i nie stanowi dowodu na obecność lub brak plagiatu.",
    "Autor odpowiada za treść pracy i decyduje o wprowadzanych zmianach.",
    "Nie przesyłaj prac innych osób bez ich zgody."
   ]
  ],
  "contact": [
   "Kontakt",
   [
    "Napisz na support@disserio.com w języku angielskim lub rosyjskim."
   ]
  ]
 }
};
