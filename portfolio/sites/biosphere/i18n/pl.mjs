// Polish. Machine translation checked by rules; made by tools/biosphere/translate.mjs.
export default {
 "nav": {
  "home": "Symulator",
  "ecosystem": "Ekosystem",
  "science": "Nauka",
  "results": "Wyniki",
  "about": "O projekcie",
  "privacy": "Prywatność",
  "contact": "Kontakt",
  "lang": "Język",
  "menu": "Menu",
  "skip": "Przejdź do treści",
  "moto": "Zachowujemy równowagę natury",
  "foot": "BioSphere to bezpłatny model lasu listownic (kelp), zbudowany na podstawie opublikowanych badań. Podwodne obrazy zostały stworzone przez AI; liczby pochodzą z modelu."
 },
 "home": {
  "title": "Symulator lasu listownic: co się dzieje bez wydr morskich",
  "description": "Usuń wydry morskie i obserwuj, jak las listownic zmienia się rok po roku. Bezpłatny interaktywny model wydr morskich, jeżowców i listownic oparty na opublikowanych badaniach.",
  "chip": "Ekosystem morski",
  "h1": "Las zależy",
  "h2": "od wydr morskich",
  "lead": "Wydry morskie jedzą jeżowce, a jeżowce jedzą listownice. Co dzieje się z podwodnym lasem, gdy jego obrońca znika?",
  "whyH": "Dlaczego to ważne?",
  "why": "Wydry morskie kontrolują populację jeżowców. Bez nich las może zmienić się w nagą skałę i nie wróci sam z siebie.",
  "more": "Dowiedz się więcej",
  "down": "Przewiń w dół",
  "tryH": "Trzy eksperymenty na początek",
  "tryT": "Każdy otwiera się w powyższym symulatorze i uruchamia natychmiast.",
  "tries": [
   [
    "Usuń wydry morskie",
    "Las trwa latami, dopóki mnożą się jeżowce. Potem ginie w ciągu kilku miesięcy."
   ],
   [
    "Przywróć jedną wydrę morską",
    "Jedna wydra morska na km² nagiej skały. Zobacz, ile lat potrzebuje las."
   ],
   [
    "Zbieraj jeżowce ręcznie",
    "Ludzie wykonują pracę wydr morskich. Las powraca, ale co jeśli przestaną?"
   ]
  ],
  "run": "Uruchom",
  "howH": "Jak czytać scenę",
  "how": [
   "Jedna wydra morska w wodzie oznacza jedną wydrę morską na km² morza.",
   "Jeden jeżowiec na skałach oznacza 40 g jeżowców na m², maksymalnie 28 jeżowców na ekranie.",
   "Roślinność rzednie, gdy udział lasu spada. Gdy las ginie, pojawia się naga skała."
  ],
  "numsH": "Dwie liczby, które decydują o wszystkim",
  "nums": [
   [
    "700 g/m²",
    "Przy takiej masie jeżowców las ginie."
   ],
   [
    "70 g/m²",
    "Tylko poniżej tej wartości las powraca. To dziesięciokrotnie mniej."
   ]
  ]
 },
 "ui": {
  "play": "Uruchom symulację",
  "pause": "Pauza",
  "settings": "Ustawienia",
  "now": "Stan obecny",
  "otters": "Wydry morskie",
  "urchins": "Jeżowce",
  "kelp": "Listownice (kelp)",
  "perKm": "na km²",
  "perM": "g na m²",
  "ofFull": "pełnego lasu",
  "control": "Sterowanie modelem",
  "gone": "Usuń wydry morskie",
  "ret": "Przywróć wydry morskie",
  "add": "Dodaj jeżowce",
  "change": "Zmień listownice",
  "year": "Rok",
  "from": "Zacznij od nowa",
  "ahead": "Przeskocz do przodu",
  "years": "lat",
  "chart": "Wydry morskie, jeżowce i listownice na przestrzeni lat",
  "scale": "Skala wykresu: 100 to {o} wydr morskich na km², {u} g jeżowców na m², pełny las.",
  "next": "Linie przerywane: prognoza bez zmian.",
  "lost": "las ginie",
  "back": "las powraca",
  "save": "Zapisz wynik",
  "saved": "Zapisano w „Wynikach”",
  "csv": "Pobierz tabelę",
  "share": "Kopiuj link",
  "copied": "Link skopiowany",
  "close": "Zamknij",
  "scene": "Podwodny las listownic: model pokazuje wpływ wydr morskich, jeżowców i kelpu",
  "set": {
   "ret": "Ile wydr przywrócić",
   "orca": "Orki jedzą wydry, udział roczny",
   "hunt": "Ludzie polują na wydry, udział roczny",
   "cull": "Ludzie zbierają jechowce, udział roczny",
   "kelp": "Aktualna ilość listownic (kelp)",
   "speed": "Prędkość, lat na sekundę",
   "add": "Ile jechowców dodać"
  },
  "ev": {
   "gone": "wydry usunięto",
   "ret": "wydry powróciły",
   "add": "dodano jechowce",
   "kelp": "listownice (kelp) się zmieniły",
   "orca": "orki",
   "hunt": "polowanie",
   "cull": "zbieranie jechowców"
  },
  "st": {
   "forest": "Las",
   "change": "Zmiana",
   "barren": "Naga skała"
  },
  "say": {
   "calm": [
    "Las zależy od wydr morskich",
    "Wydr jest wystarczająco dużo, więc jechowców jest mało: {u} g/m². Usuń wydry i zobacz, co się stanie."
   ],
   "alone": [
    "Brak wydr morskich. Las wciąż trwa",
    "Nic nie powstrzymuje jeżowców. Obecnie jest {u} g/m². Przy wartości bliskiej 700 las nie przetrwa."
   ],
   "fewer": [
    "Wydry morskie znikają",
    "Zostało {o} wydr morskich na km². Jeżowce: {u} g/m²."
   ],
   "many": [
    "Las się trzyma, ale jeżowców jest dużo",
    "Obecnie jest {u} g/m². Las ginie przy wartości około 700."
   ],
   "dying": [
    "Las ginie",
    "Jeżowce: {u} g/m². Ten proces przebiega szybko, trwa około pół roku."
   ],
   "growing": [
    "Las powraca",
    "Zostało mało jeżowców: {u} g/m². Młode listownice (kelp) mają czas, aby urosnąć."
   ],
   "bare": [
    "Jeżowce zjadły las",
    "Głodują, ale żyją: {u} g/m². Las nie powróci samoczynnie."
   ],
   "way": [
    "Droga powrotna jest daleka",
    "Las zginął przy około 700 g jeżowców na m², a powróci dopiero poniżej 70. Obecnie jest {u}."
   ]
  }
 },
 "eco": {
  "title": "Wydry morskie, jeżowce i listownice (kelp): jak działa las podwodny",
  "description": "Kto kogo zjada w lesie kelpowym, dlaczego wydry morskie go chronią i dlaczego utracony las nie odradza się sam.",
  "h": "Las z trzema graczami",
  "lead": "U wybrzeży Alaski los podwodnego lasu zależy od łańcucha trzech ogniw. Usuń górne, a dolne upadnie.",
  "who": [
   [
    "Wydra morska",
    "Nie ma grubej warstwy tłuszczu, więc grzeje się, jedząc dużo: dziennie około jednej czwartej masy ciała. Gdzie wydr jest dużo, tam jeżowców jest mało."
   ],
   [
    "Jeżowiec",
    "Zjada listownice (kelp). Gdy nikt nie poluje na jeżowce, rozmnażają się i zjadają żywe rośliny. Bez pokarmu chudną i głodują, ale potrafią przetrwać lata na nagiej skale."
   ],
   [
    "Listownice (kelp)",
    "Duże brązowe algi tworzące prawdziwy las: dają cień, schronienie i pokarm dla ryb. Listownice rosną szybko, ale młode rośliny potrzebują miejsca wolnego od jeżowców."
   ]
  ],
  "orcaH": "Co wydarzyło się na Wyspach Aleuckich",
  "orca": "W latach 1990. liczba wydr spadała tam co roku o około jedną czwartą. Badacze powiązali to z orkami, które zaczęły zjadać wydry. Jeżowce się rozmnożyły, a lasy wokół wysp ustąpiły miejsca nagiej skale.",
  "twoH": "Dwa stabilne stany",
  "two": [
   "Las listownic oraz naga skała są oba stabilne: każdy z nich utrzymuje się sam. Dlatego zmiana jest nagła, a powrót do poprzedniego stanu trwa długo.",
   "Las ginie, gdy masa jeżowców osiągnie około 700 g na m². Jednak aby go przywrócić, nie wystarczy zejść do poziomu 699 g. Masa jeżowców musi spaść poniżej około 70 g, czyli dziesięciokrotnie mniej.",
   "Ochrona żywego lasu jest więc znacznie łatwiejsza niż odtwarzanie lasu utraconego."
  ],
  "factsH": "Liczby",
  "facts": [
   [
    "Wydry morskie w równowadze z pokarmem",
    "4,2 na km²"
   ],
   [
    "Pokarm jednej wydry dziennie",
    "20–33% masy ciała"
   ],
   [
    "Utrata lasu",
    "około 6 miesięcy"
   ],
   [
    "Powrót lasu",
    "około 18 miesięcy po spadku liczby jeżowców"
   ]
  ],
  "askH": "Pytania",
  "ask": [
   [
    "Czy las może wrócić bez wydr morskich?",
    "Tak, jeśli jeżowce usunie ktoś inny, na przykład ludzie poprzez ich zbieranie. W modelu las powraca, ale żyje tylko tak długo, jak trwa zbieranie."
   ],
   [
    "Dlaczego nie przywrócić tylko kilku wydr morskich?",
    "Można to zrobić, ale trwa to dłużej. W modelu jedna wydra morska na km² potrzebuje około {few} lat, aby przywrócić las, a pełna populacja około {back}."
   ],
   [
    "Czy to dotyczy każdego morza?",
    "Nie. Progi zostały zebrane z wielu wybrzeży, a liczebność wydr morskich pochodzi z Alaski. W innych miejscach istnieją inni drapieżnicy jeżowców."
   ]
  ],
  "open": "Otwórz symulator"
 },
 "sci": {
  "title": "Jak działa model lasu listownic: równania, źródła, ograniczenia",
  "description": "Równania, każda stała wraz ze źródłem, porównanie z opublikowanymi danymi oraz szczera lista tego, czego model nie potrafi.",
  "h": "Na czym opierają się liczby",
  "lead": "Model składa się z trzech równań. Każda stała jest oznaczona jako: opublikowana, wyprowadzona, dopasowana lub przyjęta przez nas.",
  "eqH": "Równania",
  "eq": [
   "Wydry morskie: ich liczba rośnie do limitu wyznaczonego przez pokarm i spada z powodu ork oraz polowań.",
   "Jeżowce: młode osiadają na dnie, a dorosłe przybierają na wadze, dopóki istnieje las; wydry morskie i ludzie je usuwają.",
   "Listownice: rosną aż do osiągnięcia pełnego lasu i są zjadane przez jeżowce; zawsze napływa trochę zarodników."
  ],
  "step": "Obliczenia odbywają się w Twojej przeglądarce z krokiem wynoszącym pół dnia.",
  "constH": "Stałe",
  "col": [
   "Stała",
   "Wartość",
   "Status"
  ],
  "status": {
   "source": "opublikowano",
   "derived": "wywnioskowano",
   "fitted": "dopasowano",
   "assumed": "przyjęto"
  },
  "consts": {
   "collapse": "Liczba jeżowców, przy której las ginie, g/m²",
   "recover": "Liczba jeżowców, poniżej której las powraca, g/m²",
   "otterK": "Liczba wydr morskich w równowadze, na km²",
   "otterR": "Wzrost populacji wydr morskich, udział roczny",
   "orca": "Spadek w latach 1990., udział rocznie",
   "h": "Półnasycenie żerowania",
   "kelpR": "Tempo wzrostu listownic (kelp), rocznie",
   "supply": "Napływ młodych jeżowców, g/m² rocznie",
   "urchinG": "Wzrost masy jeżowców, udział roczny",
   "urchinMax": "Limit masy jeżowców, g/m²",
   "starved": "Wzrost przy braku pożywienia, udział",
   "urchinCalm": "Liczba jeżowców utrzymywana przez wydry morskie, g/m²",
   "mass": "Masa wydry morskiej, kg",
   "ration": "Dzienne pożywienie, udział masy ciała",
   "diet": "Udział jeżowców w diecie w równowadze",
   "spores": "Napływ zarodników, udział roczny"
  },
  "checkH": "Porównanie z opublikowanymi danymi",
  "checkCol": [
   "Co porównujemy",
   "Opublikowano",
   "Model",
   "Uwaga"
  ],
  "checks": [
   [
    "Zanik lasu, miesiące",
    "model dopasowano do tej wartości"
   ],
   [
    "Odzyskanie lasu, miesiące",
    "model dopasowano do tej wartości"
   ],
   [
    "Od niewielu jeżowców do nadmiernego wypasu, lata",
    "model dopasowano do tej wartości"
   ],
   [
    "Wydry morskie po dziesięciu latach spadku, %",
    "niezależna weryfikacja: zgadza się"
   ],
   [
    "Zanik lasu na Adak, lata",
    "niezależna weryfikacja: nie zgadza się"
   ]
  ],
  "adak": "Las na wyspie Adak zanikł około siedmiu lat po rozpoczęciu spadku populacji. W modelu trwa to dłużej. Pokazujemy tę rozbieżność zamiast ją ukrywać: na prawdziwej wyspie występowały lokalne warunki, których model nie uwzględnia.",
  "limH": "Czego model nie potrafi",
  "lim": [
   "To nie jest prognoza dla konkretnej zatoki. Pominięto sztormy, ciepłą wodę, ryby i inne drapieżniki.",
   "Progi są średnią dla wielu wybrzeży i gatunków jeżowców.",
   "Część źródeł została przeczytana w skrócie, a nie w pełnym tekście. Są one oznaczone na liście."
  ],
  "srcH": "Źródła",
  "read": {
   "text": "przeczytano w całości",
   "summary": "przeczytano w skrócie"
  }
 },
 "res": {
  "title": "Wyniki: pięć eksperymentów z lasem listownic (kelp)",
  "description": "Pięć gotowych eksperymentów obliczonych przez model: brak wydr morskich, obecność orków, powrót wydr morskich, zbieranie jeżowców. Porównaj je ze swoimi wynikami.",
  "h": "Co pokazują eksperymenty",
  "lead": "Pięć gotowych przebiegów tego samego modelu, każdy o długości {n} lat. Otwórz dowolny z nich w symulatorze i wprowadź zmiany.",
  "names": {
   "gone": "Wydry morskie znikają natychmiast",
   "orca": "Orki zjadają jedną czwartą wydr morskich rocznie",
   "back": "Wszystkie wydry morskie wracają na nagą skałę",
   "few": "Jedna wydra morska na km² wraca na nagą skałę",
   "cull": "Ludzie zbierają jeżowce, brak wydr morskich"
  },
  "lost": "Las ginie po {y} latach",
  "back": "Las powraca po {y} latach",
  "end": "Na koniec: {o} wydr morskich na km², {u} g jeżowców na m², listownice (kelp) {k}%",
  "open": "Otwórz symulator",
  "mineH": "Moje wyniki",
  "none": "Nic nie zostało jeszcze zapisane. Uruchom symulację i naciśnij „Zapisz wynik”.",
  "keep": "Zapisane wyniki pozostają tylko w tej przeglądarce.",
  "del": "Usuń",
  "csv": "Pobierz tabelę",
  "year": "Rok {y}",
  "sumH": "Wnioski",
  "sum": [
   "Zniszczenie następuje późno i gwałtownie: lata ciszy, a potem kilka miesięcy.",
   "Powrót zależy od tego, ile wydr morskich wróci.",
   "Zbieranie jeżowców pomaga tylko tak długo, jak jest kontynuowane."
  ]
 },
 "pages": {
  "about": [
   "O BioSphere",
   "BioSphere pokazuje, jak jeden gatunek utrzymuje cały ekosystem. Zmieniasz morze, a model oblicza skutki.",
   "Model oparto na opublikowanych badaniach. Każda stała ma źródło lub jasną informację, że została przyjęta przez nas.",
   "Podwodne obrazy zostały stworzone przez AI i służą jako ilustracje. Liczba wydr morskich, jeżowców i roślin na scenie wynika z obliczeń.",
   "Strona jest bezpłatna i nie wymaga konta. Jest częścią projektu Disserio."
  ],
  "privacy": [
   "Prywatność",
   "Strona nie posiada kont i nie pyta o imię ani e-mail.",
   "Obliczenia odbywają się w Twojej przeglądarce. Zapisane wyniki i wybrany język są przechowywane tylko na Twoim urządzeniu; możesz je usunąć w ustawieniach przeglądarki.",
   "Strony dostarcza Cloudflare i widzi dane techniczne, takie jak adres IP. Pomaga to wybrać język na podstawie kraju."
  ],
  "contact": [
   "Kontakt",
   "Znalazłeś błąd w liczbach lub tłumaczeniu? Napisz do nas, sprawdzimy i poprawimy.",
   "E-mail: info@soavtor.org"
  ]
 },
 "nf": [
  "Tę stronę zniosło z prądem",
  "Nie ma takiej strony. Las jest na swoim miejscu.",
  "Do symulatora"
 ]
};
