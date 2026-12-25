// Norwegian Bokmål. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Differensial",
  "lines": [
   "Venstre hjul",
   "Høyre hjul"
  ],
  "turn": "Drivakselvinkel",
  "name": "Differensial",
  "title": "Hvordan en differensial fungerer: interaktiv 3D-modell",
  "description": "Kjør akselen gjennom en sving, sett ett hjul på is og lås differensialen. Se hvordan hastighet, dreiemoment og trekk på hvert hjul endres.",
  "lead": "I en sving tilbakelegger det ytre hjulet en lengre vei enn det indre. Differensialen lar dem rotere med ulik hastighet og driver fortsatt begge.",
  "strokes": [
   [
    "Åpen",
    "Hjulene kan rotere med ulik hastighet, men begge får alltid det samme dreiemomentet."
   ],
   [
    "Låst",
    "Begge hjulene roterer som ett. Hjulet med grep kan overta nesten alt dreiemomentet."
   ]
  ],
  "groups": [
   [
    "Utveksling",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Differensial",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Akse",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Tann",
  "spin": "Hastighet",
  "leftW": "Venstre hjul",
  "rightW": "Høyre hjul",
  "final": "Utvekslingsforhold i differensial",
  "track": "Avstand mellom hjulene",
  "k": {
   "turn": "Svingradius",
   "left": "Grep, venstre hjul",
   "right": "Grep, høyre hjul",
   "torque": "Dreiemoment på akselen",
   "speed": "Bilens hastighet",
   "lock": "Differensial"
  },
  "r": {
   "pull": "Trekk fra akselen, N",
   "tr": "Dreiemoment, høyre hjul, N·m",
   "tl": "Dreiemoment, venstre hjul, N·m",
   "nl": "Venstre hjul, rpm",
   "nr": "Høyre hjul, rpm",
   "cage": "Differensialhus, rpm",
   "spider": "Satellitthjul på aksel, rpm",
   "hill": "Stigning en bil på 1600 kg kan klatre, %",
   "used": "Dreiemoment som når veien, %",
   "scrub": "Tannklaring/vridning mellom hjulene, N·m"
  },
  "shareH": "Hvilket hjul som får kraften",
  "energy": {
   "left": "Venstre",
   "right": "Høyre"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/t",
   "rpm": "rpm",
   "turns": "omdr.",
   "straight": "rett"
  },
  "warn": {
   "spin": "Ett hjul spinner. Det andre får ikke mer dreiemoment enn det som spinner, så bilen har nesten ikke trekk.",
   "both": "Begge hjulene spinner: det er mer dreiemoment enn veien kan ta.",
   "wind": "Låst i en sving: hjulene kan ikke rotere med ulik hastighet, så dekkene sklir og akselen vris."
  },
  "strokesH": "Åpen og låst",
  "parts": {
   "pinion": [
    "Drivhjul",
    "Overfører rotasjonen fra drivakselen til akselen og roterer den 90°.",
    "Ved feil: et slitt drivhjul hyler under belastning og mister deretter tenner."
   ],
   "crown": [
    "Kronhjul",
    "Har nesten fire ganger så mange tenner som drivhjulet, så det roterer saktere og med mer dreiemoment.",
    "Ved feil: akselen banker én gang per omdreining og drivkraften forsvinner."
   ],
   "cage": [
    "Differensialhus",
    "Er boltet til kronhjulet og fører de små tannhjulene rundt.",
    "Ved feil: tannhjulene mister innrettingen og knekker."
   ],
   "spiders": [
    "Satellitthjul",
    "På en rett vei roterer de ikke på akselen sin. I en sving ruller de, noe som senker hastigheten på ett hjul og øker den på det andre.",
    "Ved feil: etter lang hjulspinn uten nok olje kan de skjære seg fast på akselen."
   ],
   "sides": [
    "Sidegears",
    "Én til hvert hjul. Begge berører de samme små tannhjulene, så begge får det samme dreiemomentet.",
    "Hvis én svikter: ingen av hjulene blir drevet."
   ],
   "shafts": [
    "Drivaksler",
    "Overfører dreiemomentet fra sidegears til hjulene.",
    "Hvis én går i stykker: et åpent differensial stopper drivkraften til begge hjulene."
   ],
   "wheels": [
    "Hjul",
    "Hvite prikker viser hvor langt hvert hjul har rotert.",
    "Hvis dekkene har ulik størrelse: de små tannhjulene roterer hele tiden og blir slitt."
   ],
   "housing": [
    "Aksehus",
    "Holder tannhjulene på plass, holder på oljen og bærer bilens vekt.",
    "Hvis det svikter: oljen lekker forbi tetningene og tannhjulene går tørre."
   ]
  },
  "tries": [
   [
    "Ta en skarp sving",
    "Sett radiusen til 5 m. Det ytre hjulet roterer 35 % raskere enn det indre, og dreiemomentet forblir likt."
   ],
   [
    "Sett et hjul på is",
    "Reduser grepet på venstre hjul til 0,05. Det høyre hjulet står på tørr vei, men drivkraften faller til 400 N."
   ],
   [
    "Lås den",
    "Samme is på en rett vei, men med lås. Det tørre hjulet tar dreiemomentet, og drivkraften er tilbake til 1804 N."
   ],
   [
    "Lås i sving",
    "Nå er låsen skadelig: dekkene må gli, og hjulene jobber mot hverandre."
   ]
  ],
  "modelText": [
   "Hastighetene er nøyaktige: de følger av antall tenner, svingradiusen og 1,5 m mellom hjulene. Tennene er ekte kegletannhjul.",
   "Dreiemomentet er forenklet. Et åpent differensial deler det likt, og hjulet med minst grep setter grensen. Hvert hjul har 4000 N og en radius på 0,31 m.",
   "Hvor raskt et hjul som spinner går, er kun illustrasjon. Friksjon i tannhjulene, dekkglidning og vektforskyvning i sving er ikke medregnet. Ved låsing i sving er vridningen estimert ut fra grepet til det svakeste dekket.",
   "Ekte begrenset differensial (Torsen/LSD) fungerer mellom disse to tilstandene."
  ]
 },
 "brake": {
  "short": "Brems",
  "step": "Trinn",
  "lines": [
   "Hastighet",
   "Disktemperatur"
  ],
  "turn": "Bremsing",
  "name": "Skivebrems",
  "title": "Hvordan en skivebrems fungerer: interaktiv 3D-modell",
  "description": "Stopp en bil fra hvilken som helst hastighet og se hvor energien blir av. Endre trykk, skive- og stempelstørrelse, gjenta bremsingen og se hvordan bremsene svikter.",
  "lead": "En brems omgjør bevegelse til varme. Trykk på pedalen, og i løpet av få sekunder absorberer skiven all energien motoren ga bilen.",
  "strokes": [
   [
    "Første tredjedel",
    "Nå går mer enn halvparten av energien bort, fordi energien øker med kvadratet av hastigheten."
   ],
   [
    "Andre tredjedel",
    "Bilen går saktere, så skiven blir mindre varm."
   ],
   [
    "Siste tredjedel",
    "Bare omtrent en tiendedel av energien er igjen."
   ]
  ],
  "groups": [
   [
    "Roterer med hjulet",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Klemmer",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Holder",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Overflatetemperatur",
  "thick": "Tykkelse",
  "muN": "Lavest friksjon",
  "clampN": "Klemkraft",
  "press": "Trykk",
  "mass": "Belastning på dette hjulet",
  "k": {
   "speed": "Hastighet",
   "bar": "Bremsetrykk",
   "disc": "Disksdiameter",
   "bore": "Stempeldiameter",
   "stops": "Antall påfølgende bremsinger"
  },
  "r": {
   "dist": "Stopplengde, m",
   "peak": "Varmeste punkt, °C",
   "time": "Tid, s",
   "decel": "Gjennomsnittlig retardasjon, g",
   "clamp": "Klemkraft, kN",
   "torque": "Bremsmoment, N·m",
   "power": "Effekt ved start, kW",
   "heat": "Varme per bremsing, kJ",
   "bulk": "Disk etter bremsing, °C",
   "mu": "Lavest friksjon for bremsekloss"
  },
  "shareH": "Når energien avgis",
  "energy": {
   "first": "Første tredjepart",
   "second": "Andre tredjepart",
   "third": "Siste tredjepart"
  },
  "u": {
   "kmh": "km/t",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Bilen stopper ikke innen 90 sekunder.",
   "fade": "Fading: bremsene blir for varme og får dårligere grep. Pedalen trykkes ned som før, men stopplengden øker.",
   "slip": "Dekket er ved sin grense. Mer trykk vil ikke forkorte bremselengden; her ville ABS ha trådt inn."
  },
  "strokesH": "Én bremsing i tre deler",
  "parts": {
   "disc": [
    "Bremseskive",
    "Roterer med hjulet og tar opp varme. Kanalene mellom de to halvdelene pumper luft gjennom.",
    "Ved svikt: en overopphetet skive blir skjev, og pedalen vibrerer."
   ],
   "pads": [
    "Bremseklosser",
    "To blokker klemmer skiven fra begge sider. Friksjonen deres skaper bremsestemomentet.",
    "Ved slitasje: metall mot metall vil slipe ned skiven."
   ],
   "piston": [
    "Stempel",
    "Væsken presser det ut, og det presser den indre bremsen mot skiven.",
    "Ved at det setter seg fast: bremsen gnisser kontinuerlig og skiven overopphetes."
   ],
   "caliper": [
    "Flytende kaliper",
    "Når stempelet presser én vei, glir kaliperen den andre veien og trekker inn den ytre bremsen.",
    "Hvis den sitter fast: bare én brems fungerer og slites raskt."
   ],
   "bracket": [
    "Brakett og bolter",
    "Holder kaliperen til akselen og lar den gli på to bolter.",
    "Hvis boltene ruster: kaliperen vil ikke sentrere seg på skiven."
   ],
   "line": [
    "Bremseslange",
    "Overfører trykket fra pedalen. Væske er nesten ikke komprimerbar, så kraften kommer umiddelbart.",
    "Hvis luft eller damp kommer inn: pedalen synker og bremsen biter ikke."
   ],
   "hub": [
    "Nav",
    "Kobler sammen skiven, hjulet og lageret.",
    "Ved slitasje på lageret: hjulet durer og skiven vibrerer."
   ]
  },
  "tries": [
   [
    "Dobbel hastighet",
    "Brems fra 200 km/t i stedet for 100. Avstanden er omtrent fire ganger lengre: 268 m i stedet for 64 m."
   ],
   [
    "Overopphet bremsene",
    "Ti bremsinger på rad. Skiven passerer 550 °C, og den siste bremsingen er nesten 50 % lengre enn den første."
   ],
   [
    "Trykk hardere",
    "Ved 120 bar når dekket sin grense. Avstanden er 41 m, og ved 100 bar er den den samme."
   ],
   [
    "Monter en større skive",
    "De samme ti bremsingene med en 360 mm skive. Den har mer masse og lengre momentarm: 54 m i stedet for 95 m."
   ]
  ],
  "modelText": [
   "Klemmekraften er nøyaktig: trykk ganger stempelareal. Den ytre bremseklossen presses med samme kraft.",
   "Bremsingen beregnes i små trinn: hastighet, avstand og varmen som går inn i skiven. Ett hjul bærer 400 kg, dekket har et grep på 0,95, og all varmen går inn i skiven.",
   "Bremseklossens friksjon er 0,40 opp til 350 °C og faller deretter til det halve ved 650 °C. Dette er en typisk kurve, ikke et spesifikt produkt. Virkelige bremseklosser varierer stort.",
   "Skiven er laget av grått støpejern. Overflatetemperaturen beregnes med formelen for varmefluks i et tykt legeme, så dette er et estimat. Hotspots, lufthastighet og vektoverføring fremover er ikke medregnet."
  ]
 },
 "pump": {
  "short": "Pumpe",
  "lines": [
   "Levering",
   "Gjennomsnitt"
  ],
  "turn": "Drevhjulsvinkel",
  "name": "Tannhjulspumpe",
  "title": "Hvordan en tannhjulspumpe fungerer: interaktiv 3D-modell",
  "description": "Følg oljen rundt tannhjulene og se hvorfor den ikke strømmer tilbake. Endre trykk, hastighet, tannklaring og oljeviskositet og les av levering og virkningsgrad.",
  "lead": "To tannhjul fører oljen rundt på utsiden og lukker veien tilbake der de møtes. Slike pumper mater motorolje, gravemaskiner og presser.",
  "strokes": [
   [
    "Forskyvning",
    "Tannen går inn i gapet og presser oljen ut mot utløpet."
   ],
   [
    "Fylling",
    "Tannhjulene skilles, rommet øker og oljen strømmer inn fra inntaket."
   ],
   [
    "Føres opp",
    "Veggflaten lukker gapet. Oljen følger med tannhjulet."
   ],
   [
    "Føres mot utløp",
    "Gapet når utløpet og møter høyt trykk."
   ]
  ],
  "groups": [
   [
    "Tannhjul",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Hus",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Støtte",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Tenner",
  "dia": "Ytre diameter",
  "load": "Belastning på et tannhjul",
  "module": "Tannmodul",
  "k": {
   "bar": "Trykk",
   "rpm": "Hastighet",
   "gap": "Tannklaring",
   "oil": "Oljeviskositet",
   "z": "Tenner",
   "width": "Tannhjulbredde"
  },
  "r": {
   "real": "Levering, l/min",
   "eff": "Virkningsgrad, %",
   "V": "Slagvolum, cm³ per omdreining",
   "leak": "Lekkasje tilbake, l/min",
   "ev": "Volumetrisk virkningsgrad, %",
   "torque": "Akseltorque, N·m",
   "pin": "Inngangseffekt, kW",
   "out": "Hydraulisk effekt, kW",
   "ripple": "Leveringspulsasjon, %",
   "speed": "Tannspisshastighet, m/s",
   "force": "Sidebelastning på et tannhjul, kN"
  },
  "shareH": "Hvor effekten går",
  "energy": {
   "oil": "Inn i oljen",
   "leak": "Lekkasje",
   "drag": "Friksjon"
  },
  "u": {
   "bar": "bar",
   "rpm": "rpm",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Ingenting kommer ut: all oljen lekker tilbake gjennom klaringene.",
   "fill": "For raskt: fordypningene fylles ikke raskt nok, og pumpen begynner å kavitere.",
   "worn": "En tredjedel av oljen eller mer lekker tilbake. Slik oppfører en slitt pumpe seg."
  },
  "strokesH": "Veien til én fordypning",
  "parts": {
   "drive": [
    "Drivhjul",
    "Motoren driver det, og det driver det andre tannhjulet.",
    "Ved feil: skårne tenner fra smuss slipper oljen tilbake."
   ],
   "driven": [
    "Drevne tannhjul",
    "Roterer motsatt vei og fører med seg sin halvdel av oljen.",
    "Ved fastkjøring: akselen knekker eller drivverket stopper."
   ],
   "body": [
    "Hus",
    "Veggen berører nesten tennene og lukker oljen i fordypningene.",
    "Ved slitasje: trykket presser tannhjulene mot inntaket slik at de skraper mot veggen."
   ],
   "cover": [
    "Deksel",
    "Lukker endene av tannhjulene. Klaringen her er like viktig som ved tuppene.",
    "Ved bøying: oljen lekker forbi tannhjulstoppene."
   ],
   "bushes": [
    "Lager",
    "Tar sidebelastningen, fordi trykket presser begge tannhjulene mot inntaket.",
    "Ved slitasje: tannhjulene forskyves fra sentrum og skader huset."
   ],
   "seal": [
    "Akseltetning",
    "Holder oljen inne der akselen går ut av dekselet.",
    "Ved feil: pumpen drypper eller suger inn luft."
   ],
   "ports": [
    "Inntak og utløp",
    "Blått er olje fra tanken, oransje er olje under trykk.",
    "Hvis inntaket er for smalt: pumpen hyler og metallet får groper."
   ]
  },
  "tries": [
   [
    "Slit ut pumpen",
    "Øk tuppklaringen fra 25 til 80 µm. Lekkasjen øker med kubikken av klaringen: 33 ganger."
   ],
   [
    "Varm opp oljen",
    "Varm olje er tynn. Med 10 mPa·s og 50 µm taper pumpen nesten en tredjedel av ytelsen."
   ],
   [
    "Bruk færre tenner",
    "Ni tenner i stedet for tolv: ytelsen pulserer mer, 23 % i stedet for 18 %."
   ],
   [
    "Roter sakte",
    "Ved 200 o/min med 60 µm klaring lekker alt tilbake og ingenting kommer ut."
   ]
  ],
  "modelText": [
   "Geometri og fortrengning er nøyaktig for ekte evolventtenner: modul 3 mm, inngrepsvinkel 20°. Pulseringen skyldes den bevegelige kontaktpunktet mellom tennene.",
   "Lekkasje er laminær strømning gjennom en smal sprekk ved tannspissene og ved tannhjulstoppene. Den øker med kubikken av klaringen og avtar med viskositeten.",
   "Friksjon inkluderer oljen som skjæres i klaringene pluss 3,5 % av trykkmomentet. Virkelige pumper taper mer i lager og tetninger.",
   "Den gule fordypningen er markert kun for at den skal være lett å følge. Hastighetsgrensen på 9 m/s er en tommelfingerregel."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Topp {v} ved {n} o/min",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Rotorvinkel",
  "name": "Elektrisk motor",
  "title": "Hvordan en børsteløs elektrisk motor fungerer: interaktiv 3D-modell",
  "description": "Se hvordan strømmen går gjennom spolene og drar magnetene med seg. Endre spenning, strøm, viklinger og poler og se dreiemoment, hastighet og varme.",
  "lead": "Tre grupper med spoler veksler etter tur, og magnetene følger etter. Motorer som denne driver elbilen, scootere, droner og verktøy.",
  "strokes": [
   [
    "Fase A leder",
    "Spolene i fase A har den sterkeste strømmen og drar hardest."
   ],
   [
    "Fase B leder",
    "Strømmen har flyttet seg til spolene i B, og feltet har fulgt etter."
   ],
   [
    "Fase C leder",
    "Spolene i C tar over. Deretter er det A sin tur igjen."
   ]
  ],
  "groups": [
   [
    "Står stille",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Roterer",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Mellom dem",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magneter",
  "field": "Felt i luftgapet",
  "heat": "Varme",
  "temp": "Temperatur",
  "slots": "Statortenner",
  "kt": "Dreiemoment per ampere",
  "length": "Kjernelengde",
  "k": {
   "rpm": "Hastighet",
   "amp": "Strøm",
   "volt": "Forsyningsspenning",
   "turns": "Viklinger per spole",
   "poles": "Magneter"
  },
  "r": {
   "torque": "Dreiemoment, N·m",
   "out": "Effekt, kW",
   "eff": "Virkningsgrad, %",
   "i": "Strøm som flyter, A",
   "emf": "Motspenning, V",
   "room": "Tilgjengelig spenning, V",
   "free": "Topphastighet, rpm",
   "copper": "Varme i kobberet, W",
   "iron": "Varme i jernet, W",
   "temp": "Viklingstemperatur, °C",
   "freq": "Strømfrekvens, Hz"
  },
  "shareH": "Hvor effekten går",
  "energy": {
   "work": "Til akselen",
   "copper": "Kobber",
   "iron": "Jern og lagre"
  },
  "u": {
   "rpm": "rpm",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Overoppheting: viklingen vil passere 155 °C hvis den kjører slik lenge. Isolasjonen brenner opp.",
   "fast": "Intet dreiemoment: ved denne hastigheten genererer magnetene like mye spenning som forsyningen gir, så ingen strøm flyter.",
   "weak": "Det er ikke nok spenning til full strøm ved denne hastigheten."
  },
  "strokesH": "Strømmen går i ring",
  "parts": {
   "stator": [
    "Statorkjerne",
    "Tynne stålplater med tolv tenner. De leder det magnetiske feltet til rotoren.",
    "Hvis platene berører hverandre: virvelstrømmer varmer opp stålet."
   ],
   "coils": [
    "Spoler",
    "Strømmen gjør hver tann til en magnet. Oransje og blått viser de to retningene.",
    "Hvis isolasjonen brenner: viklingene kortslutter og motoren stopper."
   ],
   "magnets": [
    "Magneter",
    "Nord- og sørpoler veksler. Spolene drar i noen og skyver andre.",
    "Hvis de overopphetes: mister de styrken permanent."
   ],
   "rotor": [
    "Rotorkjerne",
    "Holder magnetene og lukker feltbanen. Hull gjør den lettere.",
    "Hvis en magnet løsner: vil den skrape mot statoren."
   ],
   "shaft": [
    "Aksel",
    "Overfører dreiemomentet. Sporet hindrer remskiven i å gli.",
    "Hvis den bøyer seg: vil det smale luftgapet lukkes på den ene siden."
   ],
   "bearings": [
    "Lagre",
    "Hold rotoren i midten, ett millimeter fra tennene.",
    "Hvis de blir slitt: motoren nynner og så berører rotoren statoren."
   ],
   "housing": [
    "Hus",
    "Finnene avgir varme til luften.",
    "Hvis det er dekket av skitt: motoren overopphetes ved normal belastning."
   ],
   "cover": [
    "Fremre deksel",
    "Holder det fremre lageret og dekker til viklingene.",
    "Hvis det sitter løst: rotoren går utenfor senter."
   ]
  },
  "tries": [
   [
    "Finn maks hastighet",
    "Angi 3500 o/min. Magnetene genererer mer spenning enn strømforsyningen har, og dreiemomentet forsvinner."
   ],
   [
    "Vind færre viklinger",
    "Seks viklinger i stedet for tolv: motoren når 5000 o/min, men gir halvparten så mye dreiemoment per ampere."
   ],
   [
    "Overbelast den",
    "Tre ganger strømmen gir tre ganger så mye dreiemoment og nesten ni ganger så mye varme i kobberet."
   ],
   [
    "Halver spenningen",
    "Ved 24 V trekker motoren like hardt, men maks hastighet er halvparten."
   ]
  ],
  "modelText": [
   "Strøm, frekvens og viklingsrekkefølge er nøyaktig for en ideell drift som holder strømmen i takt med rotoren.",
   "Dreiemomentet kommer fra feltet i sporet (0,85 T), ledningens lengde og viklingsfaktoren: 0,866 med 8 magneter, 0,933 med 10 og 14.",
   "Kobbertap følger av motstanden i den varme ledningen. Jerntap og temperatur er estimater: 0,9 °C per watt etter lang drift.",
   "Momentrippel, svekkelse av magneter ved varme og drift over maks hastighet ved feltveksling er ikke medregnet."
  ]
 },
 "nav": {
  "menu": "Meny",
  "mechs": "Mekanismer",
  "practice": "Øv deg",
  "workshop": "Girverksted",
  "sheets": "Arbeidsark",
  "experiments": "Eksperimenter",
  "saved": "Mine eksperimenter",
  "glossary": "Ordliste",
  "method": "Slik beregner vi",
  "pricing": "Planer"
 },
 "cat": {
  "title": "Mekanismer i 3D: motor, gir, brems, pumpe, motor",
  "description": "Fungerende 3D-modeller av seks mekanismer og en liste over alle delene. Åpne en av dem i laboratoriet, ta den fra hverandre og endre dimensjonene.",
  "lead": "Hver modell fungerer, kan demonteres og endres.",
  "find": "Finn en mekanisme eller en del",
  "parts": "Alle deler",
  "none": "Ingenting funnet. Prøv et annet ord.",
  "more": "Beskrivelse"
 },
 "exp": {
  "title": "Eksperimenter med mekanismer",
  "description": "Ferdige eksperimenter: sett et hjul på is, overopphet en brems, slit ut en pumpe, ødelegg en motor. Hver eksperiment åpnes i laboratoriet ferdig oppsatt.",
  "lead": "Ett klikk setter alt opp. Endre deretter det du vil."
 },
 "prac": {
  "title": "Øving: kjenner du delene?",
  "description": "Ti raske spørsmål om deler i motor, girkasse, differensial, brems, pumpe og motor. Svarene sjekkes med en gang.",
  "lead": "Ti spørsmål. Identifiser en del ut fra bildet eller ut fra funksjonen den har.",
  "start": "Start",
  "which": "Hva er denne delen?",
  "does": "Hva gjør denne delen?",
  "right": "Riktig",
  "wrong": "Nei, dette er: {x}",
  "next": "Neste",
  "of": "Spørsmål {a} av {b}",
  "score": "{a} av {b}",
  "again": "Prøv igjen",
  "best": "Beste resultat: {a} av {b}",
  "review": "Verdt et nytt forsøk",
  "all": "Alle mekanismer"
 },
 "saved": {
  "title": "Mine eksperimenter",
  "description": "Eksperimentene du har lagret i laboratoriet.",
  "lead": "De lagres kun i denne nettleseren. For å åpne et eksperiment et annet sted, kopier lenken.",
  "empty": "Ingenting her ennå. Endre noe i laboratoriet og trykk Lagre.",
  "open": "Åpne",
  "copy": "Kopier lenke"
 },
 "gl": {
  "title": "Ordliste for mekanismer",
  "description": "Korte forklaringer av ord brukt i modellene: dreiemoment, utvekslingsforhold, modul, kompresjonsforhold, bremsesvikt, slagvolum og andre.",
  "lead": "Hvert ord i én eller to setninger.",
  "terms": [
   [
    "Tannklaring",
    "Det lille mellomrommet mellom tannene i inngrep. Uten dette vil tannhjulene kile seg fast når de blir varme."
   ],
   [
    "Bremsesvikt",
    "Tap av bremsekraft når bremsene blir for varme."
   ],
   [
    "Kavitasjon",
    "Bobler som dannes der væsketrykket blir for lavt. Når de kollapser, etser de bort metallet."
   ],
   [
    "Kompresjonsforhold",
    "Hvor mange ganger volumet over stempelet krymper fra laveste til høyeste punkt."
   ],
   [
    "Kontaktforhold",
    "Hvor mange par tenner som i gjennomsnitt arbeider samtidig. Det må være over én, ellers vil drivlinjen hakke."
   ],
   [
    "Slagvolum",
    "Volumet en pumpe eller en motor flytter i en fullstendig syklus."
   ],
   [
    "Virkningsgrad",
    "Andelen av tilført energi som blir til nyttig arbeid."
   ],
   [
    "Friksjonskoeffisient",
    "Hvor stor friksjonen er sammenlignet med kraften som presser to flater mot hverandre."
   ],
   [
    "Utvekslingsforhold",
    "Hvor mange ganger inngangen roterer for én omdreining av utgangen."
   ],
   [
    "Evolvent",
    "Kurven som utgjør tannprofilen på et tannhjul. Tannhjul med slike tenner roterer jevnt selv om akslene står litt for langt fra hverandre."
   ],
   [
    "Modul",
    "Størrelsen på en tann: delingsdiameter delt på antall tenner. Tannhjul griper kun inn i hverandre hvis modulene er like."
   ],
   [
    "Delingssirkel",
    "Den tenkte sirkelen som to tannhjul ruller på uten gliding."
   ],
   [
    "Effekt",
    "Arbeid utført per sekund. Ved rotasjon er det dreiemoment multiplisert med hastighet."
   ],
   [
    "Inngrepsvinkel",
    "Vinkelen som en tann presser på en annen. Vanligvis 20 grader."
   ],
   [
    "Slaglengde",
    "Veien stempelet beveger seg fra den ene enden til den andre."
   ],
   [
    "Dreiemoment",
    "Rotasjonskraft: kraften multiplisert med lengden på vektarmen."
   ],
   [
    "Underhugging",
    "En tynnere tannrot på tannhjul med få tenner. Skjæreverktøyet fjerner materiale her."
   ],
   [
    "Viskositet",
    "Hvor tykt en væske er. Varm olje er tynnere enn kald olje."
   ]
  ]
 },
 "meth": {
  "title": "Hvordan Mechanica beregner",
  "description": "Hva som er nøyaktig i våre modeller, hva som er forenklet og hva som er utelatt for hver mekanisme.",
  "lead": "Hvert tall har en av tre merkelapper. Nedenfor er forklaringen."
 },
 "ws": {
  "title": "Tannhjulgenerator: STL-, DXF- og SVG-filer",
  "description": "Design et par tannhjul, et ringhjul eller et planetgir, se hvordan de griper inn, og last ned filer for 3D-printing, laserskjæring eller CAD.",
  "h1": "Tannhjulverksted",
  "lead": "Angi størrelse, se hvordan tannhjulene griper inn, og hent filer for 3D-printer, laser eller CAD.",
  "kinds": [
   "To tannhjul",
   "Tannhjul i ring",
   "Planetgir"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Tann, første tannhjul",
   "z2": "Tann, andre tannhjul",
   "zs": "Tann, solhjul",
   "zp": "Tann, planethjul",
   "zr": "Tann, ringhjul",
   "n": "Antall planethjul",
   "angle": "Inngrepsvinkel",
   "width": "Tykkelse, mm",
   "shape": "Hul for aksel",
   "hole": "Hulstørrelse, mm",
   "play": "Tannklaring for printing, mm"
  },
  "shapes": [
   "Rund",
   "D-formet",
   "Sekskant"
  ],
  "r": {
   "ratio": "Utvekslingsforhold",
   "a": "Avstand mellom aksler, mm",
   "d1": "Ytre diameter, første, mm",
   "d2": "Ytre diameter, andre, mm",
   "rim": "Ytre diameter for ringhjul, mm",
   "contact": "Tann i inngrep",
   "zr": "Tann på ringhjul"
  },
  "bad": {
   "hole": "Hullet er for stort: det når tannene.",
   "clash": "Ringhjulet må ha minst ti tann mer enn tannhjulet inni.",
   "fit": "Dette settet kan ikke monteres: summen av tannene på solhjulet og ringhjulet må være delelig på antall planethjul.",
   "touch": "Planethjulene berører hverandre. Bruk færre planethjul eller et større solhjul.",
   "thin": "Få tenner: tannbunnen er tynnere, slik en ekte fres gjør det. Tannhjulet fungerer, men det er svakere.",
   "point": "Tannene ville blitt spisse, så de er gjort litt kortere."
  },
  "files": "Filer",
  "svgT": "Omriss for tegning og laser",
  "dxfT": "Omriss for CAD og laser",
  "stlT": "Solid for 3D-printing",
  "run": "Roter",
  "stop": "Stopp",
  "link": "Kopier lenke",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Printing",
    "Legg inn 0,1–0,2 mm tannklaring. Hvis tannhjulene kiler seg, legg til litt mer."
   ],
   [
    "Nøyaktig form",
    "Tannene er ekte evolventtanninger med tannbunn fra rettskjærer. Enheter er i millimeter."
   ],
   [
    "Styrke",
    "Dette verktøyet kontrollerer ikke om et tannhjul tåler belastningen din."
   ]
  ]
 },
 "sh": {
  "title": "Fysikkoppgaver om maskiner med svar",
  "description": "Lag utskrivbare oppgaver om motorer, tannhjul, bremser, pumper og motorer. Hver student får ulike tall, og svarene er klare.",
  "h1": "Oppgaver",
  "lead": "Samme oppgaver, ulike tall for hver student. Svarene kommer på en egen side.",
  "topics": "Emner",
  "count": "Oppgaver",
  "variants": "Varianter",
  "make": "Nye tall",
  "print": "Skriv ut eller lagre som PDF",
  "answers": "Svar",
  "variant": "Variant {n}",
  "name": "Navn",
  "cls": "Klasse",
  "key": "Med svar",
  "link": "Kopier lenke",
  "pick": "Velg minst ett emne.",
  "q": {
   "swept": [
    "En sylinder har en boring på {b} mm og et slag på {s} mm. Hva er stempelets slagvolum?",
    "cm³"
   ],
   "ratio": [
    "Stempelet har et slagvolum på {v} cm³, og det er {c} cm³ igjen over det ved øyverste posisjon. Finn kompresjonsforholdet.",
    ""
   ],
   "piston": [
    "Slaget er {s} mm og akselen roterer med {n} o/min. Finn stempelets gjennomsnittshastighet.",
    "m/s"
   ],
   "sun": [
    "Et planetgir har {s} tenner på solhjulet og {r} på ringhjulet. Ringhjulet er fast og solhjulet er drevet. Hvor mange ganger langsommere roterer planetbæreren?",
    ""
   ],
   "planet": [
    "Solhjulet har {s} tenner og ringhjulet {r}. Hvor mange tenner har hvert planethjul?",
    ""
   ],
   "outer": [
    "En bil svinger med en radius på {r} m. Avstanden mellom hjulene er 1,5 m og de roterer i gjennomsnitt med {n} o/min. Hvor fort roterer det ytre hjulet?",
    "o/min"
   ],
   "clamp": [
    "Bremsetrykket er {p} bar og stempelet har en diameter på {d} mm. Med hvilken kraft presser det bremseklossen?",
    "kN"
   ],
   "heat": [
    "En bil med masse {m} kg stopper fra {v} km/t. Hvor mye varme absorberer bremsene?",
    "kJ"
   ],
   "stop": [
    "En bil kjører i {v} km/t og bremses med {a} m/s². Finn bremselengden.",
    "m"
   ],
   "flow": [
    "En pumpe flytter {v} cm³ per omdreining ved {n} o/min. Den volumetriske virkningsgraden er {e} %. Finn pumpens ytelse.",
    "l/min"
   ],
   "hydro": [
    "En pumpe leverer {q} l/min ved {p} bar. Finn effekten til væskestrømmen.",
    "kW"
   ],
   "hertz": [
    "En motor har {m} magneter og roterer med {n} o/min. Finn strømfrekvensen.",
    "Hz"
   ],
   "shaft": [
    "En motor gir {t} N·m ved {n} o/min. Finn effekten.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Kjøp og refusjon",
  "seller": "Selger",
  "title": "Abonnement",
  "description": "Laboratoriet er gratis. Et betalt abonnement gir tilgang til tannhjulfiler for 3D-printing og CAD, oppgaver for hele klasser, samt store bilder og videoer av modellene.",
  "lead": "Laboratoriet, øvinger og ordliste er gratis for alle og vil forbli det.",
  "free": "Gratis",
  "pro": "Verksted",
  "now": "Betaling er ikke tilgjengelig ennå. Inntil da er alle verktøyene nedenfor gratis å bruke.",
  "rows": [
   [
    "Alle mekanismer og eksperimenter",
    1,
    1
   ],
   [
    "Tannhjuldesign og SVG-omriss",
    1,
    1
   ],
   [
    "STL- og DXF-filer",
    0,
    1
   ],
   [
    "Arbeidsark, én variant",
    1,
    1
   ],
   [
    "Arbeidsark, opptil 30 varianter med svar",
    0,
    1
   ],
   [
    "Bilder opptil 1600 px",
    1,
    1
   ],
   [
    "4K-bilder uten bakgrunn og video",
    0,
    1
   ],
   [
    "Bruk av bilder og filer i betalt arbeid",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Én måned",
   "year": "Ett år",
   "school": "Skole, ett år"
  },
  "planT": {
   "month": "én person",
   "year": "én person",
   "school": "alle lærere ved én skole"
  },
  "ways": {
   "card": "Kort, PayPal, Apple Pay",
   "kz": "Kort utstedt i Kasakhstan",
   "crypto": "Kryptovaluta"
  },
  "pay": "Slik betaler du",
  "have": "Jeg har en nøkkel",
  "keyL": "Tilgangsnøkkel",
  "use": "Bruk nøkkel",
  "bad": "Denne nøkkelen fungerer ikke. Kontroller at du har kopiert hele koden.",
  "ok": "Verkstedet er åpent til {d}.",
  "wait": "Venter på bekreftelse av betaling. Denne siden oppdateres automatisk.",
  "save": "Lagre denne nøkkelen. Den åpner verktøyene på dine andre enheter.",
  "once": "Én betaling, ingen automatisk fornyelse.",
  "back": "Hvis et verktøy ikke fungerer for deg, skriv til oss innen 14 dager, så refunderer vi pengene.",
  "need": "Dette krever Workshop-abonnement.",
  "yes": "ja",
  "no": "nei"
 },
 "media": {
  "pic": "Bilde",
  "pic4": "Bilde 4K",
  "vid": "Video",
  "rec": "Tar opp…",
  "no3d": "Start 3D først",
  "noVid": "Denne nettleseren kan ikke ta opp video"
 },
 "site": {
  "tagline": "Se gjennom maskinen",
  "skip": "Gå til innhold",
  "home": "Laboratorium",
  "lang": "Språk",
  "foot": "Fungerende modeller av virkelige mekanismer. Endre en dimensjon og se hvordan maskinen reagerer.",
  "pages": {
   "about": "Om prosjektet",
   "privacy": "Personvern",
   "terms": "Vilkår",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: en fungerende motor du kan se gjennom og endre",
  "description": "Se inn i en fungerende motor i 3D. Skjul og isoler deler, endre kompresjon, slag eller ventiltiming, og se hvordan trykk, effekt og klaringer reagerer.",
  "open": "Alt om denne motoren",
  "next": "Annen mekanisme"
 },
 "ui": {
  "play": "Kjør",
  "pause": "Pause",
  "step": "Trinn 1°",
  "speedL": "Hastighet",
  "casing": "Kabinett",
  "solid": "Intakt",
  "glass": "Gjennomsiktig",
  "cutaway": "Snittmodell",
  "open": "Demonter",
  "spread": "Avstand mellom deler",
  "reset": "Nullstill",
  "zin": "Zoom inn",
  "zout": "Zoom ut",
  "full": "Fullskjerm",
  "names": "Etiketter",
  "close": "Lukk",
  "find": "Finn en del",
  "none": "Ingen slik del",
  "only": "Kun denne",
  "all": "Alle deler",
  "hide": "Skjul",
  "show": "Vis",
  "part": "Del",
  "list": "Deler",
  "exp": "Hva om…",
  "pick": "Velg en del i listen eller klikk på den på modellen.",
  "save": "Lagre",
  "share": "Kopier lenke",
  "csv": "Last ned CSV",
  "saved": "Lagret i denne nettleseren",
  "noStore": "Nettleseren tillater ikke lagring",
  "copied": "Lenke kopiert",
  "copy": "Kopier lenken",
  "del": "Slett",
  "mine": "Lagrede eksperimenter",
  "base": "Originalversjon",
  "was": "var",
  "tick": "Blå markeringer viser originalversjonen.",
  "start3d": "Start 3D",
  "load3d": "Laster modell",
  "fail3d": "Modellen ble ikke lastet. Kontroller tilkoblingen og prøv igjen.",
  "retry": "Prøv igjen",
  "marks": [
   "nøyaktig",
   "forenklet",
   "illustrativt"
  ],
  "marksH": "Hvor tallene kommer fra",
  "marksT": [
   "mekanismens geometri",
   "Undervisningsmodell med publiserte formler",
   "Farge og glød, ikke beregnet"
  ],
  "res": "Resultat",
  "lab": "Åpne i laboratoriet",
  "partsH": "Hva den består av",
  "how": "Hva du kan prøve",
  "model": "Hvor nøyaktig er denne modellen",
  "noGl": "Nettleseren din kan ikke vise 3D her. Tallene og beskrivelsen av hver del fungerer fortsatt."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Trykk",
   "Innsugingsventil",
   "Eksosventil"
  ],
  "turn": "Veivakselvinkel",
  "name": "Firetakts bensinmotor",
  "title": "Hvordan en firetakts motor fungerer: interaktiv 3D-modell",
  "description": "Kjør, skjær opp og demonter en firetakts bensinmotor i 3D. Endre slag, kompresjon, gasspjeld og kamtider og se effekt, trykk og ventilklaring.",
  "lead": "Én sylinder, to ventiler, 720 graders veivakselrotasjon. Alt på skjermen beveger seg etter den samme beregningen.",
  "strokes": [
   [
    "Innsug",
    "Stempelet går ned og den åpne innsugingsventilen slipper inn blandingen av drivstoff og luft."
   ],
   [
    "Kompresjon",
    "Begge ventilene er lukket. Stempelet komprimerer blandingen, og den varmes opp."
   ],
   [
    "Arbeidsslag",
    "Gnisten tenner blandingen. Trykket presser stempelet ned: det eneste slaget som gir arbeid."
   ],
   [
    "Eksos",
    "Eksosventilen åpnes og det stigende stempelet presser ut de brente gassene."
   ]
  ],
  "groups": [
   [
    "Stempelgruppe",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventilmekanisme",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Hus og tenning",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diameter",
  "strokeN": "Slag",
  "pNow": "Trykk",
  "mps": "Gjennomsnittshastighet",
  "k": {
   "stroke": "Stempelhastighet",
   "cr": "Kompresjonsforhold",
   "throttle": "Belastning (gasspjeld)",
   "rpm": "Motorhastighet",
   "timing": "Feil i kamtider"
  },
  "r": {
   "power": "Effekt, kW",
   "torque": "Dreiemoment, N·m",
   "eff": "Virkningsgrad, %",
   "ve": "Luftfylling, %",
   "peak": "Topptrykk, bar",
   "piston": "Stempeltopp, °C",
   "exhaust": "Eksos, °C",
   "retard": "Tenning forsinket med, °",
   "clear": "Ventil til stempel, mm",
   "cc": "Slagvolum, cm³"
  },
  "shareH": "Hvor drivstoffenergien går",
  "energy": {
   "work": "Arbeid",
   "friction": "Friksjon",
   "heat": "Kjøling",
   "exhaust": "Eksos"
  },
  "best": "opptil {v} ved {n}",
  "tPis": "Topptemperatur",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Ventilen treffer stempelet. Med denne timingen ville en ekte motor blitt ødelagt.",
   "stall": "Motoren stopper: gassarbeidet er mindre enn friksjon og pumpetap.",
   "knock": "Tenning (banking): tenningen er allerede forsinket til det maksimale, og 95 oktan bensin eksploderer fortsatt av seg selv.",
   "speed": "Gjennomsnittlig stempelhastighet er over 20 m/s, dette er racing-området."
  },
  "strokesH": "Fire takter",
  "parts": {
   "piston": [
    "Stempel",
    "Tar imot gasstrykket og overfører det til veivstangen. Tennringene tetter mot sylinderveggen.",
    "Hvis den svikter: slitte ringer slipper gass og olje forbi, effekten faller og eksosen ryker."
   ],
   "rod": [
    "Veivstang",
    "Kobler stempelet til veivakselen og gjør rettlinjet bevegelse om til rotasjon.",
    "Hvis den svikter: en brukket veivstang vil vanligvis slå hull i veivhuset."
   ],
   "crankshaft": [
    "Veivaksel",
    "Overfører trykket fra stempelet som dreiemoment. Motvektene balanserer de bevegelige massene.",
    "Hvis den svikter: slitte lager lager kutter, og deretter skjærer akselen seg fast."
   ],
   "flywheel": [
    "Svinghjul",
    "Lagrer energi fra arbeidstakten og holder motoren i gang gjennom de tre andre taktene.",
    "Uten det: en encylindret motor ville stoppet ved lave turtall."
   ],
   "camshafts": [
    "Kamaksler",
    "Kammen åpner ventilene. De roterer med halvparten av veivakselens hastighet, slik at hver ventil åpnes én gang per to omdreininger.",
    "Hvis de svikter: en slitt kam åpner ventilen mindre, og sylinderen får dårlig fylling."
   ],
   "valves": [
    "Ventiler og fjører",
    "Slipper inn blandingen og ut de brente gassene. Fjørene lukker dem og holder dem mot kammen.",
    "Hvis de svikter: en lekk ventil mister kompresjon; en brent ventil må byttes."
   ],
   "timing": [
    "Registerreim",
    "Holder kamakslene i takt med veivakselen i et forhold på to til én.",
    "Hvis den svikter: ventilene stopper mens stempelet fortsetter å bevege seg, og i mange motorer kolliderer de."
   ],
   "plug": [
    "Tennplugg",
    "Tenner blandingen rett før stempelet når toppen.",
    "Hvis den svikter: sylinderen får tenningsfeil og forbrenningsufulstendig drivstoff går ut i eksosen."
   ],
   "head": [
    "Topplokk",
    "Lukker sylinderen fra toppen og holder porter, ventiler og tennplugg.",
    "Hvis det svikter: et skjevt topplokk lekker gass eller kjølevæske gjennom pakningen."
   ],
   "block": [
    "Sylinderblokk",
    "Fører stempelet. Kjølevæske strømmer gjennom den blå vannkappen rundt sylinderen.",
    "Hvis det svikter: uten kjøling utvider stempelet seg og riper sylinderveggen."
   ],
   "crankcase": [
    "Veivhus",
    "Holder veivaksellagrene og oljen.",
    "Hvis det svikter: lavt oljetrykk ødelegger først lagrene."
   ]
  },
  "tries": [
   [
    "Få ventilen til å treffe stempelet",
    "Øk kompresjonen til 13 og flytt kamtimingen til −60°. Klaringen faller til null, slik en hoppet registerreim gjør. Motoren mister også mye kraft."
   ],
   [
    "Bytt slagvei mot turtall",
    "En lengre slagvei gir mer dreiemoment ved lave turtall. Ved 7000 o/min har ikke sylinderen tid til å fylles, friksjonen øker og effekten faller."
   ],
   [
    "Steng gasspjeld",
    "Se effektiviteten falle. Motoren bruker nå energi bare på å suge luft forbi det lukkede spjeldet, noe som er grunnen til at bensinmotorer bruker mye drivstoff ved lav belastning."
   ],
   [
    "Få det til å banke",
    "Kompresjon 13, full gass, lave turtall. Tenningspunktet forskyves stadig senere for å beskytte motoren, men på 95 oktan er ikke dette nok lenger."
   ]
  ],
  "modelText": [
   "Bevegelsen er nøyaktig: stempel, veivstang, ventiler og kamaksel følger den faktiske geometrien til en veivstangmekanisme og flate kamfølgere.",
   "Trykk og temperatur beregnes trinnvis over veivvinkelen. Luft passerer gjennom gasspjeld og åpne ventiler, blandingen bruker tid på å brenne, noe varme går over i veggene og friksjon tar noe av arbeidet. Formlene er velkjente: varmeovergang etter Woschni (1967), friksjon etter Chen og Flynn (1965), og detonasjon etter Douaud og Eyzat (1978) for 95 oktan bensin.",
   "Vi sjekket det mot Opel C20NE: samme 86 × 86 mm, kompresjon 9,2, nominelt på 170 N·m og 85 kW, eller 42,5 N·m og 21 kW per sylinder. Modellen med disse dimensjonene gir opptil 39 N·m og 14 kW. Dreiemomentet er nært. Ved høye turtall er modellen svakere, fordi ventilene er mindre og den utelater luftbølger i innsugsrøret.",
   "Blandingsberiking, kaldstart og slitasje er utelatt. Temperaturer og effekt er omtrentlige. Ikke bruk disse tallene til å designe eller reparere en motor."
  ]
 },
 "planetary": {
  "short": "Girkasse",
  "lines": [
   "Inngang",
   "Utgang"
  ],
  "turn": "Inngangsakselvinkel",
  "name": "Planetgir",
  "title": "Hvordan et planetgir fungerer: interaktiv 3D-modell",
  "description": "Hold ringhjulet, planetbæreren eller solhjulet fast og se hvordan ett girsett reduserer hastigheten eller går baklengs. Endre antall tenner og planethjul, og les av dreiemoment og tannbelastning.",
  "lead": "De samme tannhjulene gir tre ulike utvekslinger. Det som avgjør er hvilken del du holder i ro: automatgir, drillmaskiner og vindturbiner fungerer alle på denne måten.",
  "strokes": [
   [
    "Ringhjul holdes",
    "Inngang på solhjul, utgang på planetbærer. Kraftig reduksjon, samme rotasjonsretning."
   ],
   [
    "Planetbærer holdes",
    "Inngang på solhjul, utgang på ringhjul. Planethjulene roterer på stedet og ringhjulet går baklengs: dette er revers."
   ],
   [
    "Solhjul holdes",
    "Inngang på ringhjul, utgang på planetbærer. Lav reduksjon, samme rotasjonsretning."
   ]
  ],
  "groups": [
   [
    "Tannhjul",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Planetbærer",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Hus",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Tenner",
  "dia": "Delingsdiameter",
  "spin": "Rotasjon på aksel",
  "force": "Kraft på tennene",
  "k": {
   "zs": "Solhjultenner",
   "n": "Planethjul",
   "torque": "Inngangsmoment",
   "rpm": "Inngangshastighet"
  },
  "r": {
   "out": "Utgangsmoment, N·m",
   "stress": "Tanntrykk, MPa",
   "ratio": "Utvekslingsforhold",
   "rpmOut": "Utgangshastighet, rpm",
   "eff": "Tannhjulseffektivitet, %",
   "loss": "Friksjonsvarme, W",
   "safety": "Tannsikkerhetsfaktor",
   "hold": "Stopphold, N·m",
   "top": "Kraft på mest belastet planethjul, N",
   "planet": "Planethastighet, rpm",
   "zp": "Planethjulstann",
   "gap": "Klaring mellom planethjul, mm"
  },
  "shareH": "Hvor kraften går",
  "energy": {
   "useful": "Til utgangen",
   "sun": "Friksjon ved solhjulet",
   "ring": "Friksjon ved ringhjulet"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Kan ikke monteres: summen av solhjul- og ringhjultenner må være delelig med antall planethjul. De røde planethjulene treffer ikke ringhjulets tenner.",
   "touch": "Kan ikke monteres: planethjulene berører hverandre. Bruk færre planethjul eller et større solhjul.",
   "over": "Overbelastning: trykket er over grensen for herdet stål. Tennene vil begynne å få pitting.",
   "near": "Nær grensen: mindre enn 20 % reserve."
  },
  "locked": "Giret har kilt seg og roterer ikke",
  "strokesH": "Tre gir i ett",
  "ringT": "Ringhjulstenner",
  "module": "Modul",
  "range": "Utveksling",
  "parts": {
   "sun": [
    "Solhjul",
    "Sitter i sentrum og berører alle planethjulene samtidig, slik at kraften fordeles mellom dem.",
    "Hvis det svikter: tennene får mer belastning enn de andre og får vanligvis pitting først."
   ],
   "planets": [
    "Planethjul",
    "Ruller mellom solhjulet og ringhjulet. Hvert hjul roterer på sin egen bolt og beveger seg rundt solhjulet med planetbæreren.",
    "Hvis ett svikter: en ødelagt tann faller inn i neste inngrep og kiler igjen girkassen."
   ],
   "ring": [
    "Ringhjul",
    "Tennene er på innsiden. Planethjulene presser mot det når de driver planetbæreren.",
    "Hvis stoppen svikter: ringhjulet roterer fritt og utgangsmomentet forsvinner."
   ],
   "carrier": [
    "Planetbærer",
    "Holder planetboltene med jevne mellomrom og overfører bevegelsen deres til én aksel.",
    "Hvis den svikter: en bøyd bolt gjør at planethjulet står skjevt, og hele belastningen lander på kanten av tannen."
   ],
   "bearings": [
    "Nålselagre",
    "Hvert planethjul roterer på tynne ruller rundt bolten sin. To inngrep presser på lageret samtidig.",
    "Hvis ett svikter: uten olje vil rullene overopphetes, planethjulet vil hyle og kile seg fast."
   ],
   "housing": [
    "Hus",
    "Holder akslene på linje, holder på oljen og tar opp kraften fra stoppen.",
    "Hvis det svikter: ved løse bolter vil hele huset rotere med momentet."
   ],
   "cover": [
    "Frontdeksel",
    "Lukker girene inne og holder inngangsakselens lager.",
    "Hvis det svikter: olje lekker ut gjennom den slitte tetningen."
   ],
   "lock": [
    "Stopp",
    "Holder ett av de tre elementene. I en automatgir gjør bremser og clutcher dette.",
    "Uten denne: alt roterer fritt og utgangen har ikke kraft."
   ]
  },
  "tries": [
   [
    "Monter det umulige",
    "Bruk et solhjul med 26 tenner og tre planethjul. 26 + 84 = 110 er ikke delelig med tre, og planethjulene passer ikke i ringhjulet."
   ],
   [
    "Sett i revers",
    "Hold planetbæreren. Tennene er de samme, men utgangen roterer motsatt vei, 3,5 ganger langsommere enn inngangen."
   ],
   [
    "Dobbel antall planethjul",
    "Seks planethjul i stedet for tre dobler ikke styrken: på grunn av unøyaktigheter vil det mest belastede tannhjulet bære 44 % mer enn gjennomsnittet. Sammenlign med tre på samme solhjul."
   ],
   [
    "Overbelast tennene",
    "Øk inngangs-dreiemomentet til 170 N·m. Sikkerhetsfaktoren faller under én. Et større solhjul vil bringe den opp igjen, men utvekslingen blir mindre."
   ]
  ],
  "modelText": [
   "Bevegelse og geometri er nøyaktige: tennene er ekte evolventprofiler, modul 1,5 mm, inngrepsvinkel 20°. Alle hastigheter følger av tannantallet. Monteringskontrollen er også nøyaktig.",
   "Tannfriksjon beregnes med Ohlendorfs tapfaktor (1958) og Schlenks friksjonsformel (1994). Tandtrykket følger Hertz, og grensen på 1240 MPa er AGMA-verdien for herdet og kjemisk herdet stål. Ujevn belastning mellom planethjulene er 1,10 for tre, 1,25 for fire, 1,35 for fem og 1,44 for seks, som i IEC 61400-4.",
   "Til sammenligning oppgir Neugart en virkningsgrad på 97–98 % for sine etttrinns planetgir. Denne modellen gir omtrent 99 % fordi den kun beregner tannfriksjon. Tetninger, lagre og oljesprut tar resten.",
   "Tannbrudd ved tannfoten, støt, slitasje og oljeoppvarming er ikke inkludert. Ikke bruk disse tallene til å designe en girkasse."
  ]
 },
 "pagesText": {
  "about": [
   "Om Mechanica",
   "Mechanica er en samling mekanismer som fungerer i nettleseren. Hver modell er bygget med egne dimensjoner, så når du endrer én, endres form, bevegelse og tall sammen.",
   "Hver modell oppgir nøyaktig hva den beregner og hva den forenkler.",
   "Mechanica er en del av Disserio."
  ],
  "privacy": [
   "Personvern",
   "Modellene kjøres i nettleseren din. Innstillingene du velger og eksperimentene du lagrer blir værende på din enhet og sendes ikke til oss.",
   "Vi krever ikke brukerkonto.",
   "Enkelte referansesider viser annonser fra Google. Google kan bruke informasjonskapsler for å vise, måle og tilpasse dem. Du kan blokkere eller slette informasjonskapsler i nettleseren din og slå av annonsepersonalisering på adssettings.google.com."
  ],
  "terms": [
   "Vilkår",
   "Modellene er for læring. Ikke bruk dem til design, reparasjon eller sertifisering av maskiner.",
   "Du kan lenke til hvilken som helst side og vise modellene i undervisningen."
  ],
  "contact": [
   "Kontakt",
   "Har du funnet en feil i en mekanisme eller vil foreslå en ny? Skriv til info@soavtor.org."
  ]
 },
 "nf": [
  "Denne delen mangler",
  "Det finnes ingen side på denne adressen. Motoren her mangler stempel, så den kommer heller ingen vei.",
  "Til laboratoriet"
 ]
};
