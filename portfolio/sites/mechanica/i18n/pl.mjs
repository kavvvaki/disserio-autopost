// Polish. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Mechanizm różnicowy",
  "lines": [
   "Lewe koło",
   "Prawe koło"
  ],
  "turn": "Kąt wału napędowego",
  "name": "Mechanizm różnicowy",
  "title": "Jak działa mechanizm różnicowy: interaktywny model 3D",
  "description": "Przejedź mostem przez zakręt, postaw jedno koło na lodzie i zablokuj mechanizm różnicowy. Obserwuj zmiany prędkości obrotowej, momentu obrotowego i trakcji każdego koła.",
  "lead": "W zakręcie koło zewnętrzne pokonuje dłuższą drogę niż wewnętrzne. Mechanizm różnicowy pozwala im obracać się z różnymi prędkościami, zapewniając napęd na oba koła.",
  "strokes": [
   [
    "Otwarty",
    "Koła mogą obracać się z różnymi prędkościami, ale moment obrotowy na obu jest zawsze taki sam."
   ],
   [
    "Zablokowany",
    "Oba koła obracają się jak jedno. Koło o większej przyczepności może przejąć prawie cały moment obrotowy."
   ]
  ],
  "groups": [
   [
    "Przekładnia główna",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Mechanizm różnicowy",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Most",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Zęby",
  "spin": "Prędkość obrotowa",
  "leftW": "Lewe koło",
  "rightW": "Prawe koło",
  "final": "Przełożenie przekładni głównej",
  "track": "Rozstaw kół",
  "k": {
   "turn": "Promień skrętu",
   "left": "Przyczepność, lewe koło",
   "right": "Przyczepność, prawe koło",
   "torque": "Moment na wale",
   "speed": "Prędkość samochodu",
   "lock": "Mechanizm różnicowy"
  },
  "r": {
   "pull": "Siła ciągu osi, N",
   "tr": "Moment, prawe koło, N·m",
   "tl": "Moment, lewe koło, N·m",
   "nl": "Lewe koło, obr./min",
   "nr": "Prawe koło, obr./min",
   "cage": "Obudowa mechanizmu różnicowego, obr./min",
   "spider": "Satelity na osi, obr./min",
   "hill": "Nachylenie dla auta 1600 kg, %",
   "used": "Moment przekazywany na drogę, %",
   "scrub": "Skręcanie między kołami, N·m"
  },
  "shareH": "Które koło otrzymuje moc",
  "energy": {
   "left": "Lewemu",
   "right": "Prawemu"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "obr./min",
   "turns": "obroty",
   "straight": "prosto"
  },
  "warn": {
   "spin": "Jedno koło się buksuje. Drugie nie otrzymuje więcej momentu niż buksujące, więc auto prawie nie jedzie.",
   "both": "Oba koła się buksują: moment jest większy niż przyczepność drogi.",
   "wind": "Zablokowanie w zakręcie: koła nie mogą obracać się z różną prędkością, więc opony ślizgają się, a oś się skręca."
  },
  "strokesH": "Wolny i zablokowany",
  "parts": {
   "pinion": [
    "Koło napędowe",
    "Przekazuje obrót wału napędowego na most i zmienia kierunek o 90°.",
    "W razie awarii: zużyte koło napędowe wyje pod obciążeniem, a następnie traci zęby."
   ],
   "crown": [
    "Koło koronne",
    "Ma prawie cztery razy więcej zębów niż koło napędowe, więc obraca się wolniej, ale z większym momentem obrotowym.",
    "W razie awarii: most stuka raz na obrót i następuje utrata napędu."
   ],
   "cage": [
    "Obudowa mechanizmu różnicowego",
    "Jest przykręcona do koła koronnego i obraca satelity.",
    "W razie awarii: koła zębate tracą osiowość i ulegają zniszczeniu."
   ],
   "spiders": [
    "Satelity",
    "Na prostej drodze nie obracają się wokół własnej osi. W zakręcie toczą się: jedno koło spowalnia, a drugie przyspiesza.",
    "W razie awarii: po długiej prokrętkach bez oleju mogą zatarć się na osi."
   ],
   "sides": [
    "Koła ślizgowe",
    "Po jednym na każde koło. Oba stykają się z tymi samymi małymi satelitami, więc oba otrzymują taki sam moment obrotowy.",
    "Jeśli jedno zawiedzie: żadne koło nie jest napędzane."
   ],
   "shafts": [
    "Półosie",
    "Przekazują moment obrotowy od kół ślizgowych do kół.",
    "Jeśli jedna pęknie: mechanizm różnicowy o otwartej konstrukcji przestaje napędzać oba koła."
   ],
   "wheels": [
    "Koła",
    "Białe kropki pokazują, o ile obróciło się każde koło.",
    "Jeśli opony mają różne rozmiary: satelity obracają się cały czas i ulegają zużyciu."
   ],
   "housing": [
    "Obudowa mostu",
    "Trzyma koła zębate na miejscu, zatrzymuje olej i przenosi ciężar samochodu.",
    "Jeśli zawiedzie: olej wycieka przez uszczelniacze i koła zębate pracują na sucho."
   ]
  },
  "tries": [
   [
    "Wjedź w ostry zakręt",
    "Ustaw promień na 5 m. Zewnętrzne koło obraca się o 35 % szybciej niż wewnętrzne, a moment obrotowy pozostaje taki sam."
   ],
   [
    "Postaw koło na lodzie",
    "Zmniejsz przyczepność lewego koła do 0,05. Prawe koło stoi na suchej drodze, a mimo to ciąg spada do 400 N."
   ],
   [
    "Zablokuj",
    "Ten sam lód na prostej, ale z blokadą. Suche koło przejmuje moment obrotowy i ciąg wraca do 1804 N."
   ],
   [
    "Zablokuj w zakręcie",
    "Teraz blokada szkodzi: opony muszą się ślizgać, a koła działają przeciwko sobie."
   ]
  ],
  "modelText": [
   "Prędkości są dokładne: wynikają z liczby zębów, promienia skrętu i 1,5 m rozstawu kół. Zęby to prawdziwe koła stożkowe.",
   "Moment obrotowy jest uproszczony. Otwarty mechanizm różnicowy dzieli go po równo, a granicę wyznacza koło o mniejszej przyczepności. Na każde koło przypada 4000 N, a promień koła wynosi 0,31 m.",
   "Szybkość obrotów koła w poślizgu jest pokazana umownie. Nie uwzględniono tarcia w kołach zębatych, poślizgu opon i przenoszenia masy w zakręcie. Skręcenie przy blokadzie oszacowano na podstawie przyczepności słabszej opony.",
   "Prawdziwe mechanizmy różnicowe o ograniczonym poślizgu pracują pomiędzy tymi dwoma stanami."
  ]
 },
 "brake": {
  "short": "Hamulec",
  "step": "Krok",
  "lines": [
   "Prędkość",
   "Temperatura tarczy"
  ],
  "turn": "Moment hamowania",
  "name": "Hamulec tarczowy",
  "title": "Jak działa hamulec tarczowy: interaktywny model 3D",
  "description": "Zatrzymaj samochód z dowolnej prędkości, aby zobaczyć, gdzie trafia energia. Zmieniaj ciśnienie, rozmiar tarczy i tłoka, powtarzaj hamowanie i obserwuj, jak siła hamowania spada.",
  "lead": "Hamulec zamienia ruch w ciepło. Naciśnij pedał, a w ciągu kilku sekund tarcza przyjmie całą energię, którą silnik przekazał samochodowi.",
  "strokes": [
   [
    "Pierwsza trzecia",
    "Teraz mija ponad połowa energii, ponieważ energia rośnie wraz z kwadratem prędkości."
   ],
   [
    "Druga trzecia",
    "Samochód jedzie wolniej, więc tarcza mniej się nagrzewa."
   ],
   [
    "Ostatnia trzecia",
    "Pozostała około jedna dziesiąta energii."
   ]
  ],
  "groups": [
   [
    "Obroty wraz z kołem",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Ściska",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Trzyma",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Temperatura powierzchni",
  "thick": "Grubość",
  "muN": "Najmniejsze tarcie",
  "clampN": "Siła docisku",
  "press": "Ciśnienie",
  "mass": "Obciążenie tego koła",
  "k": {
   "speed": "Prędkość",
   "bar": "Ciśnienie hamulca",
   "disc": "Średnica tarczy",
   "bore": "Średnica tłoka",
   "stops": "Hamowań pod rząd"
  },
  "r": {
   "dist": "Droga hamowania, m",
   "peak": "Najgorętsze miejsce, °C",
   "time": "Czas, s",
   "decel": "Średnie opóźnienie, g",
   "clamp": "Siła docisku, kN",
   "torque": "Moment hamowania, N·m",
   "power": "Moc na początku, kW",
   "heat": "Ciepło z jednego hamowania, kJ",
   "bulk": "Tarcza po hamowaniu, °C",
   "mu": "Najmniejsze tarcie klocków"
  },
  "shareH": "Gdy ucieka energia",
  "energy": {
   "first": "Pierwsza trzecia",
   "second": "Druga trzecia",
   "third": "Ostatnia trzecia"
  },
  "u": {
   "kmh": "km/h",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Samochód nie zatrzymuje się w ciągu 90 sekund.",
   "fade": "Fade: klocki są zbyt gorące i mają mniejszą przyczepność. Pedał jest wciśnięty tak samo, ale droga hamowania rośnie.",
   "slip": "Opona jest na granicy. Większe ciśnienie nie skróci hamowania; tutaj zadziałałby system ABS."
  },
  "strokesH": "Jedno hamowanie w trzech częściach",
  "parts": {
   "disc": [
    "Tarcza hamulcowa",
    "Obroty wraz z kołem i odprowadzanie ciepła. Kanały między dwiema połowami tłoczą powietrze.",
    "W razie awarii: przegrzana tarcza wygina się, a pedał drży."
   ],
   "pads": [
    "Klocki hamulcowe",
    "Dwa bloki ściskają tarczę z obu stron. Ich tarcie generuje moment hamowania.",
    "W razie zużycia: metal trze o metal i niszczy tarczę."
   ],
   "piston": [
    "Tłok",
    "Płyn wypycha go, a on dociska wewnętrzny klocek do tarczy.",
    "W razie zatarcia: klocek trze stale, co powoduje przegrzanie tarczy."
   ],
   "caliper": [
    "Zacisk pływający",
    "Gdy tłok pcha w jedną stronę, zacisk przesuwa się w drugą i dociąga zewnętrzny klocek.",
    "W razie zablokowania: działa tylko jeden klocek i szybko się zużywa."
   ],
   "bracket": [
    "Uchwyt i trzpienie",
    "Mocuje zacisk do osi i pozwala mu przesuwać się na dwóch trzpieniach.",
    "W razie rdzy na trzpieniach: zacisk nie może ustawić się równo względem tarczy."
   ],
   "line": [
    "Przewód hamulcowy",
    "Przenosi ciśnienie z pedału. Płyn jest prawie nieściśliwy, więc siła działa natychmiast.",
    "W razie dostania się powietrza lub pary: pedał zapada się, a hamulec nie działa."
   ],
   "hub": [
    "Piasta",
    "Łączy tarczę, koło i łożysko.",
    "Jeśli łożysko się zużyje: koło huczy, a tarcza bije."
   ]
  },
  "tries": [
   [
    "Podwój prędkość",
    "Hamuj ze 200 km/h zamiast 100. Droga jest około cztery razy dłuższa: 268 m zamiast 64 m."
   ],
   [
    "Przegrzej hamulce",
    "Dziesięć hamowań pod rząd. Tarcza przekracza 550 °C, a ostatnie hamowanie jest prawie o 50 % dłuższe niż pierwsze."
   ],
   [
    "Naciśnij mocniej",
    "Przy 120 bar opona osiąga swój limit. Droga wynosi 41 m, a przy 100 bar jest taka sama."
   ],
   [
    "Zamontuj większą tarczę",
    "Te same dziesięć hamowań z tarczą 360 mm. Ma większą masę i dłuższy ramię: 54 m zamiast 95 m."
   ]
  ],
  "modelText": [
   "Siła zacisku jest dokładna: ciśnienie razy powierzchnię tłoka. Zewnętrzny klocek jest dociskany z tą samą siłą.",
   "Hamowanie jest obliczane małymi krokami: prędkość, droga i ciepło oddawane do tarczy. Na koło przypada 400 kg, przyczepność opony wynosi 0,95, a całe ciepło trafia do tarczy.",
   "Tarcie klocków wynosi 0,40 do 350 °C, a następnie spada dwukrotnie do 650 °C. To typowy wykres, a nie konkretny produkt. Prawdziwe klocki znacznie się różnią.",
   "Tarcza jest z żeliwa szarego. Temperatura powierzchni jest obliczana według wzoru na strumień ciepła w grubym ciele, więc jest to szacunek. Nie uwzględniono gorących punktów, prędkości powietrza i przenoszenia masy na przód."
  ]
 },
 "pump": {
  "short": "Pompa",
  "lines": [
   "Wydajność",
   "Średnia"
  ],
  "turn": "Kąt koła napędowego",
  "name": "Pompa zębata",
  "title": "Jak działa pompa zębata: interaktywny model 3D",
  "description": "Śledź przepływ oleju wokół kół i zobacz, dlaczego nie cofa się. Zmieniaj ciśnienie, prędkość, luz i lepkość oleju, aby sprawdzić wydajność i sprawność.",
  "lead": "Dwa koła zębate transportują olej po zewnętrznej stronie, a w miejscu, gdzie się stykają, blokują drogę powrotną. Takie pompy zasilają olej w silnikach, koparkach i prasach.",
  "strokes": [
   [
    "Wypychanie",
    "Ząb wchodzi w zagłębienie i wypycha olej do wylotu."
   ],
   [
    "Napełnianie",
    "Zęby się rozchodzą, przestrzeń rośnie i olej wpływa przez wlot."
   ],
   [
    "Przenoszenie w górę",
    "Ścianka zamyka zagłębienie. Olej przemieszcza się wraz z kołem zębatym."
   ],
   [
    "Doprowadzenie do wylotu",
    "Zagłębienie dociera do wylotu i napotyka wysokie ciśnienie."
   ]
  ],
  "groups": [
   [
    "Koła zębate",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Obudowa",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Oparcia",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Zęby",
  "dia": "Średnica zewnętrzna",
  "load": "Obciążenie koła zębatego",
  "module": "Moduł zęba",
  "k": {
   "bar": "Ciśnienie",
   "rpm": "Obroty",
   "gap": "Luz międzyzębny",
   "oil": "Lepkość oleju",
   "z": "Zęby",
   "width": "Szerokość kół zębatych"
  },
  "r": {
   "real": "Wydajność, l/min",
   "eff": "Sprawność, %",
   "V": "Pojemność skokowa, cm³ na obrót",
   "leak": "Wyciek zwrotny, l/min",
   "ev": "Sprawność objętościowa, %",
   "torque": "Moment obrotowy na wale, N·m",
   "pin": "Moc wejściowa, kW",
   "out": "Moc hydrauliczna, kW",
   "ripple": "Pulsacja wydatku, %",
   "speed": "Prędkość wierzchołków zębów, m/s",
   "force": "Siła boczna na kole zębatym, kN"
  },
  "shareH": "Gdzie ucieka moc",
  "energy": {
   "oil": "Do oleju",
   "leak": "Wycieki",
   "drag": "Tarcie"
  },
  "u": {
   "bar": "bar",
   "rpm": "obr/min",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Nic nie wypływa: cały olej ucieka z powrotem przez szczeliny.",
   "fill": "Zbyt szybko: szczeliny mogą nie napełnić się na czas i pompa zaczyna kawitować.",
   "worn": "Z powrotem ucieka około jednej trzeciej oleju lub więcej. Tak zachowuje się zużyta pompa."
  },
  "strokesH": "Droga jednej wnęki",
  "parts": {
   "drive": [
    "Koło napędzające",
    "Napędza je silnik, a ono napędza drugie koło.",
    "Jeśli ulegnie awarii: zarysowane brudem zęby pozwalają olejowi cofać się."
   ],
   "driven": [
    "Koło napędzane",
    "Kręci się w przeciwnym kierunku i przenosi swoją połowę oleju.",
    "Jeśli się zablokuje: wał pęka lub napęd staje."
   ],
   "body": [
    "Korpus",
    "Ściana prawie dotyka zębów i zamyka olej w wnękach.",
    "Jeśli się zużyje: ciśnienie dociska koła do wlotu i skrobią one ścianę."
   ],
   "cover": [
    "Pokrywa",
    "Zamyka końce kół zębatych. Luz tutaj jest tak samo ważny jak na wierzchołkach.",
    "Jeśli się wygnie: olej wycieka bokiem przez czoła kół."
   ],
   "bushes": [
    "Łożyska",
    "Przejmują siłę boczną, ponieważ ciśnienie dociska oba koła w stronę wlotu.",
    "Jeśli się zużyją: koła przesuwają się poza oś i uszkadzają korpus."
   ],
   "seal": [
    "Uszczelniacz wału",
    "Zapobiega wyciekowi oleju w miejscu, gdzie wał wychodzi z pokrywy.",
    "Jeśli ulegnie awarii: pompa kapie lub zasysa powietrze."
   ],
   "ports": [
    "Wlot i wylot",
    "Niebieski to olej z baku, pomarańczowy to olej pod ciśnieniem.",
    "Jeśli wlot jest zbyt wąski: pompa wyje, a metal ulega wżerom."
   ]
  },
  "tries": [
   [
    "Zużyj pompę",
    "Zwiększ luz na wierzchołkach z 25 do 80 µm. Wyciek rośnie wraz z sześcianem luzu: 33 razy."
   ],
   [
    "Podgrzej olej",
    "Gorący olej jest rzadki. Przy 10 mPa·s i 50 µm pompa traci prawie jedną trzecią wydatku."
   ],
   [
    "Zastosuj mniej zębów",
    "Dziewięć zębów zamiast dwunastu: wydatek bardziej pulsuje, 23 % zamiast 18 %."
   ],
   [
    "Kręć powoli",
    "Przy 200 obr/min i luzie 60 µm wszystko ucieka z powrotem i nic nie wypływa."
   ]
  ],
  "modelText": [
   "Geometria i pojemność skokowa są dokładne dla prawdziwych zębów ewolwentowych: moduł 3 mm, kąt zaryglowania 20°. Pulsacja wynika z ruchu punktu styku zębów.",
   "Wyciek to przepływ laminarny przez wąską szczelinę na wierzchołkach zębów i na czołach kół. Rośnie on wraz z sześcianem luzu i maleje wraz z lepkością.",
   "Tarcie: ścinanie oleju w szczelinach plus 3,5% momentu ciśnienia. Rzeczywiste pompy tracą więcej na łożyskach i uszczelniaczach.",
   "Żółta szczelina jest zaznaczona tylko po to, aby łatwo ją było śledzić. Prędkość graniczna 9 m/s to uproszczenie."
  ]
 },
 "motor": {
  "short": "Silnik elektryczny",
  "best": "Szczyt {v} przy {n} obr./min",
  "lines": [
   "Faza A",
   "Faza B",
   "Faza C"
  ],
  "turn": "Kąt rotora",
  "name": "Silnik elektryczny",
  "title": "Jak działa bezszczotkowy silnik elektryczny: interaktywny model 3D",
  "description": "Zobacz, jak prąd płynie przez uzwojenia i ciągnie magnesy. Zmieniaj napięcie, natężenie, liczbę zwojów i biegunów, obserwując moment obrotowy, prędkość i ciepło.",
  "lead": "Trzy grupy uzwojeń przełączają się naprzemiennie, a magnesy podążają za nimi. Takie silniki napędzają samochody elektryczne, hulajnogi, drony i narzędzia.",
  "strokes": [
   [
    "Faza A wyprzedza",
    "Przez uzwojenia A płynie najsilniejszy prąd, co zapewnia największą siłę ciągu."
   ],
   [
    "Faza B wyprzedza",
    "Prąd przesunął się do uzwojeń B, a pole magnetyczne obróciło się wraz z nim."
   ],
   [
    "Faza C wyprzedza",
    "Przejmują uzwojenia C. Następnie znów przychodzi kolej na fazę A."
   ]
  ],
  "groups": [
   [
    "Stoi",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Obroty",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Między nimi",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnesy",
  "field": "Pole w szczelinie",
  "heat": "Nagrzewanie",
  "temp": "Temperatura",
  "slots": "Zęby stojana",
  "kt": "Moment obrotowy na amper",
  "length": "Długość rdzenia",
  "k": {
   "rpm": "Prędkość obrotowa",
   "amp": "Prąd",
   "volt": "Napięcie zasilania",
   "turns": "Liczba zwojów w cewce",
   "poles": "Magnesy"
  },
  "r": {
   "torque": "Moment obrotowy, N·m",
   "out": "Moc, kW",
   "eff": "Sprawność, %",
   "i": "Płynący prąd, A",
   "emf": "Napięcie przeciwwskazujące, V",
   "room": "Dostępne napięcie, V",
   "free": "Maksymalne obroty, obr./min",
   "copper": "Straty w miedzi, W",
   "iron": "Straty w żelazie, W",
   "temp": "Temperatura uzwojenia, °C",
   "freq": "Częstotliwość prądu, Hz"
  },
  "shareH": "Gdzie ucieka moc",
  "energy": {
   "work": "Na wał",
   "copper": "Miedź",
   "iron": "Stal i łożyska"
  },
  "u": {
   "rpm": "obr./min",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Przegrzanie: przy długotrwałej pracy uzwojenie przekroczy 155 °C. Izolacja ulegnie spaleniu.",
   "fast": "Brak momentu: przy tej prędkości magnesy generują napięcie równe napięciu zasilania, więc prąd nie płynie.",
   "weak": "Przy tej prędkości napięcia jest zbyt mało, aby uzyskać pełny prąd."
  },
  "strokesH": "Prąd płynie w obiegu",
  "parts": {
   "stator": [
    "Rdzeń stojana",
    "Cienkie stalowe blachy z dwunastoma zębami. Przewodzą pole magnetyczne do rotora.",
    "Jeśli blachy się stykają, prądy błądzące nagrzewają stal."
   ],
   "coils": [
    "Uzwojenia",
    "Prąd zamienia każdy ząb w magnes. Kolory pomarańczowy i niebieski pokazują dwa kierunki.",
    "Jeśli izolacja się spali: nastąpi zwarcie zwojów i silnik stanie."
   ],
   "magnets": [
    "Magnesy",
    "Bieguny północne i południowe naprzemiennie się zmieniają. Cewki jedne przyciągają, a inne odpychają.",
    "Jeśli się przegrzeją: trwale stracą siłę."
   ],
   "rotor": [
    "Rdzeń rotora",
    "Trzyma magnesy i zamyka obwód pola. Otwory sprawiają, że jest lżejszy.",
    "Jeśli magnes się poluzuje: będzie ocierać o stojan."
   ],
   "shaft": [
    "Wał",
    "Przekazuje moment obrotowy na zewnątrz. Szpica zapobiega poślizgowi koła pasowego.",
    "Jeśli się wygnie: wąski szczelinowy odstęp zamknie się z jednej strony."
   ],
   "bearings": [
    "Łożyska",
    "Trzymają rotor dokładnie pośrodku, w milimetrze od zębów.",
    "Jeśli się zużyją: silnik buczy, a następnie rotor dotyka stojana."
   ],
   "housing": [
    "Obudowa",
    "Żebra oddają ciepło do powietrza.",
    "Jeśli pokryje się brudem: silnik przegrzeje się przy normalnym obciążeniu."
   ],
   "cover": [
    "Przednia pokrywa",
    "Trzyma przednie łożysko i osłania uzwojenia.",
    "Jeśli się poluzuje: rotor będzie pracował poza osią środkową."
   ]
  },
  "tries": [
   [
    "Znajdź maksymalną prędkość obrotową",
    "Ustaw 3500 obr./min. Magnesy wytwarzają większe napięcie niż zasilanie, przez co moment obrotowy zanika."
   ],
   [
    "Nawiń mniej zwojów",
    "Sześć zwojów zamiast dwunastu: silnik osiąga 5000 obr./min, ale daje połowę momentu na amper."
   ],
   [
    "Przeciąż go",
    "Trzykrotnie większy prąd daje trzykrotnie większy moment i prawie dziewięciokrotnie większe ciepło w miedzi."
   ],
   [
    "Zmniejsz napięcie dwukrotnie",
    "Przy 24 V silnik ma taką samą siłę, ale jego maksymalna prędkość jest o połowę niższa."
   ]
  ],
  "modelText": [
   "Prąd, częstotliwość i kolejność cewek są idealne dla napędu, który utrzymuje prąd w synchronizacji z rotorem.",
   "Moment obrotowy pochodzi z pola w szczelinie (0,85 T), długości drutu i współczynnika uzwojenia: 0,866 przy 8 magnesach, 0,933 przy 10 i 14.",
   "Straty w miedzi wynikają z rezystancji ciepłego drutu. Straty w stali i temperatura są szacunkowe: 0,9 °C na wat po długiej pracy.",
   "Nie uwzględniono tętnień momentu obrotowego, osłabienia magnesów pod wpływem ciepła oraz pracy powyżej maksymalnej prędkości poprzez osłabienie pola."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mechanizmy",
  "practice": "Ćwiczenia",
  "workshop": "Warsztat przekładni",
  "sheets": "Karty pracy",
  "experiments": "Eksperymenty",
  "saved": "Moje eksperymenty",
  "glossary": "Słownik",
  "method": "Jak liczymy",
  "pricing": "Plany"
 },
 "cat": {
  "title": "Mechanizmy 3D: silnik, przekładnie, hamulec, pompa, silnik elektryczny",
  "description": "Działające modele 3D sześciu mechanizmów i lista wszystkich ich części. Otwórz dowolny w laboratorium, rozbierz go i zmień jego wymiary.",
  "lead": "Każdy model działa, daje się rozebrać i modyfikować.",
  "find": "Znajdź mechanizm lub część",
  "parts": "Wszystkie części",
  "none": "Nic nie znaleziono. Spróbuj innego słowa.",
  "more": "Opis"
 },
 "exp": {
  "title": "Eksperymenty z mechanizmami",
  "description": "Gotowe eksperymenty: postaw koło na lodzie, przegrzej hamulec, zużyj pompę, zepsuj silnik. Każdy otwiera się w laboratorium z gotową konfiguracją.",
  "lead": "Jedno kliknięcie ustawia wszystko. Potem możesz zmieniać co chcesz."
 },
 "prac": {
  "title": "Praktyka: czy znasz części?",
  "description": "Dziesięć szybkich pytań o części silnika, skrzyni biegów, mechanizmu różnicowego, hamulca, pompy i silnika elektrycznego. Odpowiedzi są sprawdzane natychmiast.",
  "lead": "Dziesięć pytań. Nazwij część na podstawie obrazka lub jej działania.",
  "start": "Start",
  "which": "Co to za część?",
  "does": "Co robi ta część?",
  "right": "Poprawnie",
  "wrong": "Nie, to jest: {x}",
  "next": "Dalej",
  "of": "Pytanie {a} z {b}",
  "score": "{a} z {b}",
  "again": "Spróbuj ponownie",
  "best": "Najlepszy wynik: {a} z {b}",
  "review": "Warto obejrzeć jeszcze raz",
  "all": "Wszystkie mechanizmy"
 },
 "saved": {
  "title": "Moje eksperymenty",
  "description": "Eksperymenty zapisane w laboratorium.",
  "lead": "Są przechowywane tylko w tej przeglądarce. Aby otworzyć eksperyment gdzie indziej, skopiuj jego link.",
  "empty": "Tu jeszcze nic nie ma. Zmień coś w laboratorium i naciśnij Zapisz.",
  "open": "Otwórz",
  "copy": "Kopiuj link"
 },
 "gl": {
  "title": "Słownik mechanizmów",
  "description": "Krótkie wyjaśnienia terminów użytych w modelach: moment obrotowy, przełożenie, moduł, stopień sprężania, fading hamulców, pojemność skokowa i inne.",
  "lead": "Każde słowo opisane w jednym lub dwóch zdaniach.",
  "terms": [
   [
    "Luz międzyzębny",
    "Mała szczelina między zazębionymi zębami. Bez niej koła zębate mogą się zablokować podczas nagrzewania."
   ],
   [
    "Fading hamulców",
    "Utrata siły hamowania, gdy klocki stają się zbyt gorące."
   ],
   [
    "Kawitacja",
    "Pęcherzyki powstające tam, gdzie ciśnienie cieczy spada zbyt nisko. Podczas zapadania się wyrywają metal."
   ],
   [
    "Stopień sprężania",
    "Ile razy objętość nad tłokiem zmniejsza się od dolnego do górnego punktu."
   ],
   [
    "Współczynnik zazębienia",
    "Ile par zębów średnio pracuje jednocześnie. Musi być ich więcej niż jedna, inaczej napęd będzie szarpał."
   ],
   [
    "Pojemność skokowa",
    "Objętość, jaką pompa lub silnik przemieszcza w jednym pełnym cyklu."
   ],
   [
    "Sprawność",
    "Część dostarczonej energii, która zostaje zamieniona na pracę użyteczną."
   ],
   [
    "Współczynnik tarcia",
    "Jak duże jest tarcie w stosunku do siły dociskającej dwie powierzchnie."
   ],
   [
    "Przełożenie",
    "Ile razy wejście obraca się na jeden obrót wyjścia."
   ],
   [
    "Ewolwenta",
    "Krzywa, po której opisany jest ząb koła zębatego. Dzięki niej przekładnia pracuje płynnie, nawet jeśli wały są ustawione nieco za daleko."
   ],
   [
    "Moduł",
    "Rozmiar zęba: średnica dzienna podzielona przez liczbę zębów. Koła zębate zazębiają się tylko wtedy, gdy mają takie same moduły."
   ],
   [
    "Koło dzienne",
    "Wyobrażone koło, po którym dwa koła zębate toczą się bez poślizgu."
   ],
   [
    "Moc",
    "Praca wykonana w ciągu sekundy. Przy obrocie jest to moment obrotowy pomnożony przez prędkość."
   ],
   [
    "Kąt z beenienia",
    "Kąt, pod którym jeden ząb naciska na drugi. Zazwyczaj wynosi 20 stopni."
   ],
   [
    "Skok tłoka",
    "Droga tłoka od jednego końca do drugiego."
   ],
   [
    "Moment obrotowy",
    "Siła obrotowa: siła pomnożona przez długość ramienia."
   ],
   [
    "Podcięcie zęba",
    "Zwężenie podstawy zęba w kołach o małej liczbie zębów. Powstaje przez narzędzie skrawające."
   ],
   [
    "Lepkość",
    "Miara gęstości cieczy. Gorący olej jest rzadszy niż zimny olej."
   ]
  ]
 },
 "meth": {
  "title": "Jak oblicza to Mechanica",
  "description": "Co w naszych modelach jest dokładne, co uproszczone, a co pominięte dla każdego mechanizmu.",
  "lead": "Każda liczba posiada jedną z trzech etykiet. Poniżej wyjaśniono ich znaczenie."
 },
 "ws": {
  "title": "Generator kół zębatych: pliki STL, DXF i SVG",
  "description": "Zaprojektuj parę kół zębatych, koło pierścieniowe lub zestaw planetarny, sprawdź zazębienie i pobierz pliki do druku 3D, cięcia laserem lub CAD.",
  "h1": "Warsztat kół zębatych",
  "lead": "Ustaw wymiary, obserwuj zazębienie kół i pobierz pliki do drukarki 3D, lasera lub CAD.",
  "kinds": [
   "Dwa koła zębate",
   "Koło zębate w pierścieniu",
   "Zestaw planetarny"
  ],
  "k": {
   "m": "Moduł, mm",
   "z1": "Liczba zębów, pierwsze koło",
   "z2": "Liczba zębów, drugie koło",
   "zs": "Liczba zębów, koło słoneczne",
   "zp": "Liczba zębów, satelita",
   "zr": "Liczba zębów, koło pierścieniowe",
   "n": "Liczba satelitów",
   "angle": "Kąt zaryglowania",
   "width": "Grubość, mm",
   "shape": "Otwór na wał",
   "hole": "Rozmiar otworu, mm",
   "play": "Luz do druku, mm"
  },
  "shapes": [
   "Okrągłe",
   "Kształt litery D",
   "Sześciokąt"
  ],
  "r": {
   "ratio": "Przełożenie",
   "a": "Rozstaw wałów, mm",
   "d1": "Średnica zewnętrzna pierwszej, mm",
   "d2": "Średnica zewnętrzna drugiej, mm",
   "rim": "Średnica zewnętrzna pierścienia, mm",
   "contact": "Zęby w kontakcie",
   "zr": "Liczba zębów na pierścieniu"
  },
  "bad": {
   "hole": "Otwór jest za duży: sięga do zębów.",
   "clash": "Pierścień musi mieć o co najmniej dziesięć zębów więcej niż koło wewnątrz.",
   "fit": "Zestaw nie może zostać złożony: suma zębów koła słonecznego i pierścienia musi być podzielna przez liczbę satelitów.",
   "touch": "Satelity stykają się ze sobą. Zmniejsz ich liczbę lub użyj większego koła słonecznego.",
   "thin": "Mało zębów: dno jest cieńsze, jak po prawdziwym frezowaniu. Koło działa, ale jest słabsze.",
   "point": "Zęby byłyby zbyt ostre, więc wykonano je nieco krótsze."
  },
  "files": "Pliki",
  "svgT": "kontur do rysunku i lasera",
  "dxfT": "kontur do CAD i lasera",
  "stlT": "bryła do druku 3D",
  "run": "Obracaj",
  "stop": "Stop",
  "link": "Kopiuj link",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Drukowanie",
    "Zostaw luz międzyzębny 0,1–0,2 mm. Jeśli koła zębate się zacinają, zwiększ ten luz."
   ],
   [
    "Dokładny kształt",
    "Zęby mają profil ewolwentowy, a dno wycięto prostym nożem. Jednostki w milimetrach."
   ],
   [
    "Wytrzymałość",
    "Narzędzie nie sprawdza, czy koło zębate wytrzyma Twoje obciążenie."
   ]
  ]
 },
 "sh": {
  "title": "Zadania z fizyki maszyn z odpowiedziami",
  "description": "Generuj arkusze zadań o silnikach, przekładniach, hamulcach, pompach i silnikach elektrycznych. Każdy uczeń otrzymuje inne liczby, a odpowiedzi są gotowe.",
  "h1": "Arkusz zadań",
  "lead": "Te same zadania, inne liczby dla każdego ucznia. Odpowiedzi znajdują się na osobnej stronie.",
  "topics": "Tematy",
  "count": "Zadania",
  "variants": "Warianty",
  "make": "Inne liczby",
  "print": "Drukuj lub zapisz jako PDF",
  "answers": "Odpowiedzi",
  "variant": "Wariant {n}",
  "name": "Imię",
  "cls": "Klasa",
  "key": "Z odpowiedziami",
  "link": "Kopiuj link",
  "pick": "Wybierz przynajmniej jeden temat.",
  "q": {
   "swept": [
    "Średnica cylindra wynosi {b} mm, a skok {s} mm. Jaki jest skok objętościowy tłoka?",
    "cm³"
   ],
   "ratio": [
    "Tłok przesuwa {v} cm³, a nad nim w górnym położeniu pozostaje {c} cm³. Oblicz stopień sprężania.",
    ""
   ],
   "piston": [
    "Skok wynosi {s} mm, a wał obraca się z prędkością {n} obr./min. Oblicz średnią prędkość tłoka.",
    "m/s"
   ],
   "sun": [
    "W przekładni planetarnej koło słoneczne ma {s} zębów, a pierścieniowe {r}. Koło pierścieniowe jest unieruchomione, a koło słoneczne jest napędzane. O ile razy wolniej obraca się jarzmo?",
    ""
   ],
   "planet": [
    "Koło słoneczne ma {s} zębów, a pierścieniowe {r}. Ile zębów ma każdy satelita?",
    ""
   ],
   "outer": [
    "Samochód skręca po promieniu {r} m. Rozstaw kół wynosi 1,5 m, a średnia prędkość obrotowa kół to {n} obr./min. Z jaką prędkością obraca się zewnętrzne koło?",
    "obr./min"
   ],
   "clamp": [
    "Ciśnienie w hamulcu wynosi {p} bar, a średnica tłoka to {d} mm. Z jaką siłą dociska on klocek?",
    "kN"
   ],
   "heat": [
    "Samochód o masie {m} kg zatrzymuje się z prędkości {v} km/h. Ile ciepła pochłoną hamulce?",
    "kJ"
   ],
   "stop": [
    "Samochód jedzie {v} km/h i hamuje z przyspieszeniem {a} m/s². Oblicz drogę hamowania.",
    "m"
   ],
   "flow": [
    "Pompa przemieszcza {v} cm³ na obrót przy {n} obr./min. Sprawność objętościowa wynosi {e} %. Oblicz wydajność.",
    "l/min"
   ],
   "hydro": [
    "Pompa podaje {q} l/min przy ciśnieniu {p} bar. Oblicz moc przepływu.",
    "kW"
   ],
   "hertz": [
    "Silnik ma {m} magnesów i obraca się z prędkością {n} obr./min. Oblicz częstotliwość prądu.",
    "Hz"
   ],
   "shaft": [
    "Silnik generuje {t} N·m przy {n} obr./min. Oblicz jego moc.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Zakupy i zwroty",
  "seller": "Sprzedawca",
  "title": "Plany",
  "description": "Laboratorium jest bezpłatne. Płatny plan dodaje pliki kół zębatych do druku 3D i CAD, arkusze zadań dla całej klasy oraz duże obrazy i filmy z modelami.",
  "lead": "Laboratorium, praktyka i słownik są bezpłatne dla wszystkich i takie pozostaną.",
  "free": "Bezpłatnie",
  "pro": "Warsztat",
  "now": "Płatności nie są jeszcze dostępne. Do tego czasu każde poniższe narzędzie jest darmowe.",
  "rows": [
   [
    "Wszystkie mechanizmy i eksperymenty",
    1,
    1
   ],
   [
    "Projektowanie kół zębatych i kontur SVG",
    1,
    1
   ],
   [
    "Pliki STL i DXF",
    0,
    1
   ],
   [
    "Karty pracy, jeden wariant",
    1,
    1
   ],
   [
    "Karty pracy, do 30 wariantów z odpowiedziami",
    0,
    1
   ],
   [
    "Obrazy do 1600 px",
    1,
    1
   ],
   [
    "Obrazy 4K bez tła oraz wideo",
    0,
    1
   ],
   [
    "Wykorzystanie obrazów i plików w płatnej pracy",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Jeden miesiąc",
   "year": "Jeden rok",
   "school": "Szkoła, jeden rok"
  },
  "planT": {
   "month": "jedna osoba",
   "year": "jedna osoba",
   "school": "wszyscy nauczyciele jednej szkoły"
  },
  "ways": {
   "card": "Karta, PayPal, Apple Pay",
   "kz": "Karta wydana w Kazachstanie",
   "crypto": "Kryptowaluta"
  },
  "pay": "Jak zapłacić",
  "have": "Mam klucz",
  "keyL": "Klucz dostępu",
  "use": "Zastosuj",
  "bad": "Ten klucz nie działa. Sprawdź, czy skopiowano go w całości.",
  "ok": "Warsztat jest otwarty do {d}.",
  "wait": "Czekamy na potwierdzenie płatności. Ta strona odświeży się automatycznie.",
  "save": "Zapisz ten klucz. Otwiera on narzędzia na innych Twoich urządzeniach.",
  "once": "Jednorazowa płatność, bez automatycznego odnawiania.",
  "back": "Jeśli narzędzie nie spełni Twoich oczekiwań, napisz do nas w ciągu 14 dni, a zwrócimy pieniądze.",
  "need": "Wymagany plan Warsztat.",
  "yes": "tak",
  "no": "nie"
 },
 "media": {
  "pic": "Obraz",
  "pic4": "Obraz 4K",
  "vid": "Wideo",
  "rec": "Nagrywanie…",
  "no3d": "Najpierw uruchom 3D",
  "noVid": "Ta przeglądarka nie obsługuje nagrywania wideo"
 },
 "site": {
  "tagline": "Widok przez maszynę",
  "skip": "Przejdź do treści",
  "home": "Laboratorium",
  "lang": "Język",
  "foot": "Działające modele rzeczywistych mechanizmów. Zmień wymiar i zobacz, jak wpłynie to na pracę maszyny.",
  "pages": {
   "about": "O projekcie",
   "privacy": "Prywatność",
   "terms": "Regulamin",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: działający silnik, który można oglądać na wylot i zmieniać",
  "description": "Zobacz wnętrze pracującego silnika w 3D. Ukrywaj i izoluj części, zmieniaj stopień sprężania, skok tłoka lub rozrząd i obserwuj zmiany ciśnienia, mocy oraz luzów.",
  "open": "Wszystko o tym silniku",
  "next": "Inny mechanizm"
 },
 "ui": {
  "play": "Start",
  "pause": "Pauza",
  "step": "Krok 1°",
  "speedL": "Prędkość",
  "casing": "Obudowa",
  "solid": "Cały",
  "glass": "Przezroczysty",
  "cutaway": "Przekrój",
  "open": "Rozłóż na części",
  "spread": "Odległość między częściami",
  "reset": "Reset",
  "zin": "Przybliż",
  "zout": "Oddal",
  "full": "Pełny ekran",
  "names": "Podpisy",
  "close": "Zamknij",
  "find": "Znajdź część",
  "none": "Brak takiej części",
  "only": "Tylko ta",
  "all": "Wszystkie części",
  "hide": "Ukryj",
  "show": "Pokaż",
  "part": "Część",
  "list": "Lista części",
  "exp": "Co jeśli…",
  "pick": "Wybierz część z listy lub kliknij ją bezpośrednio na modelu.",
  "save": "Zapisz",
  "share": "Link",
  "csv": "Pobierz CSV",
  "saved": "Zapisano w tej przeglądarce",
  "noStore": "Przeglądarka nie pozwala na zapisywanie",
  "copied": "Link skopiowany",
  "copy": "Skopiuj link",
  "del": "Usuń",
  "mine": "Zapisane eksperymenty",
  "base": "Wersja oryginalna",
  "was": "było",
  "tick": "Niebieskie oznaczenia wskazują wersję oryginalną.",
  "start3d": "Uruchom 3D",
  "load3d": "Ładowanie modelu",
  "fail3d": "Model nie został załadowany. Sprawdź połączenie i spróbuj ponownie.",
  "retry": "Spróbuj ponownie",
  "marks": [
   "dokładny",
   "uproszczony",
   "orientacyjny"
  ],
  "marksH": "Skąd biorą się te liczby",
  "marksT": [
   "geometria mechanizmu",
   "model dydaktyczny z opublikowanymi wzorami",
   "kolor i poświata, bez obliczeń"
  ],
  "res": "Wynik",
  "lab": "Otwórz w laboratorium",
  "partsH": "Z czego jest wykonane",
  "how": "Co wypróbować",
  "model": "Jak dokładny jest ten model",
  "noGl": "Twoja przeglądarka nie może wyświetlić tutaj 3D. Liczby i opisy każdej części nadal działają."
 },
 "eng": {
  "short": "Silnik",
  "lines": [
   "Ciśnienie",
   "Zawór ssący",
   "Zawór wydechowy"
  ],
  "turn": "Kąt wału korbowego",
  "name": "Czterosuwowy silnik benzynowy",
  "title": "Jak działa silnik czterosuwowy: interaktywny model 3D",
  "description": "Uruchom, przetnij i rozbierz czterosuwowy silnik benzynowy w 3D. Zmieniaj suw, sprężanie, przepustnicę oraz fazy rozrządu i obserwuj moc, ciśnienie oraz luz zaworowy.",
  "lead": "Jeden cylinder, dwa zawory, 720 stopni obrotu wału korbowego. Wszystko na ekranie porusza się według tego samego obliczenia.",
  "strokes": [
   [
    "Ssanie",
    "Tłok idzie w dół, a otwarty zawór ssący wpuszcza mieszankę paliwowo-powietrzną."
   ],
   [
    "Sprężanie",
    "Oba zawory są zamknięte. Tłok ściska mieszankę, co powoduje jej nagrzanie."
   ],
   [
    "Praca",
    "Świeca zapłonowa zapala mieszankę. Ciśnienie pcha tłok w dół: to jedyny suw, który wykonuje pracę."
   ],
   [
    "Wydech",
    "Zawór wydechowy otwiera się, a unoszący się tłok wypycha spalone gazy."
   ]
  ],
  "groups": [
   [
    "Zespół tłokowy",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Rozrząd",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Obudowa i zapłon",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Średnica",
  "strokeN": "Skok",
  "pNow": "Ciśnienie",
  "mps": "Średnia prędkość",
  "k": {
   "stroke": "Skok tłoka",
   "cr": "Stopień sprężania",
   "throttle": "Obciążenie (przepustnica)",
   "rpm": "Obroty silnika",
   "timing": "Błąd faz rozrządu"
  },
  "r": {
   "power": "Moc, kW",
   "torque": "Moment obrotowy, N·m",
   "eff": "Sprawność, %",
   "ve": "Wypełnienie powietrzem, %",
   "peak": "Ciśnienie szczytowe, bar",
   "piston": "Tłoczysko, °C",
   "exhaust": "Wydech, °C",
   "retard": "Opóźnienie zapłonu, °",
   "clear": "Zawór do tłoka, mm",
   "cc": "Pojemność, cm³"
  },
  "shareH": "Gdzie ucieka energia paliwa",
  "energy": {
   "work": "Praca",
   "friction": "Tarcie",
   "heat": "Chłodzenie",
   "exhaust": "Wydech"
  },
  "best": "do {v} przy {n}",
  "tPis": "Temperatura tłoczyska",
  "u": {
   "mm": "mm",
   "rpm": "obr./min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Zawór uderza w tłok. Przy takim ustawieniu faz prawdziwy silnik uległby zniszczeniu.",
   "stall": "Silnik gaśnie: praca gazów jest mniejsza niż straty na tarcie i przepływ.",
   "knock": "Spalanie stukowe: zapłon jest już przesunięty do granicy, a benzyna 95-oktanowa wciąż wybucha samoczynnie.",
   "speed": "Średnia prędkość tłoka przekracza 20 m/s, to poziom silników wyścigowych."
  },
  "strokesH": "Czterosuwowy",
  "parts": {
   "piston": [
    "Tłok",
    "Przyjmuje ciśnienie gazów i przekazuje je na korbowód. Pierścienie uszczelniają go względem ścianki cylindra.",
    "Jeśli ulegnie awarii: zużyte pierścienie przepuszczają gazy i olej, moc spada, a wydech dymi."
   ],
   "rod": [
    "Korbowód",
    "Łączy tłok z wałem korbowym i zamienia ruch posuwisto-zwrotny na obrotowy.",
    "Jeśli ulegnie awarii: złamany korbowód zazwyczaj przebija skrzynię korbową."
   ],
   "crankshaft": [
    "Wał korbowy",
    "Przekazuje siłę tłoka jako moment obrotowy. Jego przeciwwagi równoważą masy ruchome.",
    "Jeśli ulegnie awarii: zużyte łożyska stukały, a następnie wał się zaciera."
   ],
   "flywheel": [
    "Koło zamachowe",
    "Magazynuje energię ze suwu pracy i pozwala silnikowi pracować przez pozostałe trzy suwy.",
    "Bez niego: silnik jednocylindrowy zgasłby przy niskich obrotach."
   ],
   "camshafts": [
    "Wałki rozrządu",
    "Działające na nich krzywki otwierają zawory. Obracają się z połową prędkości wału korbowego, więc każdy zawór otwiera się raz na dwa obroty.",
    "Jeśli ulegnie awarii: zużyta krzywka otwiera zawór słabiej, co pogarsza napełnianie cylindra."
   ],
   "valves": [
    "Zawory i sprężyny",
    "Wpuszczają mieszankę i wypuszczają spaliny. Sprężyny zamykają je i dociskają do krzywek.",
    "Jeśli ulegnie awarii: nieszczelny zawór powoduje utratę kompresji; spalony zawór wymaga wymiany."
   ],
   "timing": [
    "Pasek rozrządu",
    "Utrzymuje wałki rozrządu w synchronizacji z wałem korbowym w przełożeniu dwa do jednego.",
    "Jeśli ulegnie awarii: zawory zatrzymują się, podczas gdy tłok nadal się porusza, co w wielu silnikach prowadzi do ich zderzenia."
   ],
   "plug": [
    "Świeca zapłonowa",
    "Zapala mieszankę krótko przed dotarciem tłoka do górnego punktu martwego.",
    "Jeśli ulegnie awarii: w cylindrze następuje wypalanie, a niespalone paliwo trafia do wydechu."
   ],
   "head": [
    "Głowica cylindrów",
    "Zamyka cylinder od góry i mieści kanały, zawory oraz świecę zapłonową.",
    "Jeśli ulegnie awarii: skrzywiona głowica powoduje przecieki gazów lub płynu chłodzącego przez uszczelkę."
   ],
   "block": [
    "Blok cylindrów",
    "Prowadzi tłok. Przez niebieską płaszcz wodny wokół cylindra przepływa płyn chłodzący.",
    "Jeśli ulegnie awarii: bez chłodzenia tłok rozszerza się i rysuje ściankę cylindra."
   ],
   "crankcase": [
    "Skrzynia korbowa",
    "Mieści łożyska wału korbowego oraz olej.",
    "Jeśli ulegnie awarii: przy niskim poziomie oleju najpierw zużyją się łożyska."
   ]
  },
  "tries": [
   [
    "Spraw, aby zawór uderzył w tłok",
    "Zwiększ stopień sprężania do 13 i przesuń kąt rozrządu o −60°. Luz spadnie do zera, co dzieje się przy przeskoczeniu paska rozrządu. Silnik prawie nie ma mocy."
   ],
   [
    "Zamień skok na obroty",
    "Dłuższy skok daje większy moment obrotowy przy niskich obrotach. Przy 7000 obr./min cylinder nie zdąży się napełnić, tarcie rośnie, a moc spada."
   ],
   [
    "Przymknij przepustnicę",
    "Obserwuj spadek sprawności. Silnik zużywa teraz pracę tylko na zasysanie powietrza przez przymkniętą przepustnicę, dlatego silniki benzynowe są żarłoczne przy małym obciążeniu."
   ],
   [
    "Wywołaj detonację",
    "Stopień sprężania 13, pełna przepustnica, niskie obroty. Zapłon jest przesuwany coraz bardziej, aby ratować silnik, ale na benzynie 95-oktanowej to już nie wystarcza."
   ]
  ],
  "modelText": [
   "Ruch jest dokładny: tłok, korbowód, zawory i wałki podążają za rzeczywistą geometrią mechanizmu korbowo-tłokowego i płaskich popychaczy.",
   "Ciśnienie i temperatura są obliczane krok po kroku względem kąta obrotu wału. Powietrze przechodzi przez przepustnicę i otwarte zawory, spalanie mieszanki zajmuje czas, część ciepła przechodzi na ścianki, a tarcie pochłania część pracy. Formuły są znane: oddawanie ciepła według Woschni (1967), tarcie według Chena i Flyna (1965), detonacja według Douada i Eyzata (1978) dla benzyny 95-oktanowej.",
   "Sprawdziliśmy to na modelu Opel C20NE: te same wymiary 86 × 86 mm, stopień sprężania 9,2, parametry znamionowe 170 N·m i 85 kW, czyli 42,5 N·m i 21 kW na cylinder. Model o tych wymiarach daje do 39 N·m i 14 kW. Moment obrotowy jest zbliżony. Przy wysokich obrotach model jest słabszy, ponieważ ma mniejsze zawory i nie uwzględnia fal powietrza w rurze dolotowej.",
   "Nie uwzględniono wzbogacania mieszanki, zimnego rozruchu i zużycia. Temperatury i moc są przybliżone. Nie używaj tych wartości do projektowania lub naprawy silnika."
  ]
 },
 "planetary": {
  "short": "Przekładnia",
  "lines": [
   "Wejście",
   "Wyjście"
  ],
  "turn": "Kąt wału wejściowego",
  "name": "Przekładnia planetarna",
  "title": "Jak działa przekładnia planetarna: interaktywny model 3D",
  "description": "Zablokuj koło pierścieniowe, jarzmo lub koło słoneczne i zobacz, jak jeden zestaw przekładni zwalnia lub obraca się wstecz. Zmieniaj liczbę zębów i satelitów oraz sprawdzaj moment obrotowy i obciążenie zębów.",
  "lead": "Te same koła zębate dają trzy różne przełożenia. Liczy się to, który element zablokujesz: tak działają automatyczne skrzynie biegów, wiertarki akumulatorowe i turbiny wiatrowe.",
  "strokes": [
   [
    "Koło pierścieniowe zablokowane",
    "Wejście na kole słonecznym, wyjście na jarzmie. Największe przełożenie, obrót w tym samym kierunku."
   ],
   [
    "Jarzmo zablokowane",
    "Wejście na kole słonecznym, wyjście na kole pierścieniowym. Satelity obracają się w miejscu, a koło pierścieniowe obraca się wstecz: to bieg wsteczny."
   ],
   [
    "Koło słoneczne zablokowane",
    "Wejście na kole pierścieniowym, wyjście na jarzmie. Małe przełożenie, obrót w tym samym kierunku."
   ]
  ],
  "groups": [
   [
    "Koła zębate",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Jarzmo",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Obudowa",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Zęby",
  "dia": "Średnica podziałowa",
  "spin": "Obrót na osi",
  "force": "Siła na zębach",
  "k": {
   "zs": "Zęby koła słonecznego",
   "n": "Satelity",
   "torque": "Moment wejściowy",
   "rpm": "Prędkość wejściowa"
  },
  "r": {
   "out": "Moment wyjściowy, N·m",
   "stress": "Nacisk na ząb, MPa",
   "ratio": "Przełożenie",
   "rpmOut": "Prędkość wyjściowa, obr./min",
   "eff": "Sprawność zazębienia, %",
   "loss": "Ciepło tarcia, W",
   "safety": "Współczynnik bezpieczeństwa zęba",
   "hold": "Siła blokady, N·m",
   "top": "Siła na najbardziej obciążonym satelicie, N",
   "planet": "Prędkość obrotowa satelity, obr./min",
   "zp": "Zęby satelity",
   "gap": "Luz między satelitami, mm"
  },
  "shareH": "Przepływ mocy",
  "energy": {
   "useful": "Na wyjście",
   "sun": "Tarcie na kole słonecznym",
   "ring": "Tarcie na kole pierścieniowym"
  },
  "u": {
   "mm": "mm",
   "rpm": "obr./min",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Nie można złożyć: suma zębów koła słonecznego i pierścieniowego musi być podzielna przez liczbę satelitów. Czerwone satelity nie trafiają w zęby koła pierścieniowego.",
   "touch": "Nie można złożyć: satelity stykają się ze sobą. Użyj mniejszej liczby satelitów lub większego koła słonecznego.",
   "over": "Przeciążenie: ciśnienie przekracza limit dla stali hartowanej. Na zębach zacznie pojawiać się wżeranie.",
   "near": "Blisko limitu: rezerwa wynosi mniej niż 20 %."
  },
  "locked": "Przekładnia jest zablokowana i nie obraca się.",
  "strokesH": "Trzy koła zębate w jednym.",
  "ringT": "Zęby koła pierścieniowego.",
  "module": "Moduł zęba.",
  "range": "Redukcja.",
  "parts": {
   "sun": [
    "Koło słoneczne.",
    "Znajduje się w centrum i styka się ze wszystkimi satelitami jednocześnie, dzięki czemu siła rozkłada się między nie.",
    "W razie awarii: jej zęby pracują częściej niż pozostałe i zazwyczaj najpierw ulegają wżerom."
   ],
   "planets": [
    "Satelity.",
    "Toczą się między kołem słonecznym a pierścieniowym. Każdy obraca się na własnej osi i wraz z jarzmem krąży wokół koła słonecznego.",
    "W razie awarii: złamany ząb wpada w kolejny zazębiony element i blokuje przekładnię."
   ],
   "ring": [
    "Koło pierścieniowe.",
    "Zęby znajdują się po wewnętrznej stronie. Satelity napierają na nie, gdy napędzają jarzmo.",
    "Jeśli blokada się ześlizgnie: koło pierścieniowe obraca się swobodnie i moment obrotowy na wyjściu zanika."
   ],
   "carrier": [
    "Jarzmo.",
    "Utrzymuje osie satelitów w równych odstępach i przenosi ich ruch na jeden wał.",
    "W razie awarii: wygięty sworzeń przechyla satelitę, a cały ładunek spoczywa na krawędzi zęba."
   ],
   "bearings": [
    "Łożyska igiełkowe",
    "Każdy satelita obraca się na cienkich wałkach wokół swojego sworznia. Dwa zazębienia naciskają na łożysko jednocześnie.",
    "W razie awarii: bez oleju wałki przegrzewają się, satelita wyje i zaciera się."
   ],
   "housing": [
    "Obudowa",
    "Utrzymuje wały w jednej osi, przechowuje olej i przejmuje siłę zatrzasku.",
    "W razie awarii: przy poluzowanych śrubach cała obudowa obraca się wraz z momentem obrotowym."
   ],
   "cover": [
    "Pokrywa przednia",
    "Zamyka koła zębate i trzyma łożysko wału wejściowego.",
    "W razie awarii: olej wycieka przez zużyty uszczelniacz."
   ],
   "lock": [
    "Zatrzask",
    "Utrzymuje jeden z trzech elementów. W skrzyni automatycznej robią to hamulce i sprzęgła.",
    "Bez niego: wszystko obraca się swobodnie i wyjście nie przenosi napędu."
   ]
  },
  "tries": [
   [
    "Złóż niemożliwe",
    "Weź koło słoneczne z 26 zębami i trzy satelity. 26 + 84 = 110 nie dzieli się przez trzy i satelity nie pasują do koła pierścieniowego."
   ],
   [
    "Włącz bieg wsteczny",
    "Zablokuj jarzmo. Koła zębate są takie same, ale wyjście obraca się w przeciwną stronę, 3,5 raza wolniej niż wejście."
   ],
   [
    "Podwój liczbę satelitów",
    "Sześć satelitów zamiast trzech nie podwaja wytrzymałości: koła zębate nigdy nie są idealne, a najbardziej obciążone przenosi o 44 % więcej niż średnia. Porównaj to z trzema na tym samym kole słonecznym."
   ],
   [
    "Przeciąż zęby",
    "Zwiększ moment obrotowy na wejściu do 170 N·m. Współczynnik bezpieczeństwa spadnie poniżej jedności. Większe koło słoneczne przywróci go, ale przełożenie będzie mniejsze."
   ]
  ],
  "modelText": [
   "Ruch i geometria są dokładne: zęby mają profil ewolwentowy, moduł 1,5 mm, kąt zaryglowania 20°. Wszystkie prędkości wynikają z liczby zębów. Kontrola montażu również jest dokładna.",
   "Tarcie zębów obliczono przy użyciu współczynnika strat Ohlendorfa (1958) i wzoru na tarcie Schlenka (1994). Nacisk na ząb wynika z teorii Hertza, a limit 1240 MPa to wartość AGMA dla stali cementowanej i hartowanej. Nierównomierny rozkład obciążeń między satelitami wynosi 1,10 dla trzech, 1,25 dla czterech, 1,35 dla pięciu i 1,44 dla sześciu, zgodnie z IEC 61400-4.",
   "Dla porównania, Neugart podaje sprawność na poziomie 97–98% dla swoich przekładni planetarnych jednostopniowych. Ten model wskazuje około 99%, ponieważ uwzględnia tylko tarcie zębów. Uszczelnienia, łożyska i mieszanie oleju pochłaniają resztę.",
   "Nie uwzględniono pękania zębów u podstawy, uderzeń, zużycia oraz nagrzewania się oleju. Nie należy używać tych wartości do projektowania przekładni."
  ]
 },
 "pagesText": {
  "about": [
   "O Mechanica",
   "Mechanica to zbiór mechanizmów działających w przeglądarce. Każdy model jest zbudowany na podstawie własnych wymiarów, więc po zmianie jednego z nich, kształt, ruch i liczby zmieniają się jednocześnie.",
   "Każdy model określa dokładnie, co oblicza, a co upraszcza.",
   "Mechanica jest częścią Disserio."
  ],
  "privacy": [
   "Prywatność",
   "Modele działają w Twojej przeglądarce. Wybrane ustawienia i zapisane eksperymenty pozostają na Twoim urządzeniu i nie są nam przesyłane.",
   "Nie wymagamy zakładania konta.",
   "Niektóre strony informacyjne wyświetlają reklamy Google. Google może używać plików cookie w celu ich wyświetlania, mierzenia i dopasowywania. Możesz blokować lub usuwać pliki cookie w przeglądarce oraz wyłączyć personalizację reklam na stronie adssettings.google.com."
  ],
  "terms": [
   "Terminologia",
   "Modele służą wyłącznie do nauki. Nie używaj ich do projektowania, naprawiania ani certyfikowania maszyn.",
   "Możesz linkować do dowolnej strony i pokazywać modele na zajęciach."
  ],
  "contact": [
   "Kontakt",
   "Znalazłeś błąd w mechanizmie lub chcesz zaproponować kolejny? Napisz na info@soavtor.org."
  ]
 },
 "nf": [
  "Brakuje tej części",
  "Pod tym adresem nie ma strony. W tym silniku brakuje tłoka, więc on też nigdzie nie pojedzie.",
  "Do laboratorium"
 ]
};
