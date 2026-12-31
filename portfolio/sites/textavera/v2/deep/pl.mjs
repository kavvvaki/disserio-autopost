export default `
= Przykład | Przykład jest zmyślony. | Pytania
# cites | W pracy | Co pokaże sprawdzenie
„Ceny wzrosły o jedną trzecią [27].” Lista ma 25 pozycji. | Odniesienie 27 prowadzi donikąd.
Pozycja 14 jest na liście, ale żadne zdanie o niej nie wspomina. | Źródło nie jest użyte w tekście.
Pozycje 6 i 19 zaczynają się od tego samego autora i tytułu. | Źródło jest wpisane dwa razy.
? Jakie style cytowania są rozpoznawane? | Numery w nawiasach kwadratowych, także [3, s. 14] i [1, 3–5], oraz nazwisko z rokiem, np. (Smith, 2020). Przypisy dolne nie są porównywane z listą.
? Dlaczego nie znaleziono mojej bibliografii? | Potrzebuje własnego nagłówka, np. „Bibliografia”. Bez niego nie wiadomo, gdzie kończy się tekst główny.
? Czy sprawdzane jest, że źródło istnieje? | Nie, tylko zgodność tekstu z listą. Czy praca istnieje, pokaże sprawdzanie źródeł: szuka każdej pozycji w Crossref i OpenAlex.
# repeats | Pierwsze miejsce | Drugie miejsce
Rozdział 1: „Małe firmy rzadko mają osobny budżet przeznaczony na szkolenie swoich pracowników.” | Rozdział 3: „Małe firmy rzadko mają osobny budżet przeznaczony na szkolenie swoich pracowników.” Dokładne powtórzenie.
Rozdział 1: „Kierownicy niewielkich zakładów zwykle poznają nowe przepisy dzięki swojemu księgowemu.” | Zakończenie: „Kierownicy niewielkich zakładów dzięki swojemu księgowemu zwykle poznają nowe przepisy.” Prawie powtórzenie.
? Czy powtarzanie się to plagiat? | W obrębie jednej pracy nie. Czytelnik jednak to zauważa, a miejsce się marnuje. Zwykle jeden z fragmentów można zamienić na krótkie odesłanie do drugiego.
? Czy usuwać każde powtórzenie? | Nie. Definicję albo cel można powtórzyć celowo, np. we wstępie i w zakończeniu. Zobacz oba miejsca i zdecyduj.
? Czy znajdzie tę samą myśl innymi słowami? | Tylko wtedy, gdy zdania mają większość wspólnych słów. Myśl napisana całkiem od nowa nie zostanie wykryta.
# grammar | Przed | Po
Wyniki badania była porównane , ale ale różnica jest mała. | Wyniki badania były porównane, ale różnica jest mała.
Zapytaliśmy 40 nauczycieli (z trzech szkół. | Zapytaliśmy 40 nauczycieli (z trzech szkół).
? Co widać od razu, a co wymaga głębokiej analizy? | Pisownię, podwójne słowa, spacje i nawiasy przeglądarka sprawdza od razu. Zgodność form, np. „wyniki była”, znajduje głęboka analiza z modelem językowym.
? Czy dostanę plik Word z zaznaczonymi poprawkami? | Tak. Jeśli wgrasz DOCX, poprawki będą zapisane jako śledzone zmiany: w Wordzie przyjmiesz lub odrzucisz każdą z nich.
? Zaznaczono nazwisko lub termin. Co zrobić? | Dodaj słowo do swojego słownika jednym kliknięciem. W tej przeglądarce nie będzie już zaznaczane.
# short | Przed | Po
Należy zauważyć, że w przeprowadzonej ankiecie wzięło udział 86 osób, przy czym stwierdzono, że dwie trzecie z nich rzadziej kupuje gotowe dania. | Spośród 86 badanych dwie trzecie rzadziej kupuje gotowe dania.
? Czy mogę podać dokładną liczbę słów? | Nie. Tekst staje się zwykle o jedną czwartą do jednej trzeciej krótszy, a nową długość widać od razu. Jeśli to za mało, skróć wynik jeszcze raz albo usuń samodzielnie cały punkt.
? Co pozostanie bez zmian? | Odniesienia, cytaty, linki i słowa, które chcesz zachować. Nagłówki, krótkie wiersze i bibliografia zostają takie same. Akapit, który stracił odniesienie lub liczbę, nie jest przyjmowany.
? Czy nada się do streszczenia? | Jako pierwszy szkic. Sprawdź, czy jest cel, metoda i główny wynik: bez wyniku streszczenie niewiele daje czytelnikowi.
# expand | Przed | Po
Ankieta odbyła się w maju. Mało odpowiedzi: egzaminy. | Ankieta odbyła się w maju. Przyszło mało odpowiedzi, ponieważ w tym czasie trwały egzaminy.
? Czy pojawią się fakty, których nie było w moim tekście? | Model ma tego nie robić, a akapit z nową liczbą jest odrzucany. Wyjaśnienie może jednak pójść za daleko, więc czytaj je jak tekst współautora.
? Czy pomoże osiągnąć wymaganą objętość? | Rozwinie zbyt krótką myśl. Jeśli brakuje całych części, więcej słów nie pomoże: dodaj własny przykład, dane albo porównanie.
? Do jakich tekstów nadaje się najlepiej? | Do notatek, planów i opisów, w których związek między zdaniami jest na razie tylko w Twojej głowie.
# simple | Przed | Po
Lek jest przeciwwskazany u osób z niewydolnością nerek. | Nie bierz tego leku, jeśli Twoje nerki źle pracują.
Płatność winna nastąpić w terminie dziesięciu dni kalendarzowych od daty otrzymania faktury. | Zapłać w ciągu dziesięciu dni od otrzymania faktury.
? Czy sens pozostaje dokładny? | W większości tak, ale proste zdanie zawsze gubi odcienie znaczenia. W medycynie i prawie porównaj każdy akapit z oryginałem.
? Co stanie się z terminami? | Możesz wskazać słowa, które mają zostać. Zostaną litera w literę, tak samo jak odniesienia i cytaty.
? Czy to to samo co skracanie? | Nie. Prosty tekst bywa dłuższy, bo termin dostaje wyjaśnienie, a długie zdanie zmienia się w dwa.
# trans | Co zostaje bez zmian | Dlaczego
[12], (Smith, 2020) | Odniesienia muszą nadal prowadzić do listy.
„ReLU”, „Kaizen” | Terminy, które kazano pozostawić bez tłumaczenia.
10.1038/nature14539, adresy stron | Jeden zmieniony znak psuje link.
? Czy mogę przetłumaczyć cały plik Word? | Tak, otwórz plik i wybierz język. Model ma dzienny limit, więc długa praca może zająć więcej niż jeden dzień.
? Co, jeśli w tłumaczeniu zniknie liczba? | Liczby w obu tekstach są porównywane. Jeśli którejś brakuje, akapit zostaje w języku oryginału i jest oznaczony.
? Czy mogę wysłać tłumaczenie do czasopisma? | Najpierw je przeczytaj, najlepiej z kimś z danej dziedziny. Najczęstsze błędy dotyczą terminów, które mają przyjęte tłumaczenie.
# struct | W pracy | Co pokaże sprawdzenie
Po podrozdziale 2.1 jest podrozdział 2.3. | Brakuje podrozdziału 2.2.
Zakończenie zajmuje 2% tekstu. | Zakończenie jest bardzo krótkie.
Nie ma nagłówka dotyczącego metod. | Nie znaleziono części o metodach.
? Jak rozpoznawana jest część pracy? | Po nagłówku: numerze, zwykłej nazwie, np. „Wstęp” lub „Wyniki”, albo wierszu wielkimi literami. Część o nietypowej nazwie może trafić na listę brakujących.
? Jak długi powinien być wstęp? | Decydują Twoje wytyczne. W pracach powyżej 3000 słów wskazujemy wstęp dłuższy niż 15% tekstu i zakończenie krótsze niż 3%. To wskazówka, a nie reguła.
? Czy działa dla artykułu? | Tak, ale niektóre czasopisma łączą wyniki z dyskusją lub nie wymagają zakończenia. Takie uwagi możesz pominąć.
# goals | Zadanie we wstępie | W zakończeniu
Porównać tempo czytania uczniów dwóch szkół. | Znaleziono: „Tempo czytania uczniów dwóch szkół różni się o dziewięć słów na minutę.”
Przygotować porady dla rodziców. | Brak pasującego zdania. Albo nie ma odpowiedzi, albo jest napisana zupełnie innymi słowami.
? Jakich elementów wstępu szuka narzędzie? | Znaczenia tematu, celu, zadań, przedmiotu, hipotezy, metod, nowości i praktycznej przydatności. Nie każda uczelnia wymaga wszystkich.
? Dlaczego nie znaleziono moich zadań? | Są rozpoznawane jako lista po słowach takich jak „zadania badawcze” lub „cele szczegółowe”. Zapisz każde w osobnym wierszu albo oddziel średnikami.
? Odpowiedź jest, ale jej nie wykryto. Czy to źle? | Samo w sobie nie. Jeśli jednak w zakończeniu użyjesz słów zadania, komisja też szybciej znajdzie odpowiedź.
# methods | W pracy | Co pokaże sprawdzenie
Wstęp: „W badaniu wzięło udział 120 studentów.” Rozdział 3: „Zbadano 118 studentów.” | Liczby się różnią. Wyjaśnij, kto odpadł, albo popraw jedną z nich.
Nic nie powiedziano o zgodzie uczestników. | Nie znaleziono wzmianki o zgodzie ani etyce.
? Co powinna zawierać część o metodach? | Kto i ile osób brało udział, czym zebrano dane, gdzie i kiedy oraz jak je przeanalizowano. Jeśli badano ludzi, także jak wyrazili zgodę.
? Nie mam uczestników. Co z tymi uwagami? | Pomiń je. Przy tekstach, archiwach lub modelach opisz, jak i dlaczego wybrano materiał.
? Czy ocenia moją statystykę? | Nie. Widzi, czy wspomniano o analizie, a nie to, czy test pasuje do danych.
# figs | W pracy | Co pokaże sprawdzenie
Po tabeli 4 jest tabela 6. | Brakuje numeru 5.
„Zob. rysunek 9”, ale takiego rysunku nie ma. | Tekst odsyła do nieistniejącego rysunku.
Tabela 3 nie ma tytułu i nigdzie o niej nie wspomniano. | Dwie uwagi: podpis bez tytułu i brak wzmianki w tekście.
? Czy rozumie numerację według rozdziałów? | Tak. Tabela 2.1, tabela 2.2 i kolejne są liczone wewnątrz każdego rozdziału.
? Dlaczego nie zauważono mojego podpisu? | Powinien być w osobnym wierszu i zaczynać się od słowa „Tabela” lub „Rysunek” i numeru. Tekst wewnątrz obrazu nie jest tu odczytywany.
? Czy o każdej tabeli trzeba wspomnieć? | Większość wytycznych tego wymaga. Bez wzmianki czytelnik nie wie, po co jest tabela.
# terms | W pracy | Co pokaże sprawdzenie
„PKB” pojawia się na stronie 4, a wyjaśniono go na stronie 11. | Skrót wyjaśniono później, niż pojawia się po raz pierwszy.
„e-learning” 14 razy, „elearning” 3 razy. | Dwie pisownie jednego terminu.
? Jak wprowadzić skrót? | Za pierwszym razem w pełnej formie, ze skrótem w nawiasie: produkt krajowy brutto (PKB). Potem używaj tylko skrótu.
? Dlaczego niektóre skróty nie są zaznaczone? | Powszechnie znane, np. EU, UNESCO czy PDF, są pomijane. Jeśli uczelnia chce wyjaśnienia także dla nich, sprawdź je samodzielnie.
? Do czego służą częste pary słów? | Pokazują, o czym naprawdę jest praca. Jeśli słowa kluczowego tam nie ma, może nie pasuje do listy.
# norm | Ustawienie | Zestaw APA 7 / zestaw GOST 7.32-2017
Papier i marginesy | Letter, po 25,4 mm z każdej strony / A4, lewy 30, prawy 15, górny i dolny 20 mm
Czcionka | Times New Roman 12 / Times New Roman 14
Interlinia i wcięcie | 2,0 i 12,7 mm / 1,5 i 12,5 mm
? Moja uczelnia ma własne zasady. Co wtedy? | Zmień dowolną liczbę w tabeli. Ustawienia zapamięta ta przeglądarka i następny plik od razu zostanie z nimi porównany.
? Dlaczego tylko Word? | PDF zachowuje wygląd strony, ale nie jej ustawienia. Marginesy i interlinię można dokładnie odczytać tylko z pliku DOCX.
? Czy sprawdzana jest bibliografia i strona tytułowa? | Nie. Porównywane są ustawienia strony i tekstu głównego. Stronę tytułową porównaj ze wzorem swojej katedry.
# topdf | Plik | Gdzie można go zamienić
DOCX | Na komputerze i telefonie
DOC, ODT, RTF | Na komputerze
DOCX z wykresami, wzorami lub przypisami | Najlepiej na komputerze: prostsza wersja na telefon może ich nie narysować
? Czy strony będą takie jak w Wordzie? | Zwykle tak. Rzadkie czcionki są zastępowane i wtedy wiersze mogą się przesunąć. Strony widać przed pobraniem, więc je przejrzyj.
? Czy mój dokument jest wysyłany? | Nie. Przeglądarka pobiera program do zamiany i pracuje na Twoim urządzeniu. Dlatego pierwsze uruchomienie może trwać dłużej.
? Jak duży może być plik? | Do 20 MB. Jeśli jest większy, najpierw skompresuj obrazy w Wordzie.
# toword | W PDF | W pliku Word
Tabela z ramkami | Prawdziwa tabela, komórki można edytować
Lista numerowana | Lista Worda
Wzór | Wiersz tekstu, wzór trzeba wpisać od nowa
Strona jako zdjęcie | Rozpoznany tekst, który trzeba sprawdzić
? Dlaczego Word wygląda trochę inaczej? | PDF przechowuje litery w stałych punktach i nie zna akapitów. Akapity, kolumny i tabele są składane od nowa, więc możliwe są drobne przesunięcia.
? Co zrobić z PDF chronionym hasłem? | Otwórz go tam, gdzie znasz hasło, zapisz kopię bez hasła i wgraj ją.
? Chcę poprawić jedno słowo. Czy potrzebuję Worda? | Nie. Edytor PDF zmienia tekst wprost na stronie.
# ocr | Zdjęcie | Czego się spodziewać
Równe światło, strona wypełnia kadr | Mało błędów
Przekrzywiona strona, szare tło | Czytelne, przejrzyj tekst
Rozmazane zdjęcie, cień na wierszach | Dużo błędów, lepiej zrobić je ponownie
Pismo odręczne | Nieobsługiwane
? Jak dobrze sfotografować stronę? | Połóż kartkę płasko przy oknie, trzymaj telefon dokładnie nad nią i wypełnij kadr stroną. Bez lampy: na błyszczącym papierze zostawia białą plamę.
? Czy mogę dodać kilka zdjęć naraz? | Tak, do 60. Staną się stronami jednego pliku Word w kolejności, w jakiej je wybrano.
? Litery są błędne. Co zrobić? | Sprawdź język pod wynikiem. Jeśli jest zły, wybierz inny, a strona zostanie odczytana ponownie.
# count | Co jest liczone | Jak
Słowa | Wszystko między dwiema spacjami, jak w Wordzie
Strona | 1800 znaków ze spacjami
Arkusz autorski | 40 000 znaków ze spacjami
Czas czytania | 200 słów na minutę
? Dlaczego inny licznik pokazuje co innego? | Zwykle z powodu słów z łącznikiem, liczb i pojedynczych znaków. Liczymy jak Word, bo z nim porównują uczelnie.
? Czy bibliografia się liczy? | Zależy od wytycznych. Zaznacz pole, a lista z własnym nagłówkiem nie będzie liczona.
? Do czego służy lista częstych słów? | Pokazuje słowa używane zbyt często. Jeśli nie są terminami Twojego tematu, zamień je w kilku miejscach.
# gost | Zmienia się | Zostaje
Marginesy i format papieru | Twoje słowa
Czcionka, rozmiar i interlinia tekstu głównego | Grubość i miejsce nagłówków
Wcięcie i wyrównanie akapitów | Tabele i obrazy
? Czy mój plik może się zepsuć? | Oryginał pozostaje nietknięty: pobierasz nowy DOCX. Zachowaj stary, dopóki nie sprawdzisz wyniku.
? Czy nagłówki są numerowane automatycznie? | Nie. Narzędzie ustawia stronę i tekst. Numery sprawdzisz w narzędziu „Struktura pracy”.
? Czy mogę użyć zasad mojej uczelni? | Tak. Zacznij od APA 7 lub GOST 7.32-2017 i zmień różniące się liczby. Przeglądarka je zapamięta.
# merge | Pliki | Wynik
Tytuł.pdf + Praca.pdf + Załącznik.pdf | Jeden PDF, strony bez zmian
Rozdział 1.docx + Rozdział 2.docx | Jeden plik Word z wyglądem rozdziału 1
Rozdział 1.docx + Załącznik.pdf | Nie da się połączyć wprost: najpierw zamień Word na PDF
? Czy kolejność ma znaczenie? | Tak, pliki łączą się od góry do dołu. Przesuń je strzałkami, zanim klikniesz przycisk.
? Czy numeracja stron będzie ciągła? | W PDF zostają numery wydrukowane w każdym pliku. W Wordzie sprawdź numerację po połączeniu.
? Czy jest limit? | Do 20 plików i 100 MB łącznie. PDF z hasłem trzeba najpierw zapisać bez niego.
# cut | Wpisujesz | Otrzymujesz
5 | Stronę 5
1-3, 7 | Strony 1, 2, 3 i 7
10-12, 1 | Strony 10, 11, 12, a potem stronę 1
? Czy mogę wysłać tylko jeden rozdział? | Tak. Wpisz jego strony jako zakres, np. 24-41, i pobierz jako jeden plik.
? Który numer wpisać: wydrukowany czy z pliku? | Z pliku. Jeśli strona tytułowa i spis treści nie mają wydrukowanych numerów, liczenie się różni.
? Czy jakość się pogorszy? | Nie. Strony są kopiowane bez zmian i nie są ponownie kompresowane.
# pull | W PDF | W tekście
„Ekspery-” na końcu wiersza, „ment trwał” w następnym | „Eksperyment trwał”
Białe litery między wierszami | Ostrzeżenie, że plik zawiera ukryty tekst
? Dlaczego PDF nie daje tekstu? | Jego strony to prawdopodobnie obrazy. Otwórz go w narzędziu „Skan i zdjęcie na Word”, które rozpoznaje tekst.
? Czy tabele są zachowane? | Tylko ich słowa. Jeśli potrzebujesz wierszy i kolumn, użyj „PDF do Word”.
? Do czego przyda się czysty tekst? | Do tłumaczenia, notatek i wyszukiwania albo gdy strona przyjmuje tylko zwykły tekst.
`;
