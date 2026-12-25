// Czech. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferenciál",
  "lines": [
   "Levé kolo",
   "Pravé kolo"
  ],
  "turn": "Úhel kardánového hřídele",
  "name": "Diferenciál",
  "title": "Jak funguje diferenciál: interaktivní 3D model",
  "description": "Projesteďte můstkem zatáčku, dejte jedno kolo na led a zablokujte diferenciál. Sledujte, jak se mění otáčky, točivý moment a tahta každého kola.",
  "lead": "V zatáčce urazí vnější kolo delší vzdálenost než vnitřní. Diferenciál jim umožňuje otáčet se různou rychlostí a přitom pohání obě kola.",
  "strokes": [
   [
    "Volný",
    "Kola se mohou otáčet různou rychlostí, ale obě mají vždy stejný točivý moment."
   ],
   [
    "Zablokovaný",
    "Obě kola se otáčejí jako jedna. Kolo s tahem může převzít téměř veškerý točivý moment."
   ]
  ],
  "groups": [
   [
    "Hlavní převod",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Diferenciál",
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
  "zc": "Zubů",
  "spin": "Otáčky",
  "leftW": "Levé kolo",
  "rightW": "Pravé kolo",
  "final": "Převodové číslo můstu",
  "track": "Vzdálenost mezi koly",
  "k": {
   "turn": "Poloměr zatáčky",
   "left": "Tehla, levé kolo",
   "right": "Tehla, pravé kolo",
   "torque": "Točivý moment na hřídeli",
   "speed": "Rychlost auta",
   "lock": "Diferenciál"
  },
  "r": {
   "pull": "Tahta můstu, N",
   "tr": "Točivý moment vpravo, N·m",
   "tl": "Točivý moment vlevo, N·m",
   "nl": "Levé kolo, ot./min",
   "nr": "Pravé kolo, ot./min",
   "cage": "Pouzdro, ot./min",
   "spider": "Satelity na ose, ot./min",
   "hill": "Sklon pro auto 1600 kg, %",
   "used": "Přenesený moment na silnici, %",
   "scrub": "Zátrh mezi koly, N·m"
  },
  "shareH": "Kterému kolu jde výkon",
  "energy": {
   "left": "Levému",
   "right": "Pravému"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "ot./min",
   "turns": "ot.",
   "straight": "rovně"
  },
  "warn": {
   "spin": "Jedno kolo se točí. Druhé nedostává větší moment než to točící se, takže auto téměř netáhne.",
   "both": "Obě kola se točí: moment je větší, než dokáže udržet silnice.",
   "wind": "Zablokováno v zatáčce: kola se nemohou otáčet různou rychlostí, takže pneumatiky kloužou a v převodu vzniká zátrh."
  },
  "strokesH": "Volný a zablokovaný",
  "parts": {
   "pinion": [
    "Vedená kola (převodové kolo)",
    "Převádí otáčky kardánového hřídele do můstu a otáčí jimi o 90°.",
    "Při poruše: opotřebované vedené kolo pod zátěží hučí a pak ztrácí zuby."
   ],
   "crown": [
    "Korunové kolo",
    "Má téměř čtyřikrát více zubů než vedené kolo, proto se točí pomaleji a s větším točivým momentem.",
    "Při poruše: v převodu se při každém oběhu ozve rána a pohon se ztrácí."
   ],
   "cage": [
    "Pouzdro diferenciálu",
    "Je přišroubováno k korunovému kole a obnáší s ním satelity.",
    "Při poruše: ozubení ztratí souosost a dojde k jeho zlomení."
   ],
   "spiders": [
    "Satelity",
    "Na rovné cestě se neotáčejí na své ose. V zatáčce se kutálí: jedno kolo zpomalují a druhé zrychlují.",
    "Při poruše: po dlouhém prokluzování bez dostatečného mazání se satelity na ose přichytí."
   ],
   "sides": [
    "Boční převodová kola",
    "Jedno pro každé kolo. Obě se dotýkají stejných satelitů, takže obě přijímají stejný točivý moment.",
    "Pokud jedno selže: žádné kolo není poháněno."
   ],
   "shafts": [
    "Poloosa",
    "Převádějí točivý moment od bočních převodových kol k kolům.",
    "Pokud jedno praskne: otevřený diferenciál přestane pohánět obě kola."
   ],
   "wheels": [
    "Kola",
    "Bílé tečky ukazují, jak se každé kolo otočilo.",
    "Pokud mají pneumatiky odlišný průměr: satelity se neustále otáčejí a opotřebovávají se."
   ],
   "housing": [
    "Nádrž diferenciálu",
    "Drží převodová kola na místě, udržuje olej a nese váhu auta.",
    "Pokud dojde k poruše: olej uniká přes těsnění a převodová kola běží nasucho."
   ]
  },
  "tries": [
   [
    "Zatáčejte ostře",
    "Nastavte poloměr na 5 m. Vnější kolo se točí o 35 % rychleji než vnitřní a točivý moment zůstává vyrovnaný."
   ],
   [
    "Dejte kolo na sníh",
    "Snižte tření levého kola na 0,05. Pravé kolo stojí na suché cestě, ale tah klesne na 400 N."
   ],
   [
    "Zablokujte",
    "Stejný sníh na rovince, ale s blokací. Suché kolo přebere točivý moment a tah se vrátí na 1 804 N."
   ],
   [
    "Zablokujte v zatáčce",
    "Zde je blokace nevýhodná: pneumatiky musí klouzat a kola pracují proti sobře."
   ]
  ],
  "modelText": [
   "Otáčky jsou přesné: vyplývají ze počtu zubů, poloměru zatáčky a 1,5 m mezi koly. Zuby jsou skutečná kuželová kola.",
   "Točivý moment je zjednodušený. Otevřený diferenciál ho dělí rovnoměrně a limit určuje kolo s menším třením. Na každé kolo připadá 4 000 N a má poloměr 0,31 m.",
   "Rychlost roztočení prokluzujícího kola je pouze ilustrativní. Nezahrnuli jsme tření v převodových kolech, prokluz pneumatik a přenos váhy v zatáčce. Při blokaci v zatáčce je napětí odhadováno podle tření slabší pneumatiky.",
   "Skutečné diferenciály s omezeným třením pracují mezi těmito dvěma stavy."
  ]
 },
 "brake": {
  "short": "Brzda",
  "step": "Krok",
  "lines": [
   "Rychlost",
   "Teplota kotouče"
  ],
  "turn": "Moment brzdění",
  "name": "Kotoučová brzda",
  "title": "Jak funguje kotoučová brzda: interaktivní 3D model",
  "description": "Zastavte auto z jakékoli rychlosti a sledujte, kam odchází energie. Změňte tlak, velikost kotouče a pístu, opakujte brzdění a sledujte, jak dochází k přehřátí brzd.",
  "lead": "Brzda přeměňuje pohyb na teplo. Stiskněte pedál a během několika sekund kotouč přijme veškerou energii, kterou auto dodal motor.",
  "strokes": [
   [
    "První třetina",
    "Nyní odchází více než polovina energie, protože energie roste se čtvercem rychlosti."
   ],
   [
    "Druhá třetina",
    "Auto jede pomaleji, takže se kotouč zahřívá méně."
   ],
   [
    "Poslední třetina",
    "Zůstala přibližně jedna desetina energie."
   ]
  ],
  "groups": [
   [
    "Otáčí se s kolem",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Stlačuje",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Drží",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Povrchová teplota",
  "thick": "Tloušťka",
  "muN": "Nejmenší tření",
  "clampN": "Tlaková síla",
  "press": "Tlak",
  "mass": "Zátěž na toto kolo",
  "k": {
   "speed": "Rychlost",
   "bar": "Brzdný tlak",
   "disc": "Průměr kotouče",
   "bore": "Průměr pístu",
   "stops": "Počet brzdění v řadě"
  },
  "r": {
   "dist": "Brzdná dráha, m",
   "peak": "Nejteplejší místo, °C",
   "time": "Čas, s",
   "decel": "Průměrné zpomalení, g",
   "clamp": "Tlaková síla, kN",
   "torque": "Brzdný moment, N·m",
   "power": "Výkon na začátku, kW",
   "heat": "Teplo při jednom brzdění, kJ",
   "bulk": "Kotouč po zastavení, °C",
   "mu": "Nejmenší tření destiček"
  },
  "shareH": "Kdy se uvolňuje energie",
  "energy": {
   "first": "První třetina",
   "second": "Druhá třetina",
   "third": "Poslední třetina"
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
   "never": "Auto se nezastaví během 90 sekund.",
   "fade": "Fade: destičky jsou přehřáté a mají menší tření. Pedál je stlačen stejně, ale dráha roste.",
   "slip": "Pneu je na limitu. Vyšší tlak už dráhu nezkrátí; zde by zasáhlo ABS."
  },
  "strokesH": "Jedno brzdění ve třech částech",
  "parts": {
   "disc": [
    "Brzdný kotouč",
    "Otáčí se s kolem a přijímá teplo. Kanály mezi dvěma polovinami ventilují vzduch.",
    "Pokud dojde k poruše: přehřátý kotouč se zkroutí a pedál pulzuje."
   ],
   "pads": [
    "Brzdné destičky",
    "Dvě destičky svírají kotouč z obou stran. Jejich tření vytváří brzdný moment.",
    "Pokud se obdrtají: kov tře o kov a poškrábe kotouč."
   ],
   "piston": [
    "Píst",
    "Kapalina ho vytlačuje a on přitlačí vnitřní destičku k kotouči.",
    "Pokud se zasekne: destička neustále tře a kotouč se přehřívá."
   ],
   "caliper": [
    "Plovoucí třmen",
    "Když píst tlačí jedním směrem, třmen klouže opačným směrem a přitáhne vnější destičku.",
    "Pokud se zasekne: funguje pouze jedna destička a rychle se obdrtá."
   ],
   "bracket": [
    "Držák a čepy",
    "Připevňuje třmen k nápravě a umožňuje mu klouzat na dvou čepů.",
    "Pokud zreziví čepy: třmen se neposune přesně na střed kotouče."
   ],
   "line": [
    "Brzdná hadice",
    "Převádí tlak z pedálu. Kapalina je téměř nestlačitelná, takže síla dorazí okamžitě.",
    "Pokud se dostane vzduch nebo pára: pedál klesne a brzda nebere."
   ],
   "hub": [
    "Náboj",
    "Spojuje kotouč, kolo a ložisko.",
    "Pokud je ložisko opotřebované: kolo hučí a kotouč vibruje."
   ]
  },
  "tries": [
   [
    "Dvojnásobná rychlost",
    "Brzdění ze 200 km/h místo 100. Dráha je přibližně čtyřikrát delší: 268 m místo 64 m."
   ],
   [
    "Přehřátí brzd",
    "Deset brzdění v řadě. Kotouč dosáhne 550 °C a poslední zastavení je téměř o 50 % delší než první."
   ],
   [
    "Tlačte silněji",
    "Při 120 bar je pneumatika na limitu. Dráha je 41 m, stejně jako při 100 bar."
   ],
   [
    "Osazení většího kotouče",
    "Stejných deset brzdění s kotoučem 360 mm. Má větší hmotnost a delší pákovku: 54 m místo 95 m."
   ]
  ],
  "modelText": [
   "Síla svírání je přesná: tlak vynásobený plochou pístu. Vnější destička je přítlačena stejnou silou.",
   "Brzdění se počítá v malých krocích: rychlost, dráha a teplo přelité do kotouče. Na kolo působí 400 kg, přilnavost pneumatiky je 0,95 a veškeré teplo jde do kotouče.",
   "Tření destičky je 0,40 do 350 °C a poté klesá na polovinu při 650 °C. Je to typická křivka, nikoliv konkrétní výrobek. Skutečné destičky se výrazně liší.",
   "Kotouč je z šedého litu. Povrchová teplota se počítá podle vzorce pro tepelný tok v tlustém tělese, jde tedy o odhad. Nezohledňuje skvrny, rychlost vzduchu a přenos váhy dopředu."
  ]
 },
 "pump": {
  "short": "Čerpadlo",
  "lines": [
   "Výtok",
   "Průměr"
  ],
  "turn": "Úhel hnacího kola",
  "name": "Zubové čerpadlo",
  "title": "Jak funguje zubové čerpadlo: interaktivní 3D model",
  "description": "Sledujte olej kolem ozubených kol a zjistěte, proč neprotéká zpět. Měňte tlak, otáčky, vůle a viskozitu oleje a sledujte výtok a účinnost.",
  "lead": "Dvě kola oběhují olej na vnější straně a v místě, kde se setkají, uzavírají cestu zpět. Taková čerpadla dávkují olej v motorech, bagrech a lisech.",
  "strokes": [
   [
    "Vytlačování",
    "Zub vstupuje do mezery a vytlačuje olej do výstupu."
   ],
   [
    "Plnění",
    "Zuby se rozestoupí, prostor se zvětší a olej proudí ze vstupu."
   ],
   [
    "Přesun nahoru",
    "Stěna uzavírá mezeru. Olej cestuje s kolem."
   ],
   [
    "Přívod na výstup",
    "Zub se dostává k výstupu a naráží na vysoký tlak."
   ]
  ],
  "groups": [
   [
    "Ozubená kola",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Tělo čerpadla",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Podpěry",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Zuby",
  "dia": "Vnější průměr",
  "load": "Zátěž na ozubení",
  "module": "Modul zubu",
  "k": {
   "bar": "Tlak",
   "rpm": "Otáčky",
   "gap": "Zétka zubu",
   "oil": "Viskozita oleje",
   "z": "Zuby",
   "width": "Šířka kola"
  },
  "r": {
   "real": "Výtok, l/min",
   "eff": "Účinnost, %",
   "V": "Vzdluzný objem, cm³ na otáčku",
   "leak": "Vnitřní průtok, l/min",
   "ev": "Objemová účinnost, %",
   "torque": "Točivý moment na hřídeli, N·m",
   "pin": "Vstupní výkon, kW",
   "out": "Hydraulický výkon, kW",
   "ripple": "Pulzace výtoku, %",
   "speed": "Rychlost špiček zubů, m/s",
   "force": "Boční síla na kole, kN"
  },
  "shareH": "Kam jde výkon",
  "energy": {
   "oil": "Do oleje",
   "leak": "Úniky",
   "drag": "Tření"
  },
  "u": {
   "bar": "bar",
   "rpm": "ot/min",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Nic nechyzí: veškerý olej unik zpět přes mezery.",
   "fill": "Příliš vysoká rychlost: spáry se nestihnou naplnit a dochází k kavitaci čerpadla.",
   "worn": "Zpět uniká jedna třetina oleje nebo více. Tak se chová opotřebené čerpadlo."
  },
  "strokesH": "Cesta jedné spáry",
  "parts": {
   "drive": [
    "Vedenoucí ozubené kolo",
    "Točí jí motor a ta točí druhým kolem.",
    "Při poruchě: nečistoty na zubech způsobí zpětný průtok oleje."
   ],
   "driven": [
    "Vedené ozubené kolo",
    "Otáčí se opačně a nese svou polovinu oleje.",
    "Při zablokování: dojde k přetržení hřídele nebo zastavení pohonu."
   ],
   "body": [
    "Tělo",
    "Stěna téměř dotýká zubů a uzavírá olej ve spárách.",
    "Při opotřebení: tlak tlačí ozubená kola směrem k vsuvu a drásá stěnu."
   ],
   "cover": [
    "Kryt",
    "Uzavírá konce ozubených kol. Mezera zde má stejný význam jako na špičkách.",
    "Při zakřivení: olej uniká kolem ploch ozubených kol."
   ],
   "bushes": [
    "Ložiska",
    "Přijímají boční síly, protože tlak tlačí obě kola směrem k vsuvu.",
    "Při opotřebení: ozubená kola vyjíždějí z osy a poškozují tělo."
   ],
   "seal": [
    "Těsnění hřídele",
    "Udržuje olej uvnitř tam, kde hřídel vychází z krytu.",
    "Při poruchě: čerpadlo kapká nebo nasává vzduch."
   ],
   "ports": [
    "Vstup a výstup",
    "Modrá je olej z nádrže, oranžová je olej pod tlakem.",
    "Při příliš úzkém vstupu: čerpadlo hučí a dochází k vytrhávání materiálu."
   ]
  },
  "tries": [
   [
    "Opotřebujte čerpadlo",
    "Zvětšete mezeru na špičkách z 25 na 80 µm. Únik roste s kubem mezery: 33×."
   ],
   [
    "Nahřejte olej",
    "Horký olej je řídký. Při 10 mPa·s a mezeře 50 µm ztrácí čerpadlo téměř třetinu průtoku."
   ],
   [
    "Použijte méně zubů",
    "Devět zubů místo dvanácti: pulsace průtoku je větší, 23 % místo 18 %."
   ],
   [
    "Točte pomalu",
    "Při 200 ot/min a mezeře 60 µm vše uniká zpět a na výstupu je nic."
   ]
  ],
  "modelText": [
   "Geometrie a objem jsou přesné pro pravé evolventní zuby: modul 3 mm, úhel záběru 20°. Pulsace vzniká pohybem bodu záběru zubů.",
   "Únik je laminární proudění skrze úzkou štěrbinu na špičkách zubů a na plochách kol. Roste s kubem mezery a klesá s viskozitou.",
   "Tření zahrnuje olej smýhaný v mezerách plus 3,5 % tlakového momentu. Skutečná čerpadla ztrácejí více v ložiscích a těsněních.",
   "Žlutá spára je zvýrazněna pouze pro lepší sledování. Rychlost 9 m/s je orientační hodnota."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Špička {v} při {n} ot/min",
  "lines": [
   "Fáze A",
   "Fáze B",
   "Fáze C"
  ],
  "turn": "Úhel rotoru",
  "name": "Elektrický motor",
  "title": "Jak funguje bezkomutátorový elektrický motor: interaktivní 3D model",
  "description": "Sledujte, jak proud protéká vinutím a táhne magnety. Měňte napětí, proud, počet otočů a póly a sledujte točivý moment, otáčky a zahřev.",
  "lead": "Tři skupiny cívek se zapínají postupně a magnety je táhnou. Takové motory pohánějí elektromobily, skútery, drony a nářadí.",
  "strokes": [
   [
    "Fáze A vede",
    "Cívky A nesou nejvyšší proud a táhnou nejsilněji."
   ],
   [
    "Fáze B vede",
    "Proud přešel do cívek B a magnetické pole se s ním otočilo."
   ],
   [
    "Fáze C vede",
    "Cívky C převzívají. Pak je opět na řadě A."
   ]
  ],
  "groups": [
   [
    "Stojí",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Rotuje",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Mezi nimi",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnety",
  "field": "Pole ve mezeře",
  "heat": "Zahřev",
  "temp": "Teplota",
  "slots": "Zuby statoru",
  "kt": "Točivý moment na ampere",
  "length": "Délka jádra",
  "k": {
   "rpm": "Otáčky",
   "amp": "Proud",
   "volt": "Napájecí napětí",
   "turns": "Počet otočů v cívkách",
   "poles": "Magnety"
  },
  "r": {
   "torque": "Točivý moment, N·m",
   "out": "Výkon, kW",
   "eff": "Účinnost, %",
   "i": "Reálný proud, A",
   "emf": "Zpětné napětí, V",
   "room": "Dostupné napětí, V",
   "free": "Maximální otáčky, obr./min",
   "copper": "Zahřev v mědi, W",
   "iron": "Zahřev v železe, W",
   "temp": "Teplota vinutí, °C",
   "freq": "Frekvence proudu, Hz"
  },
  "shareH": "Kam odchází výkon",
  "energy": {
   "work": "Na hřídel",
   "copper": "Měď",
   "iron": "Železo a ložiska"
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
   "hot": "Přehřátí: při dlouhé provozní době by se vinutí přehřálo na více než 155 °C. Izolace by se spálila.",
   "fast": "Žádný točivý moment: při těchto otáčkách generují magnety stejné napětí, jaké dodává napájení, takže neproteče žádný proud.",
   "weak": "Při těchto otáčkách není napětí dostatečné pro dosažení plného proudu."
  },
  "strokesH": "Proud protéká oběhem",
  "parts": {
   "stator": [
    "Jádro statoru",
    "Tenké ocelové lamely se dvanácti zuby. Vedou magnetické pole k rotoru.",
    "Pokud se lamely dotknou: stěhovavé proudy zahřívají ocel."
   ],
   "coils": [
    "Cívky",
    "Proud mění každý zub v magnet. Oranžová a modrá barva značí dva směry proudu.",
    "Pokud dojde k přepálení izolace: dojde k zkratu vinutí a motor se zastaví."
   ],
   "magnets": [
    "Magnety",
    "Severní a jižní póly se střídají. Některé cívky přitahují, jiné odpuzují.",
    "Pokud se přehřátí: trvale ztratí svou sílu."
   ],
   "rotor": [
    "Jádro rotoru",
    "Drží magnety a uzavírá magnetické pole. Otvory jej zlehčují.",
    "Pokud se magnet uvolní: drápne o stator."
   ],
   "shaft": [
    "Hřídel",
    "Převádí točivý moment ven. Čestivka zabrání sesunutí řemenice.",
    "Pokud se ohne: úzká mezera se na jedné straně uzavře."
   ],
   "bearings": [
    "Ložiska",
    "Uprostřed rotoru, jeden milimetr od zubů.",
    "Pokud se opotřebují: motor bzučí a pak se rotor dotkne statoru."
   ],
   "housing": [
    "Příhäuse",
    "Žebra odvádějí teplo do vzduchu.",
    "Pokud je znečištěné: motor se při běžném zatížení přehřeje."
   ],
   "cover": [
    "Přední kryt",
    "Drží přední ložisko a uzavírá vinutí.",
    "Pokud je uvolněný: rotor běží mimo střed."
   ]
  },
  "tries": [
   [
    "Najděte maximální otáčky",
    "Nastavte 3500 ot./min. Magnety generují vyšší napětí, než má zdroj, a točivý moment klesne."
   ],
   [
    "Namotejte méně závitů",
    "Šest závitů místo dvanácti: motor dosáhne 5000 ot./min, ale poskytne polovinu točivého momentu na ampere."
   ],
   [
    "Přetížte ho",
    "Třinásobný proud znamená trojnásobný točivý moment a téměř devítinásobné teplo v mědi."
   ],
   [
    "Snížit napětí napůl",
    "Při 24 V má motor stejný tah, ale jeho maximální otáčky jsou poloviční."
   ]
  ],
  "modelText": [
   "Proud, frekvence a pořadí vinutí jsou přesné pro ideální pohon, který udržuje proud v souladu s rotorem.",
   "Točivý moment pochází ze pole ve štelině (0,85 T), délky drátu a vinutého koeficientu: 0,866 při 8 magnetech, 0,933 při 10 a 14.",
   "Ztráty v mědi vyplývají z odporu drátu za tepla. Ztráty v železe a teplota jsou odhadovány: 0,9 °C na watt po dlouhé provozní době.",
   "Nezohledněny jsou pulzace točivého momentu, oslabení magnetů teplem a provoz nad maximálními otáčkami pomocí oslabení pole."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mechanizmy",
  "practice": "Procvičování",
  "workshop": "Ateliér převodů",
  "sheets": "Pracovní listy",
  "experiments": "Experimenty",
  "saved": "Moje experimenty",
  "glossary": "Glosář",
  "method": "Jak počítáme",
  "pricing": "Plány"
 },
 "cat": {
  "title": "Mechanizmy v 3D: motor, převody, brzda, čerpadlo, motor",
  "description": "Funkční 3D modely šesti mechanizmů a seznam všech jejich dílů. Otevřete si jakýkoli v laboratoři, rozeberte ho a změňte jeho rozměry.",
  "lead": "Každý model běží, dá se rozebrat a měnit.",
  "find": "Najít mechanizmus nebo díl",
  "parts": "Všechny díly",
  "none": "Nic nebylo nalezeno. Zkuste jiné slovo.",
  "more": "Popis"
 },
 "exp": {
  "title": "Experimenty s mechanizmy",
  "description": "Hotové experimenty: dejte kolo na led, přehřejte brzdu, opotřebujte čerpadlo, rozbijte motor. Každý se otevře v laboratoři již nastavený.",
  "lead": "Jedním klikem se vše nastaví. Poté měňte, co chcete."
 },
 "prac": {
  "title": "Procvičování: znáte díly?",
  "description": "Deset rychlých otázek na díly motoru, převodovky, diferenciálu, brzdy, čerpadla a motoru. Odpovědi se kontrolují okamžitě.",
  "lead": "Deset otázek. Rozpoznejte díl podle obrázku nebo podle jeho funkce.",
  "start": "Start",
  "which": "Jaká je to součástka?",
  "does": "Co tato součástka dělá?",
  "right": "Správně",
  "wrong": "Ne, toto je: {x}",
  "next": "Další",
  "of": "Otázka {a} z {b}",
  "score": "{a} z {b}",
  "again": "Zkus to znovu",
  "best": "Nejlepší výsledek: {a} z {b}",
  "review": "Stojí za znovu prohlédnutí",
  "all": "Všechny mechanismy"
 },
 "saved": {
  "title": "Moje experimenty",
  "description": "Experimenty, které jste si uložili v laboratoři.",
  "lead": "Jsou uloženy pouze v tomto prohlížeči. Chcete-li otevřít experiment jinde, zkopírujte jeho odkaz.",
  "empty": "Zatím zde nic není. Změňte něco v laboratoři a stiskněte Uložit.",
  "open": "Otevřít",
  "copy": "Kopírovat odkaz"
 },
 "gl": {
  "title": "Glosář mechanismů",
  "description": "Stručné vysvětlení pojmů použitých v modelech: točivý moment, převodový poměr, modul, stupień komprese, přehřátí brzd, objem a další.",
  "lead": "Každý pojem v jednom nebo dvou větách.",
  "terms": [
   [
    "Boční vůle",
    "Malá mezera mezi záběrem zubů. Bez ní by se ozubená kola při zahřátí zaklesla."
   ],
   [
    "Přehřátí brzd",
    "Ztráta brzdné síly, když se destičky příliš zahřejí."
   ],
   [
    "Kavitace",
    "Bublinky vznikající tam, kde tlak kapaliny klesne příliš nízko. Při jejich kolapsu dochází k odplácení povrchu kovu."
   ],
   [
    "Stupeň komprese",
    "Kolikrát se zmenší objem nad pístem od jeho nejnižšího do nejvyššího bodu."
   ],
   [
    "Počet záběru",
    "Kolik párů zubů v průměru pracuje současně. Musí být vyšší než jedna, jinak se převod trhá."
   ],
   [
    "Objem",
    "Objem, který čerpadlo nebo motor přesune během jednoho celého cyklu."
   ],
   [
    "Účinnost",
    "Podíl vložené energie, který se přemění na užitečnou práci."
   ],
   [
    "Koeficient tření",
    "Jak velké je tření ve srovnání se silou, která tlačí dvě plochy k sobě."
   ],
   [
    "Převodový poměr",
    "Kolikrát se otočí vstup pro jeden obrat výstupu."
   ],
   [
    "Evolventa",
    "Křivka, podle které je vykreslen zub ozubeného kola. S takovými zuby se převod otáčí plynule, i když jsou hřídele o něco dále od sebe."
   ],
   [
    "Modul",
    "Velikost zubu: dělicí průměr dělený počtem zubů. Ozubená kola se zaklesnou, pouze pokud mají stejný modul."
   ],
   [
    "Dělicí obvod",
    "Představitelný obvod, po kterém se dvě ozubená kola kutálí bez prokluzu."
   ],
   [
    "Výkon",
    "Práce vykonaná za sekundu. Při rotaci je to točivý moment vynásobený rychlostí."
   ],
   [
    "Úhel záběru",
    "Úhel, pod kterým jeden zub tlačí na druhý. Obvykle 20 stupňů."
   ],
   [
    "Záhyb",
    "Dráha pístu od jedné koncové polohy do druhé."
   ],
   [
    "Točivý moment",
    "Obratová síla: síla vynásobená délkou páky."
   ],
   [
    "Podřez",
    "Ztenčení kořene zubu u ozubených kol s malým počtem zubů. To způsobuje řezný nástroj."
   ],
   [
    "Viskozita",
    "Jak je tekutina hustá. Horký olej je řidší než studený olej."
   ]
  ]
 },
 "meth": {
  "title": "Jak Mechanica počítá",
  "description": "Co je v našich modelech přesné, co je zjednodušené a co je vynecháno, u každého mechanismu.",
  "lead": "Každé číslo má jednu ze tří značek. Níže je vysvětlení jejich významu."
 },
 "ws": {
  "title": "Generátor ozubených kol: soubory STL, DXF a SVG",
  "description": "Navrhněte dvojici ozubených kol, korunové kolo nebo planetární převod, sledujte jejich záběr a stáhněte si soubory pro 3D tisk, laserové řezání nebo CAD.",
  "h1": "Dílna ozubených kol",
  "lead": "Nastavte rozměry, sledujte záběr ozubených kol a stáhněte si soubory pro 3D tisk, laser nebo CAD.",
  "kinds": [
   "Dvě ozubená kola",
   "Ozubené kolo v korunovém kole",
   "Planetární převod"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Zuby, první kolo",
   "z2": "Zuby, druhé kolo",
   "zs": "Zuby, centrální kolo",
   "zp": "Zuby, satelit",
   "zr": "Zuby, korunové kolo",
   "n": "Počet satelitů",
   "angle": "Úhel záběru",
   "width": "Tloušťka, mm",
   "shape": "Otvor pro hřídel",
   "hole": "Velikost otvoru, mm",
   "play": "Zétka pro tisk, mm"
  },
  "shapes": [
   "Kulaté",
   "Tvar D",
   "Šestihran"
  ],
  "r": {
   "ratio": "Převodový poměr",
   "a": "Vzdálenost mezi hřídelemi, mm",
   "d1": "Vnější průměr, první, mm",
   "d2": "Vnější průměr, druhá, mm",
   "rim": "Vnější průměr korunového kola, mm",
   "contact": "Zuby v záběru",
   "zr": "Zuby na korunovém kole"
  },
  "bad": {
   "hole": "Otevření je příliš velké: sahá až k zubům.",
   "clash": "Korunové kolo musí mít alespoň deset zubů více než kolo uvnitř něj.",
   "fit": "Tento převod nelze sestavit: součet zubů centrálního kola a korunového kola musí být dělitelný počtem satelitů.",
   "touch": "Satelity se o sebe třou. Použijte méně satelitů nebo větší centrální kolo.",
   "thin": "Málo zubů: kořen je ztenčený podobně jako u skutečného frézování. Ozubené kolo funguje, ale je slabší.",
   "point": "Zuby by byly špičaté, proto jsou udělány o něco kratší."
  },
  "files": "Soubory",
  "svgT": "kontur pro výkres a laser",
  "dxfT": "kontur pro CAD a laser",
  "stlT": "tělo pro 3D tisk",
  "run": "Otáčet",
  "stop": "Zastavit",
  "link": "Kopírovat odkaz",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Tisk",
    "Nechte vůli zubů 0,1–0,2 mm. Pokud se ozubená kola zadrhávají, přidejte o něco více."
   ],
   [
    "Přesný tvar",
    "Zuby mají tvar skutečné evolventy, zatímco kořen je takový, jak jej zanechá rovná fréza. Jednotky jsou v milimetrech."
   ],
   [
    "Pevnost",
    "Tento nástroj neprověřuje, zda ozubené kolo odnese vaše zatížení."
   ]
  ]
 },
 "sh": {
  "title": "Pracovní listy z mechaniky strojů s odpověďmi",
  "description": "Vytvořte tiskové pracovní listy o motorech, převodech, brzdách, čerpadlech a motorech. Každý student má odlišná čísla a odpovědi jsou připraveny.",
  "h1": "Pracovní listy",
  "lead": "Stejné úlohy, různá čísla pro každého studenta. Odpovědi jsou na samostatné stránce.",
  "topics": "Témata",
  "count": "Zadání",
  "variants": "Varianty",
  "make": "Další čísla",
  "print": "Tisknout nebo uložit jako PDF",
  "answers": "Odpovědi",
  "variant": "Varianta {n}",
  "name": "Jméno",
  "cls": "Třída",
  "key": "S odpověďmi",
  "link": "Kopírovat odkaz",
  "pick": "Vyberte alespoň jedno téma.",
  "q": {
   "swept": [
    "Cilindr má průměr {b} mm a zdvih {s} mm. Jaký objem má pracovní zdvih pístu?",
    "cm³"
   ],
   "ratio": [
    "Píst urazí {v} cm³, zatímco v horní poloze zůstane {c} cm³. Vypočítejte stupeň komprese.",
    ""
   ],
   "piston": [
    "Zdvih je {s} mm a hřídel se otáčí rychlostí {n} ot./min. Vypočítejte průměrnou rychlost pístu.",
    "m/s"
   ],
   "sun": [
    "Planetární převod má {s} zubů na centrálním kole a {r} na korunovém kole. Korunové kolo je uchyceno a pohání se centrální kolo. O kolikrát pomaleji se otáčí unášeč satelitů?",
    ""
   ],
   "planet": [
    "Centrální kolo má {s} zubů a korunové kolo {r}. Kolik zubů má každý satelit?",
    ""
   ],
   "outer": [
    "Auto jede v zatáčce s poloměrem {r} m. Rozteč kol je 1,5 m a průměrná otáčka je {n} ot./min. Jakou rychlostí se otáčí vnější kolo?",
    "ot./min"
   ],
   "clamp": [
    "Tlak v brzdě je {p} bar a průměr pístu je {d} mm. Jakou silou tlačí na destičku?",
    "kN"
   ],
   "heat": [
    "Auto o hmotnosti {m} kg se zastaví ze snelosti {v} km/h. Kolik tepla pohltí brzda?",
    "kJ"
   ],
   "stop": [
    "Auto jede rychlostí {v} km/h a zpomaluje rychlostí {a} m/s². Vypočítejte brzdnou dráhu.",
    "m"
   ],
   "flow": [
    "Čerpadlo dopravuje {v} cm³ na otáčku při {n} ot./min. Jeho objemová účinnost je {e} %. Vypočítejte průtok.",
    "l/min"
   ],
   "hydro": [
    "Čerpadlo dopravuje {q} l/min při tlaku {p} bar. Vypočítejte výkon průtoku.",
    "kW"
   ],
   "hertz": [
    "Motor má {m} magnetů a otáčí se rychlostí {n} ot./min. Vypočítejte frekvenci proudu.",
    "Hz"
   ],
   "shaft": [
    "Motor má točivý moment {t} N·m při {n} ot./min. Vypočítejte jeho výkon.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Nákupy a vrácení peněz",
  "seller": "Prodejce",
  "title": "Tarify",
  "description": "Laboratoř je zdarma. Placený tarif přidává soubory ozubených kol pro 3D tisk a CAD, pracovní listy pro celou třídu a velké obrázky a videa modelů.",
  "lead": "Laboratoř, testování znalostí a slovník jsou zdarma pro všechny a tak zůstanou.",
  "free": "Zdarma",
  "pro": "Ateliér",
  "now": "Platby ještě nejsou otevřeny. Do té doby je všechny níže uvedené nástroje možné používat zdarma.",
  "rows": [
   [
    "Všechny mechanismy a pokusy",
    1,
    1
   ],
   [
    "Výpočet ozubených kol a SVG obrys",
    1,
    1
   ],
   [
    "Soubory STL a DXF",
    0,
    1
   ],
   [
    "Pracovní listy, jedna varianta",
    1,
    1
   ],
   [
    "Pracovní listy, až 30 variant s odpověďmi",
    0,
    1
   ],
   [
    "Obrázky do 1600 px",
    1,
    1
   ],
   [
    "4K obrázky bez pozadí a video",
    0,
    1
   ],
   [
    "Použití obrázků a souborů v placené práci",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Jeden měsíc",
   "year": "Jeden rok",
   "school": "Škola, jeden rok"
  },
  "planT": {
   "month": "jedna osoba",
   "year": "jedna osoba",
   "school": "všichni učitelé jedné školy"
  },
  "ways": {
   "card": "Karta, PayPal, Apple Pay",
   "kz": "Karta vydaná v Kazachstánu",
   "crypto": "Kryptoměna"
  },
  "pay": "Jak zaplatit",
  "have": "Mám klíč",
  "keyL": "Klíč k přístupu",
  "use": "Použít",
  "bad": "Tento klíč nefunguje. Zkontrolujte, zda jste jej zkopírovali v celosti.",
  "ok": "Ateliér je otevřen do {d}.",
  "wait": "Čekáme na potvrzení platby. Stránka se sama aktualizuje.",
  "save": "Uložte si tento klíč. Otevře nástroje na vašich ostatních zařízeních.",
  "once": "Jednorázová platba, bez automatického obnovení.",
  "back": "Pokud vám nástroj nevyhovuje, napište nám do 14 dnů a my vám vrátíme peníze.",
  "need": "K tomu je potřeba plán Ateliér.",
  "yes": "ano",
  "no": "ne"
 },
 "media": {
  "pic": "Obrázek",
  "pic4": "Obrázek 4K",
  "vid": "Video",
  "rec": "Nahrávání…",
  "no3d": "Nejdříve spusťte 3D",
  "noVid": "Tento prohlížeč neumí nahrávat video"
 },
 "site": {
  "tagline": "Vidět stroj naprzejdsko",
  "skip": "Přeskočit na obsah",
  "home": "Laboratoř",
  "lang": "Jazyk",
  "foot": "Funkční modely skutečných mechanismů. Změňte rozměr a sledujte, jak se stroj zachová.",
  "pages": {
   "about": "O projektu",
   "privacy": "Ochrana osobních údajů",
   "terms": "Podmínky",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: funkční motor, který vidíte naprzejdsko a můžete měnit",
  "description": "Pohlédněte do funkčního motoru v 3D. Skryjte nebo izolujte části, měňte kompresi, zdvih nebo časování ventilů a sledujte, jak reagují tlak, výkon a vůle.",
  "open": "Vše o tomto motoru",
  "next": "Jiný mechanismus"
 },
 "ui": {
  "play": "Spustit",
  "pause": "Pauza",
  "step": "Krok 1°",
  "speedL": "Rychlost",
  "casing": "Kovový kryt",
  "solid": "V celku",
  "glass": "Průhledný",
  "cutaway": "Přezkum",
  "open": "Rozložit",
  "spread": "Vzdálenost mezi díly",
  "reset": "Resetovat",
  "zin": "Přiblížit",
  "zout": "Oddálit",
  "full": "Celou obrazovku",
  "names": "Popisky",
  "close": "Zavřít",
  "find": "Najít díl",
  "none": "Tento díl neexistuje",
  "only": "Pouze tento",
  "all": "Všechny díly",
  "hide": "Skrýt",
  "show": "Zobrazit",
  "part": "Díl",
  "list": "Seznam dílů",
  "exp": "Co když…",
  "pick": "Vyberte díl v seznamu nebo na něj klikněte přímo v modelu.",
  "save": "Uložit",
  "share": "Odkaz",
  "csv": "Stáhnout CSV",
  "saved": "Uloženo v tomto prohlížeči",
  "noStore": "Prohlížeč neumožňuje ukládání",
  "copied": "Odkaz zkopírován",
  "copy": "Zkopírujte odkaz",
  "del": "Smazat",
  "mine": "Uložené experimenty",
  "base": "Původní verze",
  "was": "bylo",
  "tick": "Modrá čára značí původní verzi.",
  "start3d": "Spustit 3D",
  "load3d": "Načítání modelu",
  "fail3d": "Model se nenačetl. Zkontrolujte připojení a zkuste to znovu.",
  "retry": "Zkusit znovu",
  "marks": [
   "výpočet",
   "zjednodušeně",
   "orientačně"
  ],
  "marksH": "Odkud jsou tato čísla",
  "marksT": [
   "geometrie mechanismu",
   "učební model s veřejnými vzorci",
   "barva a záře, bez výpočtu"
  ],
  "res": "Výsledek",
  "lab": "Otevřít v laboratoři",
  "partsH": "Z čeho je složen",
  "how": "Co vyzkoušet",
  "model": "Jak přesný je tento model",
  "noGl": "Váš prohlížeč nemůže zobrazit 3D. Čísla a popis každé části však fungují."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Tlak",
   "Vstupní ventil",
   "Výstupní ventil"
  ],
  "turn": "Úhel klikové hřídele",
  "name": "Čtyřtaktní benzínový motor",
  "title": "Jak funguje čtyřtaktní motor: interaktivní 3D model",
  "description": "Spusťte, rozřízněte a rozeberte čtyřtaktní benzínový motor v 3D. Měňte zdvih, kompresi, škrcení a časování vačkové hřídele a sledujte výkon, tlak a ventilové vůle.",
  "lead": "Jeden válec, dva ventily, 720 stupňů otáček klikové hřídele. Vše na obrazovce se pohybuje podle stejného výpočtu.",
  "strokes": [
   [
    "Přísun",
    "Píst jde dolů a otevřený vstupní ventil vpustí směs paliva a vzduchu."
   ],
   [
    "Komprese",
    "Oba ventily jsou zavřené. Píst stlačuje směs, která se zahřívá."
   ],
   [
    "Pracovní zdvih",
    "Jiskra zapálí směs. Tlak tlačí píst dolů: je to jediný tah, který vykonává práci."
   ],
   [
    "Výfuk",
    "Výstupní ventil se otevře a stoupající píst vytlačí spálené plyny ven."
   ]
  ],
  "groups": [
   [
    "Pístová skupina",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventilový převod",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Kov a zapalování",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Průměr",
  "strokeN": "Zdvih",
  "pNow": "Tlak",
  "mps": "Průměrná rychlost",
  "k": {
   "stroke": "Rychlost pístu",
   "cr": "Stupeň komprese",
   "throttle": "Zátěž (škrcení)",
   "rpm": "Otáčky motoru",
   "timing": "Chyba časování vačkové hřídele"
  },
  "r": {
   "power": "Výkon, kW",
   "torque": "Točivý moment, N·m",
   "eff": "Účinnost, %",
   "ve": "Naplnění vzduchem, %",
   "peak": "Špičkový tlak, bar",
   "piston": "Dno pístu, °C",
   "exhaust": "Výfukové plyny, °C",
   "retard": "Zpoždění zapalování o, °",
   "clear": "Vzdálenost ventil–píst, mm",
   "cc": "Objem, cm³"
  },
  "shareH": "Kam odchází energie paliva",
  "energy": {
   "work": "Práce",
   "friction": "Tření",
   "heat": "Chlazení",
   "exhaust": "Výfuk"
  },
  "best": "až {v} při {n}",
  "tPis": "Teplota dna pístu",
  "u": {
   "mm": "mm",
   "rpm": "ot/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Ventil narazí do pístu. Při tomto časování by se skutečný motor zničil.",
   "stall": "Motor zhasne: práce plynů nestačí ani na překonání tření a čerpání vzduchu.",
   "knock": "Detonace: zapalování je již posunuto na limit, ale benzín 95 oktánů stále exploduje sám.",
   "speed": "Průměrná rychlost pístu je nad 20 m/s, což je úroveň závodních motorů."
  },
  "strokesH": "Čtyři takty",
  "parts": {
   "piston": [
    "Píst",
    "Přijímá tlak plynů a přenáší jej na ojnici. Prstence těsní prostor proti stěně válce.",
    "Pokud dojde k poruše: opotřebená kola propouštějí plyny a olej, klesá výkon a z výfuku jde kouř."
   ],
   "rod": [
    "Ojnice",
    "Spojuje píst s klikovou hřídelí a mění posuvný pohyb na rotační.",
    "Pokud dojde k poruše: zlomená ojnice obvykle prorve klikovou skříň."
   ],
   "crankshaft": [
    "Kliková hřídel",
    "Převádí tlak pístu na točivý moment. Protiváhy vyrovnávají pohybující se hmotu.",
    "Pokud dojde k poruše: opotřebovaná ložiska klepou, poté dojde k zadření hřídele."
   ],
   "flywheel": [
    "Setrvačník",
    "Ukládá energii pracovní fáze a pohání motor přes zbývající tři takty.",
    "Bez něj: jednoválcový motor by při nízkých otáčkách zhasl."
   ],
   "camshafts": [
    "Vačkové hřídele",
    "Kuželky otevírají ventily. Otáčejí se polovinnou rychlostí klikové hřídele, takže každý ventil se otevře jednou za dva oběty.",
    "Pokud dojde k poruše: opotřebelý kuželek otevírá ventil méně a ventilace válce je špatná."
   ],
   "valves": [
    "Ventily a pružiny",
    "Vpouštějí směs dovnitř a vypouštějí spálené plyny ven. Pružiny je zavírají a drží na vačkách.",
    "Pokud dojde k poruše: netěsnící ventil ztrácí kompresi; spálený ventil je nutné vyměnit."
   ],
   "timing": [
    "Rozvodový řemen",
    "Udržuje synchronizaci vačkových hřídelí s klikovou hřídelí v poměru dva k jedné.",
    "Pokud dojde k poruše: ventily se zastaví, zatímco píst se stále pohybuje, a v mnoha motorech dojde k jejich nárazu."
   ],
   "plug": [
    "Zapalovací svíčka",
    "Zapálí směs těsně předtím, než píst dosáhne horního úhlu.",
    "Pokud dojde k poruše: v válci dochází k výpadkům zapalování a neshořené palivo odchází výfukem."
   ],
   "head": [
    "Hlava válců",
    "Uzavírá válec shora a drží kanály, ventily a zapalovací svíčku.",
    "Pokud dojde k poruše: zkroucená hlava propouští plyny nebo chladicí kapalinu přes těsnění."
   ],
   "block": [
    "Blok válců",
    "Navádí píst. Chladicí kapalina protéká vodním áolem kolem válce.",
    "Pokud dojde k poruše: bez chlazení se píst rozpálí a poškrábe stěnu válce."
   ],
   "crankcase": [
    "Kliková skříň",
    "Drží ložiska klikové hřídele a olej.",
    "Pokud dojde k poruše: při nedostatku oleje se nejprve zničí ložiska."
   ]
  },
  "tries": [
   [
    "Nechte ventil narazit do pístu",
    "Zvyšte kompresi na 13 a posuňte časování vačky na −60°. Mezera klesne na nulu, což se stane při přeskočení rozvodového řemene. Motor pak má velmi malý tah."
   ],
   [
    "Vyměňte zdvih za otáčky",
    "Dlouhý zdvih poskytuje vyšší točivý moment při nízkých otáčkách. Při 7000 ot/min se válec nestihne naplnit, tření roste a výkon klesá."
   ],
   [
    "Přivřete škrtici",
    "Sledujte pokles účinnosti. Motor nyní spotřebovává práci jen na to, aby nasál vzduch kolem zavřené škrticí klapky, proto jsou benzínové motory při nízkém zatížení žravé."
   ],
   [
    "Zpustit detonaci",
    "Komprese 13, plné plyny, nízké otáčky. Zápal se posouvá stále později, aby se zachránil motor, ale u benzínu 95 oktánů to již nestačí."
   ]
  ],
  "modelText": [
   "Pohyb je přesný: píst, ojnice, ventily a vačky odpovídají reálné geometrii klikové-prachové mechaniky a plochých posunovačů.",
   "Tlak a teplota se počítají krok za krokem podle úhlu klikové hříle. Vzduch prochází przepustnicí a otevřenými ventily, směs se musí spálit, část tepla odchází do stěn a část práce bere tření. Formule jsou známé: přenos tepla podle Woschni (1967), tření podle Chene a Flynn (1965), detonace podle Douda a Eyzata (1978) pro benzín 95 oktánů.",
   "Pro kontrolu byl použit Opel C20NE: stejných 86 × 86 mm, komprese 9,2, nominálně 170 N·m a 85 kW, tedy 42,5 N·m a 21 kW na válec. Model s těmito rozměry dává až 39 N·m a 14 kW. Moment je blízký. Při vysokých otáčkách je model slabší, protože má menší ventily a nezohledňuje vlnění vzduchu ve vstupním potrubí.",
   "Zohlanění směsi, studené starty a opotřebení nejsou zahrnuty. Teploty a výkon jsou přibližné. Nepoužívejte tyto údaje pro návrh nebo opravu motoru."
  ]
 },
 "planetary": {
  "short": "Převodovka",
  "lines": [
   "Vstup",
   "Výstup"
  ],
  "turn": "Úhel vstupního hřídele",
  "name": "Planetová převodovka",
  "title": "Jak funguje planetová převodovka: interaktivní 3D model",
  "description": "Zastavte korunové kolo, unášeč satelitů nebo centrální kolo a sledujte, jak se jeden převod zpomalí nebo otáčí vzad. Měňte počet zubů a satelitů a sledujte točivý moment a zatížení zubů.",
  "lead": "Ty samé ozubená kola poskytují tři různé převodové poměry. Záleží na tom, kterou část zastavíte: automatické převodovky, akumulátorové vrtačky i větrné turbíny fungují tímto způsobem.",
  "strokes": [
   [
    "Korunové kolo je zastaveno",
    "Vstup na centrální kolo, výstup na unášeč satelitů. Největší zpomalení, otáčení ve stejném směru."
   ],
   [
    "Unášeč satelitů je zastaven",
    "Vstup na centrální kolo, výstup na korunové kolo. Satelity se otáčejí v místě a korunové kolo jde vzad: toto je zpáteční chod."
   ],
   [
    "Centrální kolo je zastaveno",
    "Vstup na korunové kolo, výstup na unášeč satelitů. Mírné zpomalení, otáčení ve stejném směru."
   ]
  ],
  "groups": [
   [
    "Ozubená kola",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Unášeč satelitů",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Kovový kryt",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Zuby",
  "dia": "Odesný průměr",
  "spin": "Otáčení na ose",
  "force": "Síla na zubech",
  "k": {
   "zs": "Zuby centrálního kola",
   "n": "Satelity",
   "torque": "Vstupní točivý moment",
   "rpm": "Vstupní otáčky"
  },
  "r": {
   "out": "Výstupní točivý moment, N·m",
   "stress": "Tlak na zub, MPa",
   "ratio": "Převodový poměr",
   "rpmOut": "Výstupní otáčky, ot/min",
   "eff": "Účinnost záběru, %",
   "loss": "Třecí teplo, W",
   "safety": "Součinitel bezpečnosti zubu",
   "hold": "Odpor stopera, N·m",
   "top": "Síla na nejzatíženějším satelitu, N",
   "planet": "Otáčky satelitů, ot/min",
   "zp": "Počet zubů satelitů",
   "gap": "Mezera mezi satelity, mm"
  },
  "shareH": "Kam odchází výkon",
  "energy": {
   "useful": "Na výstup",
   "sun": "Tření na centrálním kole",
   "ring": "Tření na korunlovém kole"
  },
  "u": {
   "mm": "mm",
   "rpm": "ot/min",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Nelze sestavit: součet zubů centrálního kola a korunlového kola musí být dělitelný počtem satelitů. Červené satelity nedosahují na zuby korunlového kola.",
   "touch": "Nelze sestavit: satelity se dotýkají. Použijte méně satelitů nebo větší centrální kolo.",
   "over": "Přetížení: tlak je nad limitem pro hálenou ocel. Dojde k vytržení zubů (pittingu).",
   "near": "Blízko limitu: rezervní kapacita je méně než 20 %."
  },
  "locked": "Převod je zaklesnutý a neotáčí se",
  "strokesH": "Tři převody v jednom",
  "ringT": "Zuby korunlového kola",
  "module": "Modul zubu",
  "range": "Redukce",
  "parts": {
   "sun": [
    "Centrální kolo",
    "Nachází se uprostřed a dotýká se všech satelitů najednou, takže se síla dělí mezi ně.",
    "Pokud dojde k poruše: její zuby jsou namáhány častěji než ostatní a obvykle vytrhájí jako první."
   ],
   "planets": [
    "Satelity",
    "Kutálí se mezi centrálním kolem a korunlovým kolem. Každý se otáčí na své ose a spolu s unášečem obchází centrální kolo.",
    "Pokud dojde k poruše: zlomený zub spadne do sousedního záběru a převod se zaklesne."
   ],
   "ring": [
    "Korunlové kolo",
    "Zuby má na vnitřní straně. Satelity na něj tlačí, když pohánějí unášeč.",
    "Pokud stopér selže: korunlové kolo se volně otáčí a výstupní točivý moment zaniká."
   ],
   "carrier": [
    "Unášeč satelitů",
    "Udržuje osy satelitů v rovnoměrných rozestupech a přenáší jejich pohyb na jeden hřídel.",
    "Pokud dojde k poruše: ohnutá osa nakloní satelit a veškeré zatížení dopadne na hranu zubu."
   ],
   "bearings": [
    "Válečkové ložisko",
    "Každý satelit se otáčí na tenkých válečcích kolem své osy. Na ložisko působí dva záběry současně.",
    "Pokud dojde k poruše: bez oleje se válečky přehřátí, satelit začne hučet a zaklesne se."
   ],
   "housing": [
    "Těleso",
    "Udržuje hřídele v jedné ose, drží olej a přebírá sílu stopéru.",
    "Pokud dojde k poruše: při uvolněných šroubech se celé těleso otočí spolu s točivým momentem."
   ],
   "cover": [
    "Přední kryt",
    "Uzavírá převodovku a drží ložisko vstupní hřídele.",
    "Pokud dojde k poruše: olej uniká přes opotřebované těsnění."
   ],
   "lock": [
    "Stopér",
    "Drží jeden ze tří členů. V automatické převodovce jej plní brzdy a spojky.",
    "Bez něj: vše se volně otáčí a výstup nemá tah."
   ]
  },
  "tries": [
   [
    "Sestavte nemožné",
    "Použijte centrální kolo se 26 zuby a tři satelity. 26 + 84 = 110 není dělitelné třemi a satelity nedosahují na zuby korunlového kola."
   ],
   [
    "Zařaď zpáteč",
    "Zastavte unášeč. Zubové převody jsou stejné, ale výstup se otáčí opačně, 3,5× pomaleji než vstup."
   ],
   [
    "Dvojnásobte satelity",
    "Šest satelitů místo tří nedvojnásobuje pevnost: kvůli nepřesnostem nese nejvíce zatížený zub 44 % více než průměr. Porovnejte se třemi satelity na stejném centrálním kole."
   ],
   [
    "Přetížení zubů",
    "Zvyšte vstupní točivý moment na 170 N·m. Koeficient bezpečnosti klesne pod jedničku. Zvětšení centrálního kola jej vrátí, ale převodový poměr se zmenší."
   ]
  ],
  "modelText": [
   "Pohyb a geometrie jsou přesné: zuby mají tvar pravé evolventy, modul 1,5 mm, úhel záběru 20°. Všechny rychlosti vyplývají z počtu zubů. Kontrola sestavení je také přesná.",
   "Tření zubů se počítá podle koeficientu ztrát Ohlendorf (1958) a třecího vzorce Schlenk (1994). Tlak na zub je podle Hertzova, limit 1240 MPa je hodnota AGMA pro cementované a hálené ocel. Nerovnoměrnost mezi satelity je 1,10 pro tři, 1,25 pro čtyři, 1,35 pro pět a 1,44 pro šest, jak v IEC 61400-4.",
   "Pro srovnání: Neugart uvádí účinnost 97–98 % u svých jednostupňových planetových převodů. Tento model má asi 99 %, protože počítá pouze tření zubů. Těsnění, ložiska a odnášení oleje tvoří zbytek.",
   "Lom zubů v kořeni, rázy, opotřebení a zahřívání oleje nejsou zahrnuty. Nepoužívejte tato čísla pro návrh převodovky."
  ]
 },
 "pagesText": {
  "about": [
   "O projektu Mechanica",
   "Mechanica je sbírka mechanismů, které fungují přímo v prohlížeči. Každý model je postaven podle vlastních rozměrů, takže při změně jednoho parametru se společně mění tvar, pohyb i čísla.",
   "U každého modelu je uvedeno, co se počítá přesně a co se zjednodušuje.",
   "Mechanica je součástí Disserio."
  ],
  "privacy": [
   "Ochrana osobních údajů",
   "Modely běží ve vašem prohlížeči. Nastavení a uložené experimenty zůstávají na vašem zařízení a neodesílají se nám.",
   "Registrace není nutná.",
   "Na některých referenčních stránkách je reklama od Google. Google může používat soubory cookie k zobrazování, měření a personalizaci reklam. Soubory cookie můžete v prohlížeči zablokovat nebo smazat a personalizaci reklam vypnout na adssettings.google.com."
  ],
  "terms": [
   "Podmínky",
   "Modely slouží pro výuku. Nepoužívejte je pro návrh, opravu nebo certifikaci strojů.",
   "Můžete odkazovat na jakoukoli stránku a ukazovat modely ve výuce."
  ],
  "contact": [
   "Kontakt",
   "Nalezli jste chybu v mechanismu nebo chcete navrhnout další? Napište na info@soavtor.org."
  ]
 },
 "nf": [
  "Tato součást chybí",
  "Na této adrese žádná stránka není. V tomto motoru chybí píst, takže se nikam také neodjede.",
  "Do laboratoře"
 ]
};
