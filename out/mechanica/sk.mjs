// Slovak. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferenciál",
  "lines": [
   "Ľavé koleso",
   "Pravé koleso"
  ],
  "turn": "Uhol pohonnou hriadeľou",
  "name": "Diferenciál",
  "title": "Ako funguje diferenciál: interaktívny 3D model",
  "description": "Prejdite mostom v zatáčke, dajte jedno koleso na ľad a zablokujte diferenciál. Sledujte, ako sa menia otáčky, krútiaci moment a ťah každého kolesa.",
  "lead": "V zatáčke musí vonkajšie koleso uraziť dlhšiu dráhu než vnútorné. Diferenciál im umožňuje otáčať sa rôznou rýchlosťou a stále poháňa obidva.",
  "strokes": [
   [
    "Voľný",
    "Kolesá sa môžu otáčať rôznou rýchlosťou, ale obidva majú vždy rovnaký krútiaci moment."
   ],
   [
    "Zablokovaný",
    "Obidva kolesá sa otáčajú ako jedno. Koleso so sférou (s gripom) môže prevziať takmer celý krútiaci moment."
   ]
  ],
  "groups": [
   [
    "Finálny převod",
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
  "zc": "Zubov",
  "spin": "Otáčky",
  "leftW": "Ľavé koleso",
  "rightW": "Pravé koleso",
  "final": "Prevodový pomer motu",
  "track": "Vzdialenosť medzi kolesami",
  "k": {
   "turn": "Polomer zatáčky",
   "left": "Sféra, ľavé koleso",
   "right": "Sféra, pravé koleso",
   "torque": "Krútiaci moment na hriadeľu",
   "speed": "Rýchlosť auta",
   "lock": "Diferenciál"
  },
  "r": {
   "pull": "Ťah mostu, N",
   "tr": "Krútiaci moment vpravo, N·m",
   "tl": "Krútiaci moment vľavo, N·m",
   "nl": "Ľavé koleso, ot/min",
   "nr": "Pravé koleso, ot/min",
   "cage": "Unášač satelitov, ot/min",
   "spider": "Satelity na osi, ot/min",
   "hill": "Sklon, ktorý auto 1600 kg zvláčne, %",
   "used": "Krútiaci moment prenosaný na cestu, %",
   "scrub": "Nakovanie medzi kolesami, N·m"
  },
  "shareH": "Ktoré koleso dostáva výkon",
  "energy": {
   "left": "Ľavému",
   "right": "Pravému"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "ot/min",
   "turns": "ot.",
   "straight": "rovno"
  },
  "warn": {
   "spin": "Jedno koleso šmýka. Druhé nedostáva viac momentu než šmýtajúce koleso, takže auto takmer neťahne.",
   "both": "Obidva kolesá šmýkajú: moment je väčší, než dokáže udržať cesta.",
   "wind": "Zablokované v zatáčke: kolesá sa nemôžu otáčať rôznou rýchlosťou, takže pneumatiky šmýkajú a v moste vzniká nakonanie."
  },
  "strokesH": "Voľný a zablokovaný",
  "parts": {
   "pinion": [
    "Vedená ozubená farba",
    "Prenáša otáčky pohonnej hriadeľou do mostu a otáča ich o 90°.",
    "Ak dojde k poruchě: opotrená ozubená farba vŔve pod zaťaženiem a následne stratí zuby."
   ],
   "crown": [
    "Korunové koleso",
    "Má takmer štyrikrát viac zubov ako ozubená farba, takže sa otáča pomalšie a s väčším krútiacim momentom.",
    "Ak dojde k poruchě: most stuká raz na obrat a prenos pohonu sa stratí."
   ],
   "cage": [
    "Unášač satelitov",
    "Je pripevnený k korunovému kolesu a nesie so sebou satelity.",
    "Ak dojde k poruchě: ozubená kolieska stratia osowość a poškodia sa."
   ],
   "spiders": [
    "Satelity",
    "Na rovnej ceste sa neotáčajú na svojej osi. V zatáčke sa otáčajú: jedno koleso spomalujú a druhé zrýchľujú.",
    "Ak dojde k poruchě: po dlhým šmýkaní bez dostatočného mazania sa zakliesnia na osi."
   ],
   "sides": [
    "Bočné dişové kolesá",
    "Jedno pre každé koleso. Obe sa dotykajú tých istých satelitov, takže oba prijímajú rovnaký krútiaci moment.",
    "Ak jedno zlyhá: žiadne koleso nie je poháňané."
   ],
   "shafts": [
    "Poloosy",
    "Prenášajú krútiaci moment od bočných dişových kolies k kolesám.",
    "Ak jedno praskne: voľný diferenciál prestane poháňať obidva kolesá."
   ],
   "wheels": [
    "Kolesá",
    "Biele bodky ukazujú, o koľko sa každé koleso otočilo.",
    "Ak majú pneumatiky odlišnú veľkosť: satelity sa neustále otáčajú a opadávajú."
   ],
   "housing": [
    "Mostový obal",
    "Drží dişové kolesá na mieste, udržuje olej a nesie hmotnosť vozidla.",
    "Ak dojde k poškodeniu: olej uniká cez tesnenia a dişové kolesá pracujú na sucho."
   ]
  },
  "tries": [
   [
    "Vojdite do ostrou zatáčky",
    "Nastavte poloměr na 5 m. Vonkajšie koleso sa otáča o 35 % rýchlejšie ako vnútorné a krútiaci moment zostáva rovnaký."
   ],
   [
    "Dajte koleso na ľad",
    "Znížte trakciu ľavého kolesa na 0,05. Pravé koleso stojí na suchej ceste, ale trakcia klesne na 400 N."
   ],
   [
    "Zablokujte",
    "To isté ľado na rovnej ceste, ale s blokovaním. Suché koleso preberie krútiaci moment a trakcia sa vráti na 1804 N."
   ],
   [
    "Zablokujte v zatáčke",
    "Tu je blokovanie nevýhodou: pneumatiky musia prosližovať a kolesá pracujú proti sebe."
   ]
  ],
  "modelText": [
   "Otáčky sú presné: vyplývajú z počtu zubov, poloměru otáčky a 1,5 m medzi kolesami. Zubá sú skutočné kužeľové dişové kolesá.",
   "Krútiaci moment je zjednodušený. Voľný diferenciál ho delí rovnomerne a limit určuje koleso s menšou trakciou. Na každé koleso připadá 4000 N a má poloměr 0,31 m.",
   "Rýchlosť roztočenia prosližného kolesa je len ilustračná. Neberie sa do úvahy trenie v dişových kolesách, prosližovanie pneumatik a prenos hmotnosti v zatáčke. Pri blokovaní v zatáčke je odpor odhadnutý podľa trakcie slabšej pneumatiky.",
   "Skutočné diferenciály s obmedzenou trakciou pracujú medzi týmito dvoma stavmi."
  ]
 },
 "brake": {
  "short": "Brzda",
  "step": "Krok",
  "lines": [
   "Rýchlosť",
   "Teplota kotúča"
  ],
  "turn": "Brzdný moment",
  "name": "Kotúčová brzda",
  "title": "Ako funguje kotúčová brzda: interaktívny 3D model",
  "description": "Zastavte auto pri akejkoľvek rýchlosti a uvidíte, kam odchádza energia. Menite tlak, veľkosť kotúča a piestra, opakujte brzdenie a sledujte, ako brzda má menšiu účinnosť v dôsledku tepla.",
  "lead": "Brzda premieňa pohyb na teplo. Stlačíte pedál a v priebehu niekoľkých sekúnd kotúč pohltí všetku energiu, ktorú motor dal autu.",
  "strokes": [
   [
    "Prvá tretina",
    "Teraz odchádza viac ako polovica energie, pretože energia rastie s kvadratom rýchlosti."
   ],
   [
    "Druhá tretina",
    "Auto ide pomalšie, takže sa kotúč menšie zahrieva."
   ],
   [
    "Posledná tretina",
    "Zostala približne jedna desiata časti energie."
   ]
  ],
  "groups": [
   [
    "Otáča sa s kolesom",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Stláča",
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
  "thick": "Hrúbka",
  "muN": "Najmenšie trenie",
  "clampN": "Sila stlačenia",
  "press": "Tlak",
  "mass": "Zaťaženie na toto koleso",
  "k": {
   "speed": "Rýchlosť",
   "bar": "Brzdný tlak",
   "disc": "Priemer disku",
   "bore": "Priemer piestu",
   "stops": "Počet brzdení v rade"
  },
  "r": {
   "dist": "Brzdná dráha, m",
   "peak": "Najteplejšie miesto, °C",
   "time": "Čas, s",
   "decel": "Priemerné spomalenie, g",
   "clamp": "Sila stlačenia, kN",
   "torque": "Brzdný moment, N·m",
   "power": "Výkon na začiatku, kW",
   "heat": "Teplo pri jednom brzdení, kJ",
   "bulk": "Disk po brzdení, °C",
   "mu": "Najmenšie trenie brzdných destičiek"
  },
  "shareH": "Keď sa uvoľňuje energia",
  "energy": {
   "first": "Prvá tretina",
   "second": "Druhá tretina",
   "third": "Posledná tretina"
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
   "never": "Auto sa nezastaví do 90 sekúnd.",
   "fade": "Fading: destičky sú príliš horúce a majú menší grip. Brzda sa tlačí rovnako, ale dráha sa predlžuje.",
   "slip": "Pneumatika je na limite. Vyšší tlak už nezkráti zastavenie; tu by zaskočila ABS."
  },
  "strokesH": "Jedno brzdenie v troch častiach",
  "parts": {
   "disc": [
    "Brzdný kotúč",
    "Otáča sa s kolesom a prijíma teplo. Kanály medzi poloviacami disku pumpujú vzduch.",
    "Ak dojde k zlyhaniu: prehriaty disk sa deformuje a pedál vibruje."
   ],
   "pads": [
    "Brzdné destičky",
    "Dva bloky stláčajú disk z oboch strán. Ich trenie vytvára brzdný moment.",
    "Ak sa opotrebujú: kov trenie o kov a drážkuje disk."
   ],
   "piston": [
    "Piest",
    "Výsledná kvapalina ho vysúva a on přitlačí vnútornú destičku k disku.",
    "Ak sa zasekne: destička stále trenie a disk sa prehrieva."
   ],
   "caliper": [
    "Plávajúci brzdný strmeň",
    "Keď piest tlačí jedným smerom, strmeň sa posúva opačným smerom a stiahne vonkajšiu destičku.",
    "Ak sa zasekne: pracuje a rychle sa opotrebúva len jedna destička."
   ],
   "bracket": [
    "Držiak a čapy",
    "Upevňuje strmeň k osi a umožňuje mu klzať na dvoch čapoch.",
    "Ak zardzievajú čapy: strmeň sa neposadne presne na disku."
   ],
   "line": [
    "Brzdná hadička",
    "Prenáša tlak od pedála. Kvapalina sa takmer nesťahuje, takže sila dorazí okamžite.",
    "Ak sa dostane vzduch alebo para: pedál klesne k podlahe a brzda nefunguje."
   ],
   "hub": [
    "Náboj",
    "Spojí disk, koleso a ložisko.",
    "Ak je ložisko opotrebované: koleso hučí a disk vibruje."
   ]
  },
  "tries": [
   [
    "Dvojnásobte rýchlosť",
    "Brzdite zo 200 km/h namiesto 100. Dráha je približne štyrikrát dlhšia: 268 m namiesto 64 m."
   ],
   [
    "Prehriať brzdy",
    "Desať brzdení v rade. Disk dosiahne 550 °C a posledná dráha je takmer o 50 % dlhšia ako prvá."
   ],
   [
    "Tlačte silnejšie",
    "Pri 120 bar dosiahne pneumatika svoj limit. Vzdialenost je 41 m, a pri 100 bar je to isto."
   ],
   [
    "Nasaďte väčší kotúč",
    "Päťdesiatich zastavení s kotúčom 360 mm. Má väčšiu hmotnosť a dlhší pákový efekt: 54 m namiesto 95 m."
   ]
  ],
  "modelText": [
   "Sila stlačenia je presná: tlak vynásobený plochou piestu. Vonkajšia brzdná platnička je stlačená tou samou silou.",
   "Zastavenie sa vypočítava v malých krokoch: rýchlosť, vzdialenosť a teplo, ktoré odovzdáva kotúč. Na koleso pôsobí 400 kg, pri chápaní pneumatiky je koeficient 0,95 a všetko teplo odovzdáva kotúč.",
   "Tarcie brzdných platničiek je 0,40 do 350 °C a potom k Isto 650 °C klesá na polovicu. Toto je typická krivka, nie konkrétny produkt. Skutecné platničky sa výrazne líšia.",
   "Kotúč je z šedého liatiny. Povrchová teplota sa vypočíta podľa vzorca pre tepelný tok v hrubom tele, takže ide o odhad. Hotlé miesta, rýchlosť vzduchu a prenos hmotnosti dopredu nie sú zahrnuté."
  ]
 },
 "pump": {
  "short": "Čerpadlo",
  "lines": [
   "Výdavok",
   "Priemerný"
  ],
  "turn": "Uhol vedúceho ozubeného kola",
  "name": "Zubové čerpadlo",
  "title": "Ako funguje zubové čerpadlo: interaktívny 3D model",
  "description": "Sledujte olej okolo ozubených kolies a zistite, prečo netečie späť. Menite tlak, otáčky, voľu a viskozitu oleja a sledujte výdavok a účinnosť.",
  "lead": "Dva ozubené kolá niesú olej po vonkajšej strane a tam, kde sa stretávajú, blokujú cestu späť. Takéto čerpadlá dávkujú olej v motoroch, bagbachoch a lisoch.",
  "strokes": [
   [
    "Vytlačované",
    "Zub sa vnikne do záhybu a vytlačí olej do výstupu."
   ],
   [
    "Naplnené",
    "Zubá sa rozostavia, priestor sa zväčšuje a olej priteká cez vstup."
   ],
   [
    "Prenesené nahor",
    "Stena zakrýva voľu. Olej sa pohybuje spolu s ozubeným muchom."
   ],
   [
    "Prichádzajúce k výstupu",
    "Záhyb dosiahne výstup a narazí na vysoký tlak."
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
    "Telo čerpadla",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Podpory",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Zuby",
  "dia": "Vonkajší priemer",
  "load": "Zaťaženie ozubeného kola",
  "module": "Modul zuba",
  "k": {
   "bar": "Tlak",
   "rpm": "Otáčky",
   "gap": "Voľa na špičke zuba",
   "oil": "Viskozita oleja",
   "z": "Zuby",
   "width": "Šírka ozubeného kola"
  },
  "r": {
   "real": "Výdavok, l/min",
   "eff": "Účinnosť, %",
   "V": "Objem, cm³ na otáčku",
   "leak": "Vzpeeť späť, l/min",
   "ev": "Objemová účinnosť, %",
   "torque": "Krútiaci moment na hriadeľu, N·m",
   "pin": "Vstupný výkon, kW",
   "out": "Hydraulický výkon, kW",
   "ripple": "Pulzácia výdavku, %",
   "speed": "Rýchlosť špičiek zubov, m/s",
   "force": "Bočná sila na ozubenom kole, kN"
  },
  "shareH": "Kam odchádza výkon",
  "energy": {
   "oil": "Do oleja",
   "leak": "Úniky",
   "drag": "Tarcie"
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
   "dry": "Nič nevychádza: všetok olej uniká späť cez voľu.",
   "fill": "Príliš rýchlo: zárezky sa môžu nestihnuť naplniť a začne dochádzať k kavitácii v čerpadle.",
   "worn": "A treťina alebo viac oleja uniká späť. Tak sa správa opotrené čerpadlo."
  },
  "strokesH": "Cesta jedného zárezku",
  "parts": {
   "drive": [
    "Vedené ozubené koleso",
    "To otáča motor a to otáča druhé ozubené koleso.",
    "Ak dojde k poruchy: škrabance na zuboch spôsobené nečistotami nechávajú olej uniknuť späť."
   ],
   "driven": [
    "Vedené ozubené koleso",
    "Otáča sa v protismere a nesie svoju polovicu oleja.",
    "Ak sa zasekne: hriadeľ sa zlome alebo sa zastaví pohon."
   ],
   "body": [
    "Telo",
    "Stena takmer dotýra zuby a uzavrie olej v zárezkoch.",
    "Ak sa opotrebuje: tlak dotlačí ozubené kolieska smerom k vstupe a one škrabú stenu."
   ],
   "cover": [
    "Kryt",
    "Uzaviera konce ozubených kolies. Voľa je tu rovnako dôležitá ako na špičkách zubov.",
    "Ak sa ohne: olej uniká cez čeľele voňajúce plochy ozubených kolies."
   ],
   "bushes": [
    "Ložiská",
    "Prenášajú bočný nápor, pretože tlak dotláča oba ozubené kolieska smerom k vstupe.",
    "Ak sa opotrebujú: ozubené kolieska sa vychýlia zo stredu a poškodia telo."
   ],
   "seal": [
    "Hriadeľové tesnenie",
    "Udržuje olej vo vnútri tam, kde hriadeľ vychádza z krytu.",
    "Ak dojde k poruche: čerpadlo kvapká alebo nasáva vzduch."
   ],
   "ports": [
    "Vstup a výstup",
    "Modrá je olej z nádrže, oranžová je olej pod tlakom.",
    "Ak je vstup príliš úzky: čerpadlo hučí a dochádza k odrazení povrchu kovu."
   ]
  },
  "tries": [
   [
    "Opotrebujte čerpadlo",
    "Zväčšte voľu na špičkách z 25 na 80 µm. Únik rastie s kubom voľy: 33-krát."
   ],
   [
    "Ohrejte olej",
    "Teplý olej je riedký. Pri 10 mPa·s a voľne 50 µm stráca čerpadlo takmer tretinu výkonu."
   ],
   [
    "Použite menej zubov",
    "Deväť zubov namiesto dvanástich: pulsácia výtlačku je väčšia, 23 % namiesto 18 %."
   ],
   [
    "Otáčajte pomaly",
    "Pri 200 ot/min a voľne 60 µm všetko uniká späť a na výstupe je prázdno."
   ]
  ],
  "modelText": [
   "Geometria a objem je presný pri skutočných evolventných zuboch: modul 3 mm, uhol záběru 20°. Pulsácia vzniká pohybom kontaktného bodu zubov.",
   "Únik je laminárny tok cez úzku szczelinu na špičkách zubov a na čeľele ozubených kolies. Rastie s kubom voľy a klesá s viskozitou.",
   "Tarcie zahŕňa olej posunutý v voľnách plus 3,5 % od tlakového momentu. Skutočné čerpadlá strácajú viac v ložiskách a tesneniach.",
   "Žltá voľna je zvýraznená len preto, aby bolo možné sledovať jej pohyb. Limit rýchlosti 9 m/s je orientačný údaj."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Špička {v} pri {n} ot/min",
  "lines": [
   "Fáza A",
   "Fáza B",
   "Fáza C"
  ],
  "turn": "Uhol rotora",
  "name": "Elektrický motor",
  "title": "Ako funguje bezuhlíkový elektrický motor: interaktívny 3D model",
  "description": "Sledujte, ako prúd tečie cievkami a ťahá magnety. Menite napätie, prúd, počet vinutí a póly a sledujte krútiaci moment, otáčky a zahrievanie.",
  "lead": "Tri skupiny ciev sa zapínajú postupne a magnety ich nasledujú. Takto sa pohnútia elektromobily, kolieská, drony aj náradie.",
  "strokes": [
   [
    "Fáza A vedie",
    "Cievky A majú najsilnejší prúd a najviac ťahajú."
   ],
   [
    "Fáza B vedie",
    "Prúd sa presunul do cievok B a pole sa s ním otočilo."
   ],
   [
    "Fáza C vedie",
    "Pracujú cievky C. Potom je znova na rade A."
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
    "Medzi nimi",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnety",
  "field": "Pole v medzere",
  "heat": "Zahrievanie",
  "temp": "Teplota",
  "slots": "Zuby statoru",
  "kt": "Krútiaci moment na ampér",
  "length": "Dĺžka jadra",
  "k": {
   "rpm": "Otáčky",
   "amp": "Prúd",
   "volt": "Napätie napájania",
   "turns": "Vinutí v cievke",
   "poles": "Magnety"
  },
  "r": {
   "torque": "Krútiaci moment, N·m",
   "out": "Výkon, kW",
   "eff": "Účinnosť, %",
   "i": "Reálny prúd, A",
   "emf": "Protivolné napätie, V",
   "room": "Dostupné napätie, V",
   "free": "Maximálne otáčky, obr/min",
   "copper": "Zahrievanie v miedi, W",
   "iron": "Zahrievanie v železe, W",
   "temp": "Teplota vinutia, °C",
   "freq": "Frekvencia prúdu, Hz"
  },
  "shareH": "Kam odchádza výkon",
  "energy": {
   "work": "Na hriadeľ",
   "copper": "Meď",
   "iron": "Železo a ložiská"
  },
  "u": {
   "rpm": "obr/min",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Prerehovanie: pri dlhodej práci by sa vinutie zahrialo na viac ako 155 °C. Izolácia by sa spálila.",
   "fast": "Žiadny krútiaci moment: pri týchto otáčkach magnety generujú toľko napätia, koľko dodáva napájanie, takže prúd neteče.",
   "weak": "Pri týchto otáčkach nie je napätie dostatočné na vytvorenie plného prúdu."
  },
  "strokesH": "Prúd tečie po obvode",
  "parts": {
   "stator": [
    "Jadro statoru",
    "Tenké oceľové lamely s dvanástimi zubmi. Vedú magnetické pole k rotoru.",
    "Ak sa lamely dotknú: bludné prúdy zahrievajú oceľ."
   ],
   "coils": [
    "Cievky",
    "Prúd premieňa každý zub na magnet. Oranžová a modrá ukazujú dva smerov prestavania prúdu.",
    "Ak sa spálí izolácia: vinutia sa skratujú a motor sa zastaví."
   ],
   "magnets": [
    "Magnety",
    "Severný a južný póly sa striedajú. Niektoré cievky priťahujú, iné odrážajú.",
    "Ak sa prehriajú: navždy stratia svoju silu."
   ],
   "rotor": [
    "Jadro rotora",
    "Drží magnety a uzatvára magnetické pole. Otvory ho zľahčujú.",
    "Ak sa magnet uvoľní: bude drieť o stator."
   ],
   "shaft": [
    "Hriadeľ",
    "Prenáša krútiaci moment. Čingel zabraňuje pootáčaniu remeňovca.",
    "Ak sa ohne: úzka medzera sa na jednej strane zatvorí."
   ],
   "bearings": [
    "Ložiská",
    "Rotor držte presne v strede, jeden milimeter od zubov.",
    "Ak sa opotrebia: motor bude bzučať a potom sa rotor dotkne statoru."
   ],
   "housing": [
    "Telo",
    "Rebra odvádzajú teplo do vzduchu.",
    "Ak je zanesené nečistotami: motor sa pri bežnom obťažení prehrieva."
   ],
   "cover": [
    "Predná krytka",
    "Drží predné ložisko a zakrýva vinutia.",
    "Ak sa uvoľní: rotor sa vychýli mimo osi."
   ]
  },
  "tries": [
   [
    "Nájdite maximálnu otáčku",
    "Nastavte 3500 ot/min. Magnéty generujú vyššie napätie, než má napájanie, a krútiaci moment klesne."
   ],
   [
    "Naviajte menej závitov",
    "Šesť závitov namiesto dvanástich: motor dosiahne 5000 ot/min, ale poskytne polovičný krútiaci moment na ampere."
   ],
   [
    "Preťažte ho",
    "Trojnásobný prúd znamená trojnásobný krútiaci moment a takmer devťnásobné zahrievanie meďi."
   ],
   [
    "Znížte napätie na polovicu",
    "Pri 24 V má motor rovnaký ťah, ale jeho maximálna otáčka je polovičná."
   ]
  ],
  "modelText": [
   "Prúd, frekvencia a poradie vinutí sú presné pre ideálny pohon, ktorý udržiava prúd v synchronizácii s rotorom.",
   "Krútiaci moment pochádza z poľa v medzere (0,85 T), dĺžky drôtu a vinutého koeficientu: 0,866 pri 8 magnetoch, 0,933 pri 10 a 14.",
   "Cuťové straty vyplývajú z odporu teplého drôtu. Železné straty a teplota sú odhadované: 0,9 °C na watt po dlhom chode.",
   "Nie sú zohmänuté pulzácie krútiaceho momentu, oslabenie magnetov v dôsledku tepla a chod nad maximálnou otáčkou prostredím oslabovania poľa."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mechanizmy",
  "practice": "Cvičenie",
  "workshop": "Zubové díleň",
  "sheets": "Pracovné listy",
  "experiments": "Experimenty",
  "saved": "Moje experimenty",
  "glossary": "Gloszáre",
  "method": "Ako to počítame",
  "pricing": "Plány"
 },
 "cat": {
  "title": "Mechanizmy v 3D: motor, prevody, brzda, čerpadlo, elektromotor",
  "description": "Funkčné 3D modely šiestich mechanizmov a zoznam všetkých ich častí. V laboratóriu si otvorte ktorýkoľvek, rozoberte ho a zmeňte jeho rozmery.",
  "lead": "Každý model funguje, dá sa rozobrať a upraviť.",
  "find": "Nájsť mechanizmus alebo časť",
  "parts": "Všetky časti",
  "none": "Nič sa nenašlo. Skúste iné slovo.",
  "more": "Popis"
 },
 "exp": {
  "title": "Experimenty s mechanizmami",
  "description": "Hotové experimenty: postavte koleso na ľad, prehrajte brzdu, opotrebujte čerpadlo, poraďte motor. Každý sa otvára v laboratóriu už nastavený.",
  "lead": "Jedným kliknutím sa všetko nastaví. Potom si môžete zmeniť, čo chcete."
 },
 "prac": {
  "title": "Cvičenie: poznáte časti?",
  "description": "Desať rýchlych otázok o častiach motora, prevodovky, diferenciálu, brzdy, čerpadla a elektromotora. Odpovede sa kontrolujú okamžite.",
  "lead": "Desať otázok. Rozpoznajte časť podľa obrázka alebo podľa jej funkcie.",
  "start": "Štart",
  "which": "Čo je to za deť,",
  "does": "Čo robí táto časť?",
  "right": "Správne",
  "wrong": "Nie, toto je: {x}",
  "next": "Ďalej",
  "of": "Otázka {a} z {b}",
  "score": "{a} z {b}",
  "again": "Skúsiť znova",
  "best": "Najlepší výsledok: {a} z {b}",
  "review": "Oplatí sa pozrieť znova",
  "all": "Všetky mechanizmy"
 },
 "saved": {
  "title": "Moje experimenty",
  "description": "Experimenty, ktoré ste si uložili v laboratóriumi.",
  "lead": "Sú uložené len v tomto prehliadači. Ak chcete otvoriť experiment inde, skopírujte jeho odkaz.",
  "empty": "Tu zatiaľ nič nie je. Zmeňte niečo v laboratóriumi a stlačte Uložiť.",
  "open": "Otvoriť",
  "copy": "Skopírovať odkaz"
 },
 "gl": {
  "title": "Gloszáre mechanizmov",
  "description": "Krátke vysvetlenia termínov použitých v modeloch: krútiaci moment, prevodový pomer, modul, kompresia, brzdné trenie, objem a ďalšie.",
  "lead": "Každý termín v jednej alebo dvoch vetách.",
  "terms": [
   [
    "Bočná vôľa",
    "Malá medzera medzi ozubenými kolieskami v zábere. Bez nej by sa ozubené kolieska pri nahriatí zakliesnili."
   ],
   [
    "Brzdné trenie",
    "Zánik brzdnej sily, keď sa brzdné platničky príliš prehriava."
   ],
   [
    "Kavitácia",
    "Bubliny, ktoré vznikajú tam, kde je tlak kvapaliny príliš nízky. Pri ich kolapse drásajú kov."
   ],
   [
    "Kompresia",
    "Koľkokrát sa zmenší objem nad piestom od jeho najnižšieho po najvyšší bod."
   ],
   [
    "Koeficient zábru",
    "Koľko párov zubov v priemere pracuje súčasne. Musí to byť viac ako jedna, inak sa prevod poriadky trasie."
   ],
   [
    "Objem",
    "Objem, ktorý čerpadlo alebo motor presunie za jeden celý cyklus."
   ],
   [
    "Účinok",
    "Podiel vloženej energie, ktorý sa prejaví ako užitočná práca."
   ],
   [
    "Koeficient trenia",
    "Aké je trenie v porovnaní s silou, ktorá tlačia dve plochy proti sebe."
   ],
   [
    "Prevodový pomer",
    "Koľkokrát sa otočí vstup pri jednom otočení výstupu."
   ],
   [
    "Evolventa",
    "Krivka, podľa ktorej je obkresnutý zub ozubeného kolieska. S ňou sa prevod otáča plynule, aj keď sú valiače o niečo ďalej od siebie."
   ],
   [
    "Modul",
    "Veľkosť zubu: obvodový priemer vydelený počtom zubov. Ozubené kolieska do siebie zapadnú len, ak majú rovnaký modul."
   ],
   [
    "Obvodový priemer",
    "Imajinárny obvod, po ktorom sa dve ozubené kolieska pohybujú bez poľahovania."
   ],
   [
    "Výkon",
    "Práca vykonaná za sekundu. Pri rotácii je to krútiaci moment vynásobený rýchlosťou."
   ],
   [
    "Uhol zábru",
    "Uhol, pod ktorým jeden zub tlačí na druhý. Zvyčajne 20 stupňov."
   ],
   [
    "Záber",
    "Dráha pistľa od jedného konca k druhému."
   ],
   [
    "Krútiaci moment",
    "Obotáca sila: sila vynásobená délkou páky."
   ],
   [
    "Podrez",
    "Zúženie u koreňa zubu pri ozubených kolieskach s malým počtom zubov. Odstraňuje ho rezací nástroj."
   ],
   [
    "Viskozita",
    "Koľko je kvapalina hustá. Teplý olej je tekutší ako studený olej."
   ]
  ]
 },
 "meth": {
  "title": "Ako počíta Mechanica",
  "description": "Čo je v našich modeloch presné, čo je zjednodušené a čo je vynechané, pre každý mechanizmus.",
  "lead": "Každé číslo má jednu z troch nálepiek. Nižšie je uvedené, čo za nimi stojí."
 },
 "ws": {
  "title": "Generátor ozubení: súbory STL, DXF a SVG",
  "description": "Navrhli pár ozubení, koronové koleso alebo satelitný prevod, sledujte ich záber a stiahnite si súbory pre 3D tlač, laserové rezanie alebo CAD.",
  "h1": "Zobovacia dielňa",
  "lead": "Nastavte veľkosť, sledujte záber ozubení a získajte súbory pre 3D tlačiarne, laser alebo CAD.",
  "kinds": [
   "Dve ozubená kolesá",
   "Ozubené koleso v obruči",
   "Satelitný prevod"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Zuby, prvé koleso",
   "z2": "Zuby, druhé koleso",
   "zs": "Zuby, centrálne koleso",
   "zp": "Zuby, satelit",
   "zr": "Zuby, korunové koleso",
   "n": "Počet satelitov",
   "angle": "Uhlolam z zábru",
   "width": "Hrúbka, mm",
   "shape": "Otvor pre hriadeľ",
   "hole": "Veľkosť otvoru, mm",
   "play": "Záber zubov pre tlač, mm"
  },
  "shapes": [
   "Kruhové",
   "Tvar D",
   "Šesťboké"
  ],
  "r": {
   "ratio": "Prevodový pomer",
   "a": "Vzdialenosť medzi hriadeľmi, mm",
   "d1": "Vonkajší priemer, prvé, mm",
   "d2": "Vonkajší priemer, druhé, mm",
   "rim": "Vonkajší priemer korunového kolesa, mm",
   "contact": "Zuby v zábere",
   "zr": "Zuby na korunovom kolesi"
  },
  "bad": {
   "hole": "Otvor je príliš veľký: dosahuje až k zubom.",
   "clash": "Korunové koleso musí mať aspoň o desať zubov viac ako ozubené koleso vo vnútri.",
   "fit": "Tento prevod nie je možné zmontovať: súčet zubov centrálneho kolesa a korunového kolesa musí byť deliteľný počtom satelitov.",
   "touch": "Satelity sa do seba dotýkajú. Použite ich menej alebo zväčšte centrálne koleso.",
   "thin": "Málo zubov: koreň je zúlený spôsobom, akým ho vyfrézuje skutočný nástroj. Ozubené koleso funguje, ale je slabšie.",
   "point": "Zuby by boli špicaté, preto sú vyrobené o niečo kratšie."
  },
  "files": "Súbory",
  "svgT": "obrys pre výkres a laser",
  "dxfT": "obrys pre CAD a laser",
  "stlT": "telo pre 3D tlač",
  "run": "Točiť",
  "stop": "Stop",
  "link": "Skopírovať odkaz",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Tlač",
    "Nechajte záber zubov 0,1–0,2 mm. Ak sa ozubená kolesá zakopávajú, pridajte o niečo viac."
   ],
   [
    "Presný tvar",
    "Zuby sú skutočné evolventné a koreň je taký, ako ho zanechá rovinný nástroj. Jednotky sú v milimetroch."
   ],
   [
    "Pevnosť",
    "Tento nástroj neskúma, či ozubené koleso odnesie vaše zaťaženie."
   ]
  ]
 },
 "sh": {
  "title": "Pracovné listy z mechaniky s odpoveďami",
  "description": "Vytvorte tlačiteľné pracovné listy o motoroch, prevodoch, brzdách, čerpadlách a elektromotoroch. Každý študent má iné čísla a odpovede sú pripravené.",
  "h1": "Pracovné listy",
  "lead": "Rovnaké úlohy, iné čísla pre každého študenta. Odpovede sú na samostatnej strane.",
  "topics": "Témy",
  "count": "Zadania",
  "variants": "Varianty",
  "make": "Iné čísla",
  "print": "Tlačiť alebo uložiť ako PDF",
  "answers": "Odpovede",
  "variant": "Variant {n}",
  "name": "Meno",
  "cls": "Trieda",
  "key": "S odpoveďami",
  "link": "Kopírovať odkaz",
  "pick": "Vyberte aspoň jednu tému.",
  "q": {
   "swept": [
    "Valec má priemer {b} mm a zdvih {s} mm. Aký objem má zdvih piestňa?",
    "cm³"
   ],
   "ratio": [
    "Piesteň má zdvih {v} cm³, a v hornom poli zostáva {c} cm³. Určite kompresný pomer.",
    ""
   ],
   "piston": [
    "Zdvih je {s} mm a hriadeľ sa otáča pri {n} obr./min. Určite priemernú rýchlosť piestňa.",
    "m/s"
   ],
   "sun": [
    "Planetárna prevodovka má {s} zubov na centrálnom kolesi a {r} na korunovom. Korunové koleso je upetené a poháňa sa centrálne koleso. O koľko razy pomalšie sa otáča unášač satelitov?",
    ""
   ],
   "planet": [
    "Centrálne koleso má {s} zubov a korunové {r}. Koľko zubov má každý satelit?",
    ""
   ],
   "outer": [
    "Auto ide po polomere {r} m. Rozpor medzi kolesami je 1,5 m a v priemere sa otáčajú pri {n} obr./min. Akou rýchlosťou sa otáča vonkajšie koleso?",
    "obr./min"
   ],
   "clamp": [
    "Tlak v brzde je {p} bar a priemer piestňa je {d} mm. Akou silou tlačí na brzdovú platničku?",
    "kN"
   ],
   "heat": [
    "Auto o hmotnosti {m} kg sa zastaví zo rýchlosti {v} km/h. Koľko tepla pohltia brzda?",
    "kJ"
   ],
   "stop": [
    "Auto jazdí rýchlostou {v} km/h a spomaľuje o {a} m/s². Nájdite brzdnú dráhu.",
    "m"
   ],
   "flow": [
    "Čerpadlo premiešava {v} cm³ na otáčku pri {n} otáčkach za minútu. Jeho objemový účinnosť je {e} %. Nájdite prietok.",
    "l/min"
   ],
   "hydro": [
    "Čerpadlo má prietok {q} l/min pri tlaku {p} bar. Určite výkon prúdu.",
    "kW"
   ],
   "hertz": [
    "Motor má {m} magnetov a otáča sa pri {n} obr./min. Určite frekvenciu prúdu.",
    "Hz"
   ],
   "shaft": [
    "Motor vyvinie {t} N·m pri {n} obr./min. Určite jeho výkon.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Nákup a vrátenie peňazí",
  "seller": "Predajca",
  "title": "Tarify",
  "description": "Laboratórium je bezplatné. Platný tarif pridáva súbory ozubení pre 3D tlač a CAD, pracovné listy pre celú triedu a veľké obrázky a videá modelov.",
  "lead": "Laboratórium, kontrola znalostí a slovník sú bezplatné pre všetkých a takto zostanú.",
  "free": "Zadarmo",
  "pro": "Učebňa",
  "now": "Platba ešte nie je otvorená. Do toho je všetko uvedené nižšie k dispozícii bezplatne.",
  "rows": [
   [
    "Všetky mechanizmy a experimenty",
    1,
    1
   ],
   [
    "Výpočet ozubení a SVG obrys",
    1,
    1
   ],
   [
    "STL a DXF súbory",
    0,
    1
   ],
   [
    "Pracovné listy, jeden variant",
    1,
    1
   ],
   [
    "Pracovné listy, až 30 variantov s odpoveďami",
    0,
    1
   ],
   [
    "Obrázky do 1600 px",
    1,
    1
   ],
   [
    "4K obrázky bez pozadia a video",
    0,
    1
   ],
   [
    "Použitie obrázkov a súborov v platenej práci",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Jeden mesiac",
   "year": "Jeden rok",
   "school": "Škola, jeden rok"
  },
  "planT": {
   "month": "jedna osoba",
   "year": "jedna osoba",
   "school": "všetci učitelia jednej školy"
  },
  "ways": {
   "card": "Karta, PayPal, Apple Pay",
   "kz": "Karta vydaná v Kazachstane",
   "crypto": "Kryptomeny"
  },
  "pay": "Ako zaplatiť",
  "have": "Mám kľúč",
  "keyL": "Kľúč k prístupu",
  "use": "Použiť",
  "bad": "Tento kľúč nefunguje. Skontrolujte, či ste ho skopírovali v celku.",
  "ok": "Ateliér je otvorený do {d}.",
  "wait": "Čakáme na potvrdenie platby. Stránka sa sama aktualizuje.",
  "save": "Uložte si tento kľúč. Otvorí nástroje na vašich ostatných zariadeniach.",
  "once": "Jednorazová platba, bez automatického obnovovania.",
  "back": "Ak sa vám nástroj nehodí, napíšte nám do 14 dní a my vám vrátime peniaze.",
  "need": "Na toto je potrebný plán Ateliér.",
  "yes": "áno",
  "no": "nie"
 },
 "media": {
  "pic": "Obrázok",
  "pic4": "Obrázok 4K",
  "vid": "Video",
  "rec": "Snímanie…",
  "no3d": "Najprv spustite 3D",
  "noVid": "Tento prehliadač neumože nahrávať video"
 },
 "site": {
  "tagline": "Pohľad cez stroj",
  "skip": "Prejsť k obsahu",
  "home": "Laboratúnia",
  "lang": "Jazyk",
  "foot": "Funkčné modely skutočných mechanizmov. Zmeňte rozmer a sledujte, ako sa stroj zmení.",
  "pages": {
   "about": "O projekte",
   "privacy": "Ochrana osobných údajov",
   "terms": "Podmienky",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: pracujúci motor, ktorý je viditeľný na celej výšku",
  "description": "Nahlodajte sa do pracujúceho motora v 3D. Skryte časti, zmeňte kompresiu, zdvih alebo časovanie ventilov a sledujte, ako reagujú tlak, výkon a voľné miery.",
  "open": "Všetko o tomto motore",
  "next": "Iný mechanizmus"
 },
 "ui": {
  "play": "Štart",
  "pause": "Pauza",
  "step": "Krok 1°",
  "speedL": "Rýchlosť",
  "casing": "Telo",
  "solid": "V celku",
  "glass": "Transparentné",
  "cutaway": "Prierez",
  "open": "Rozobrať",
  "spread": "Vzdialenosť medzi časťami",
  "reset": "Resetovať",
  "zin": "Pr zooms (priliať)",
  "zout": "Zoom out (odaliť)",
  "full": "Plná obrazovka",
  "names": "Popisky",
  "close": "Zatvoriť",
  "find": "Nájsť časť",
  "none": "Taká časť neexistuje",
  "only": "Len táto",
  "all": "Všetky časti",
  "hide": "Skryť",
  "show": "Zobraziť",
  "part": "Časť",
  "list": "Zoznam častí",
  "exp": "Čo by bolo, keby…",
  "pick": "Vyberte časť v zozname alebo kliknite na ňu v modele.",
  "save": "Uložiť",
  "share": "Odkaz",
  "csv": "Stiahnuť CSV",
  "saved": "Uložené v tomto prehliadači",
  "noStore": "Prehliadač nepovoľuje ukladanie",
  "copied": "Odkaz skopírovaný",
  "copy": "Skopírovať odkaz",
  "del": "Odstrániť",
  "mine": "Uložené experimenty",
  "base": "Pôvodná verzia",
  "was": "bolo",
  "tick": "Modré značky označujú pôvodnú verziu.",
  "start3d": "Spustiť 3D",
  "load3d": "Načítavanie modelu",
  "fail3d": "Model sa nenačítal. Skontrolujte pripojenie a skúste to znova.",
  "retry": "Skúsiť znova",
  "marks": [
   "presný",
   "zjednodušený",
   "orientačný"
  ],
  "marksH": "Odkaz na údaje",
  "marksT": [
   "geometria mechanizmu",
   "učebný model s publikovanými vzorcami",
   "farba a žiarenie, bez výpočtov"
  ],
  "res": "Výsledok",
  "lab": "Otvoriť v laboratóriu",
  "partsH": "Z čoho je vyrobené",
  "how": "Čo vyskúšať",
  "model": "Mieru presnosti modelu",
  "noGl": "Váš prehliadač nemôže tu zobraziť 3D. Výpočty a popis každej časti však fungujú."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Tlak",
   "Vstupný ventil",
   "Výstupný ventil"
  ],
  "turn": "Uhol kľukového hriadeľa",
  "name": "Štvorťaktový benzínový motor",
  "title": "Ako funguje štvorťaktový motor: interaktívny 3D model",
  "description": "Spustite, rozrežte a rozoberte štvorťaktový benzínový motor v 3D. Menite zdvih, kompresiu, škrtiťie a časovanie vačkového hriadeľa a sledujte výkon, tlak a ventilový mediar.",
  "lead": "Jeden valec, dva ventily, 720 stupňov otáčky kľukového hriadeľa. Všetko na obrazovke sa pohybuje podľa rovnakého výpočtu.",
  "strokes": [
   [
    "Prívod",
    "Piestok ide dole a otvorený vstupný ventil vpusťia zmes paliva a vzduchu do valca."
   ],
   [
    "Kompresia",
    "Obe ventily sú zatvorené. Piestok stláča zmes, ktorá sa zahrieva."
   ],
   [
    "Pracovný zdvih",
    "Iskra zapáli zmes. Tlak tlačí piestok dole: je to jediný zdvih, ktorý vykonáva prácu."
   ],
   [
    "Výpust",
    "Výstupný ventil sa otvorí a stúpajúci piestok vytlačí spálené plyny von."
   ]
  ],
  "groups": [
   [
    "Piestok a apiesto",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventilový obvod",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Puzdro a zapłon",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Priemer",
  "strokeN": "Zdvih",
  "pNow": "Tlak",
  "mps": "Priemerná rýchlosť",
  "k": {
   "stroke": "Rýchlosť piestka",
   "cr": "Kompresný pomer",
   "throttle": "Zaťaženie (škrtiťie)",
   "rpm": "Otáčky motora",
   "timing": "Chyba časovania vačkového hriadeľa"
  },
  "r": {
   "power": "Výkon, kW",
   "torque": "Krútiaci moment, N·m",
   "eff": "Účinok, %",
   "ve": "Naplnenie vzduchom, %",
   "peak": "Špičkový tlak, bar",
   "piston": "Dniše piestka, °C",
   "exhaust": "Výpustné plyny, °C",
   "retard": "Zápal sa oneskorenil o, °",
   "clear": "Ventil a piestok, mm",
   "cc": "Objem, cm³"
  },
  "shareH": "Kam odchádza energia paliva",
  "energy": {
   "work": "Práca",
   "friction": "Tenie",
   "heat": "Chladenie",
   "exhaust": "Výpust"
  },
  "best": "do {v} pri {n}",
  "tPis": "Teplota dna piestka",
  "u": {
   "mm": "mm",
   "rpm": "ot/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Ventil narazí do piestka. Pri tomto časovaní by sa skutočný motor zničil.",
   "stall": "Motor zhasne: práca plynov nestačí ani na trenie a čerpanie vzduchu.",
   "knock": "Kladenie: zápal je už posunutý na limit, ale benzín 95 oktanov stále exploduje sám.",
   "speed": "Priemerná rýchlosť piestka je nad 20 m/s, to je úroveň závodných motorov."
  },
  "strokesH": "Štyri takty",
  "parts": {
   "piston": [
    "Piestok",
    "Preberá tlak plynov a prenáša ho na ojnicu. Krúčky tesnia piestok proti stene valca.",
    "Ak dojde k poruchě: opotrené krúžky nechávajú pri techhnických procesoch plyny a olej, klesá výkon a z výfuku ide dym."
   ],
   "rod": [
    "Ojnica",
    "Spojí piest s kľukovým hriadeľom a premieňa priamý pohyb na otáčkový.",
    "Ak dojde k poruche: zlomená ojnica zvyčajne prebije kľukovú skriňu."
   ],
   "crankshaft": [
    "Kľukový hriadeľ",
    "Premieňa tlak pistňa na krútiaci moment. Protiváhy vyrovnávajú pohybovú hmotu.",
    "Ak dojde k poruche: opotrené ložiská klepú a následne sa hriadeľ zablokuje."
   ],
   "flywheel": [
    "Zotrvačník",
    "Uchováva energiu z pracovného zdvihu a poháňa motor cez ostatné tri takty.",
    "Bez neho: jednoválcový motor by zhasol pri nízkich otáčkach."
   ],
   "camshafts": [
    "Vačkové hriadele",
    "Vačky otvárajú ventily. Otáčajú sa polovičnou rýchlosťou kľukového hriadeľa, takže každý ventil sa otvorí raz na dva otáče.",
    "Ak dojde k poruche: opotrený vačok otvára ventil menej a valec sa zle plní."
   ],
   "valves": [
    "Ventily a pružiny",
    "Vpúšťajú zmes a vypúšťajú spálené plyny. Pružiny ich zatvárajú a držia na vačkovom hriadeľu.",
    "Ak dojde k poruche: netěsníci ventil stráca kompresiu; spálený ventil sa musí vymeniť."
   ],
   "timing": [
    "Rozvodový remeň",
    "Udržuje vačkové hriadele v synchronizácii s kľukovým hriadeľom v pomere dva k jednému.",
    "Ak dojde k poruche: ventily sa zastavia, zatiaľ čo piest pokračuje v pohybe, a vo mnohých motorech sa do siebie narazia."
   ],
   "plug": [
    "Zapaľovacia sviečka",
    "Zapáli zmes krátko predtým, než piest dosiahne horné úrazové polohy.",
    "Ak dojde k poruche: valec nedovŕta a nes combustuje, nes combustované palivo odchádza do výfuku."
   ],
   "head": [
    "Hlava valcov",
    "Zaviera valec zhora a drží prieniky, ventily a zapaľovaciu sviečku.",
    "Ak dojde k poruche: deformovaná hlava uniká plyny alebo chladiaca kvapalina cez tesnenie."
   ],
   "block": [
    "Blok valcov",
    "Vedie piest. Chladiaca kvapalina koluje v modrej deštnovej košeli okolo valca.",
    "Ak dojde k poruche: bez chladenia sa piest rozpálí a poškriabe stenu valca."
   ],
   "crankcase": [
    "Kľuková skriňa",
    "Drží ložiská kľukového hriadeľa a olej.",
    "Ak dojde k poruche: pri nedostatku oleja sa najskôr zničí ložiská."
   ]
  },
  "tries": [
   [
    "Zatlač ventil na piest",
    "Zvyšte kompresiu na 13 a posuňte časovanie vačkov o −60°. Voľná medzera klesne na nulu, čo sa stáva pri preskočení rozvodového remeňa. Motor má potom veľmi malý výkon."
   ],
   [
    "Vymenieť zdvih za otáčky",
    "Dlongerší zdvih poskytuje vyšší krútiaci moment pri nízkých otáčkach. Pri 7000 ot/min sa valec nestíha plniť, narastá trenie a výkon klesá."
   ],
   [
    "Zatvorte škrtiaciu klapku",
    "Sledujte pokles účinnosti. Motor teraz spotrebúva prácu len na to, aby nasal vzduch okolo zatvorenej klapky, preto sú benzínové motory pri nízkom zaťažení žiavnivejšie."
   ],
   [
    "Spúste detonáciu",
    "Kompresia 13, plné plyny, nízke otáčky. Zápal sa posúva stále neskôr, aby sa zachránil motor, ale pri benzíne s oktánovým číslom 95 to už nestačí."
   ]
  ],
  "modelText": [
   "Pohyb je presný: piest, ojnica, ventily a vačky nasledujú skutočnú geometriu kuľovo-kladieľkového mechanizmu a plochých posúvačov vačkového hriadeľa.",
   "Tlak a teplota sa vypočítavajú krok za krokom podľa uhla otočení kľukového hriadeľa. Vzduch prechádza škvierkou a otvorenými ventilmi, zmes sa nesnáša okamžite, časť tepla odchádza do stien a časť práce spotrebujú trenie. Vzorce sú známe: tepelná premena podľa Woschni (1967), trenie podľa Chena a Flyna (1965), detonácia podľa Douda a Eyzata (1978) pre benzín s oktánovým číslom 95.",
   "Overili sme to na Opel C20NE: rovnakých 86 × 86 mm, kompresia 9,2, nominálne 170 N·m a 85 kW, teda 42,5 N·m a 21 kW na valec. Model s týmito dimenziami poskytuje až 39 N·m a 14 kW. Krútiaci moment je blízko. Pri vysokých otáčkach je model slabší, pretože má menšie ventily a nepočítam vlnové efekty vo vstupnom potrubí.",
   "Nie je zohmänuté obohacovanie zmesi, studený štart a opotrebenie. Teploty a výkon sú približné. Nepoužívajte tieto údaje na návrh alebo opravu motora."
  ]
 },
 "planetary": {
  "short": "Prevodovka",
  "lines": [
   "Vstup",
   "Výstup"
  ],
  "turn": "Uhol vstupného hriadeľa",
  "name": "Planetárna skriňa",
  "title": "Ako funguje planetárna skriňa: interaktívny 3D model",
  "description": "Zablokujte korunové koleso, unášač satelitov alebo centrálne koleso a sledujte, ako sa jeden prevod spomalí alebo otáča opačne. Menite počet zubov a satelitov a sledujte krútiaci moment a zaťaženie zubov.",
  "lead": "Tieto isté ozubené dişce poskytujú tri rôzne prevodové pomery. Záleží na tom, ktorú časť zablokujete: automatické prevodovky, akumulátory alebo veterné turbíny fungujú týmto spôsobom.",
  "strokes": [
   [
    "Korunové koleso zablokované",
    "Vstup na centrálnom kolesi, výstup na unášačoch. Najväčšie spomalenie, otáčanie v rovnakom smere."
   ],
   [
    "Unášač satelitov zablokovaný",
    "Vstup na centrálnom kolesi, výstup na korunovom kolesi. Satelity sa otáčajú v mieste a korunové koleso ide opačne: toto je spätný chod."
   ],
   [
    "Centrálne koleso zablokované",
    "Vstup na korunovom kolesi, výstup na unášačoch. Malé spomalenie, otáčanie v rovnakom smere."
   ]
  ],
  "groups": [
   [
    "Ozubená dişce",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Unášač satelitov",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Telo",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Zuby",
  "dia": "Delicový priemer",
  "spin": "Otáčanie na osi",
  "force": "Sila na zuboch",
  "k": {
   "zs": "Zuby centrálneho kolesa",
   "n": "Satelity",
   "torque": "Vstupný krútiaci moment",
   "rpm": "Vstupné otáčky"
  },
  "r": {
   "out": "Výstupný krútiaci moment, N·m",
   "stress": "Tlak na zub, MPa",
   "ratio": "Prevodový pomer",
   "rpmOut": "Výstupné otáčky, obr./min",
   "eff": "Účinnosť záberu, %",
   "loss": "Tepelné trenie, W",
   "safety": "Bezpečnostný faktor zubu",
   "hold": "Odpor stoopera, N·m",
   "top": "Sila na najťažšom satelite, N",
   "planet": "Otáčkovanie satelitov, ot/min",
   "zp": "Zuby satelitov",
   "gap": "Medzera medzi satelitmi, mm"
  },
  "shareH": "Kam odchádza výkon",
  "energy": {
   "useful": "Na výstup",
   "sun": "Tzenie pri centrálnom kolesi",
   "ring": "Tzenie pri korunovom kolesi"
  },
  "u": {
   "mm": "mm",
   "rpm": "ot/min",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Nezvládne sa zmontovať: súčet zubov centrálneho kolesa a korunového kolesa musí byť deliteľný počtom satelitov. Červené satelity nezapadajú do zubov korunového kolesa.",
   "touch": "Nezvládne sa zmontovať: satelity sa dotykajú. Použite menej satelitov alebo väčšie centrálne koleso.",
   "over": "Preťaženie: tlak je nad limitom pre tvrdú oceľ. Na zuboch sa začne objavovať pitting (vytrhávanie materiálu).",
   "near": "Blízko limitu: rezervy je menej ako 20 %."
  },
  "locked": "Zabrusené ozubenie sa neotáča",
  "strokesH": "Tri prevody v jednom",
  "ringT": "Zuby korunového kolesa",
  "module": "Modul zzubenia",
  "range": "Redukcia",
  "parts": {
   "sun": [
    "Centrálne koleso",
    "Nachádza sa v strede a dotýka sa všetkých satelitov naraz, takže sa sila rozdelí medzi ne.",
    "Ak dojde k zlyhaniu: jej zuby pracujú častejšie ako ostatné a zvyčajne prvé vytrhávajú materiál."
   ],
   "planets": [
    "Satelity",
    "Valia sa medzi centrálnym kolesom a korunovým kolesom. Každý sa otáča na svojej osi a spolu s unášačom obchádza centrálne koleso.",
    "Ak dojde k zlyhaniu: zlomený zub spadne do ďalšieho záberu a zablokuje prevod."
   ],
   "ring": [
    "Korunové koleso",
    "Zuby má na vnútornej strane. Satelity na ne tlačte, keď poháňajú unášač.",
    "Ak stopér sklizeje: korunové koleso sa voľne otáča a krútiaci moment na výstupe zaniká."
   ],
   "carrier": [
    "Unášač",
    "Udržuje osy satelitov v rovnomerných rozstupoch a spája ich pohyb na jeden hriadeľ.",
    "Ak dojde k zlyhaniu: ohnutá oś nakloní satelit a celá nálož padne na hranu zubu."
   ],
   "bearings": [
    "Guľové uhľobé ložiská",
    "Každý satelit sa otáča na tenkých valčekoch okolo svojej osi. Na ložisko pôsobia dva zábery naraz.",
    "Ak dojde k zlyhaniu: bez oleja sa valčeky prehrievajú, satelit bzučí a zablokuje sa."
   ],
   "housing": [
    "Telo prevodu",
    "Udržuje hriadele v jednej osi, drží olej a prenáša silu stopéra.",
    "Ak dojde k zlyhaniu: pri uvoľnených skrutkách sa celé telo prevodu otočí spolu s krútiacim momentom."
   ],
   "cover": [
    "Předné kryt",
    "Uzatvára ozubené dişce a drží ložisko vstupného hriadeľa.",
    "Ak dojde k zlyhaniu: olej uniká cez opotrebované tesnenie."
   ],
   "lock": [
    "Stopér",
    "Drží jeden zo troch komponentov. V automatickej prevodovke to robia brzdy a spojky.",
    "Bez neho: všetko sa voľne otáča a výstup nemá ťah."
   ]
  },
  "tries": [
   [
    "Zmontujte nemožné",
    "Použite centrálne koleso s 26 zubmi a tri satelity. 26 + 84 = 110 nie je deliteľné tromi a satelity nezapadajú do korunového kolesa."
   ],
   [
    "Zapnúť spiatočný chod",
    "Zastavte unášač. Ozubené dişce sú rovnaké, ale výstup sa otáča opačným smerom, 3,5-krát pomalšie ako vstup."
   ],
   [
    "Dvojnásobte satelity",
    "Šesť satelitov namiesto troch nedvojnásobuje pevnosť: kvôli nesediacim toleranciám nesie najviac zaťažený satelit o 44 % viac, než je priemer. Porovnajte so tromi satelitmi pri rovnakom centrálnom kolesi."
   ],
   [
    "Preťažte zuby",
    "Zvyšte vstupný krútiaci moment na 170 N·m. Sila bezpečnosti klesne pod jednotku. Zväčšením centrálneho kolesa sa vracajú, ale prevodový pomer sa zmenší."
   ]
  ],
  "modelText": [
   "Pohyb a geometria sú presné: zuby majú skutočný evolventný tvar, modul 1,5 mm, uhol záberu 20°. Všetky rýchlosti vyplývajú z počtu zubov. Kontrola montáže je tiež presná.",
   "Tarcie zubov sa vypočítava podľa Ohlendorfovho koeficientu strát (1958) a Schlenkovej vzťahy pre trenie (1994). Tlak na zub je podľa Hertzovho vzťahu a limit 1240 MPa je hodnota AGMA pre cementovanú a kaltenú oceľ. Nerovnomernosť zaťaženia medzi satelitmi je 1,10 pri troch, 1,25 pri štyroch, 1,35 pri piťoch a 1,44 pri šiestich, podľa IEC 61400-4.",
   "Na porovnanie: Neugart uvádza účinnosť 97–98 % u svojich jednostupňových planetárnych převodov. Tento model dosahuje približne 99 %, pretože počítač berie do úvahy len trenie zubov. Tesnenia, ložiská a rozvrhnutie oleja tvoria zvyšok.",
   "Zlomenie zubu v koreni, rázy, opotrebenie a zahrievanie oleja nie sú zahrnuté. Nepoužívajte tieto údaje na návrh převodovky."
  ]
 },
 "pagesText": {
  "about": [
   "O projekte Mechanica",
   "Mechanica je zbierka mechanizmov, ktoré fungujú priamo v prehliadači. Každý model je vypracovaný podľa vlastných rozmerov, takže pri zmene jedného prvku sa spolu menia tvar, pohyb aj čísla.",
   "Každý model uvádza, čo počítač vypočíta presne a čo len zjednodušuje.",
   "Mechanica je súčasťou Disserio."
  ],
  "privacy": [
   "Ochrana osobných údajov",
   "Modely bežia vo vašom prehliadači. Nastavenia a uložené experimenty zostávajú na vašom zariadení a nie sú nám odosielané.",
   "Registrácia nie je potrebná.",
   "Na niektorých informačných stránkach sú reklamy od Google. Google môže používať súbory cookie na zobrazovanie, meranie a prispôsobovanie reklám. Súbory cookie môžete v prehliadači zakázať alebo vymazať a personalizáciu reklám vypnúť na adssettings.google.com."
  ],
  "terms": [
   "Podmienky",
   "Modely sú určené na vzdelávanie. Nepoužívajte ich na návrh, opravu alebo certifikáciu strojov.",
   "Na akúkoľvek stránku môžete odkazovať a ukázať modely v hodine."
  ],
  "contact": [
   "Kontakt",
   "Našli ste chybu v mechanizme alebo chcete navrhnúť ďalší? Napíšte na info@soavtor.org."
  ]
 },
 "nf": [
  "Chýba táto časť",
  "Na tejto adrese neexistuje žiadna stránka. V tomto motore chýba piest, takže sa nikam nepohne.",
  "Do laboratória"
 ]
};
