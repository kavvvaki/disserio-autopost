// Swedish. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Differential",
  "lines": [
   "Vänster hjul",
   "Höger hjul"
  ],
  "turn": "Kardanaxelns vinkel",
  "name": "Differential",
  "title": "Hur en differential fungerar: interaktiv 3D-modell",
  "description": "Kör axeln genom en kurva, placera ett hjul på is och lås differentialen. Se hur varvtal, vridmoment och dragkraft för varje hjul förändras.",
  "lead": "I en kurva färdas det yttre hjulet en längre sträcka än det inre. Differentialen gör att de kan rotera med olika hastighet och ändå driva båda hjulen.",
  "strokes": [
   [
    "Öppen",
    "Hjulen kan rotera med olika hastighet, men båda får alltid samma vridmoment."
   ],
   [
    "Låst",
    "Båda hjulen roterar som en enhet. Hjulet med grepp kan ta nästan hela vridmomentet."
   ]
  ],
  "groups": [
   [
    "Utväxling",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Differential",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Axel",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Tänder",
  "spin": "Varvtal",
  "leftW": "Vänster hjul",
  "rightW": "Höger hjul",
  "final": "Utväxlingsförhållande",
  "track": "Avstånd mellan hjulen",
  "k": {
   "turn": "Kurvradie",
   "left": "Grepp, vänster hjul",
   "right": "Grepp, höger hjul",
   "torque": "Vridmoment på axeln",
   "speed": "Bilens hastighet",
   "lock": "Differential"
  },
  "r": {
   "pull": "Dragkraft axel, N",
   "tr": "Vridmoment, höger hjul, N·m",
   "tl": "Vridmoment, vänster hjul, N·m",
   "nl": "Vänster hjul, rpm",
   "nr": "Höger hjul, rpm",
   "cage": "Differentialhuv, rpm",
   "spider": "Satellithjul på pinne, rpm",
   "hill": "Stigning för en bil på 1 600 kg, %",
   "used": "Vridmoment till vägen, %",
   "scrub": "Vridning mellan hjulen, N·m"
  },
  "shareH": "Vilket hjul som får kraften",
  "energy": {
   "left": "Vänster",
   "right": "Höger"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "rpm",
   "turns": "varv",
   "straight": "rakt"
  },
  "warn": {
   "spin": "Ett hjul spinner. Det andra får inte mer vridmoment än det spinnande hjulet, så bilen drar knappt.",
   "both": "Båda hjulen spinner: det finns mer vridmoment än vad vägen kan hantera.",
   "wind": "Låst i en kurva: hjulen kan inte rotera med olika hastighet, så däcken slirar och axeln vrids."
  },
  "strokesH": "Öppen och låst",
  "parts": {
   "pinion": [
    "Drivkugge",
    "För in rotationen från kardanaxeln i axeln och vrider den 90°.",
    "Vid fel: en sliten drivkugge tjuter under belastning och tappar sedan tänder."
   ],
   "crown": [
    "Kronhjul",
    "Har nästan fyra gånger så många tänder som drivkuggen, så det roterar långsammare och med högre vridmoment.",
    "Vid fel: axeln knackar en gång per varv och drivningen försvinner."
   ],
   "cage": [
    "Differentialhuv",
    "Är bultad i kronhjulet och roterar satellithjulen med sig.",
    "Vid fel: kugghjulen tappar sin inriktning och går sönder."
   ],
   "spiders": [
    "Satellithjul",
    "På en rak väg roterar de inte på sin pinne. I en kurva rullar de, vilket saktar ner ett hjul och accelererar det andra.",
    "Vid fel: efter långvarigt hjulspinn utan tillräckligt med olja kan de skära mot pinnen."
   ],
   "sides": [
    "Sidofelshjul",
    "Ett för varje hjul. Båda rör samma små satelithjul, så båda får samma vridmoment.",
    "Om ett går sönder: inget hjul drivs."
   ],
   "shafts": [
    "Drivaxlar",
    "För över vridmomentet från sidofelshjulen till hjulen.",
    "Om en går sönder: en öppen differential slutar driva båda hjulen."
   ],
   "wheels": [
    "Hjul",
    "Vita prickar visar hur mycket varje hjul har roterat.",
    "Om däcken har olika storlek: satelithjulen snurrar hela tiden och slits ut."
   ],
   "housing": [
    "Axelhuset",
    "Håller kugghjulen på plats, håller oljan inne och bär bilens vikt.",
    "Om det läcker: olja läcker förbi tätningarna och kugghjulen går torra."
   ]
  },
  "tries": [
   [
    "Ta en skarp kurva",
    "Ställ in radien till 5 m. Det yttre hjulet roterar 35 % snabbare än det inre, och vridmomentet förblir lika."
   ],
   [
    "Placera ett hjul på is",
    "Sänk friktionen för det vänstra hjulet till 0,05. Det högra hjulet står på torr väg, men drivkraften sjunker till 400 N."
   ],
   [
    "Lås",
    "Samma is på en raksträcka, men med låsning. Det torra hjulet tar vridmomentet och drivkraften är tillbaka till 1 804 N."
   ],
   [
    "Lås i en kurva",
    "Nu är låsningen skadlig: däcken måste slira och hjulen arbetar mot varandra."
   ]
  ],
  "modelText": [
   "Varvtalen är exakta: de följer av antalet kuggar, kurvradien och avståndet på 1,5 m mellan hjulen. Kugghjulen är riktiga koniska kugghjul.",
   "Vridmomentet är förenklat. En öppen differential delar det lika, och hjulet med minst friktion sätter gränsen. Varje hjul bär 4 000 N och har en radie på 0,31 m.",
   "Hur snabbt ett hjul som spinner roterar är endast illustrativt. Friktion i kugghjulen, däckslirning och viktförskjutning i en kurva är inte medräknade. Vid låsning i en kurva uppskattas spänningen utifrån friktionen på det svagare däcket.",
   "Riktiga begränsade differentialer (Torsen) arbetar mellan dessa två tillstånd."
  ]
 },
 "brake": {
  "short": "Broms",
  "step": "Steg",
  "lines": [
   "Hastighet",
   "Bromsskivans temperatur"
  ],
  "turn": "Bromsmoment",
  "name": "Bromsskiva",
  "title": "Hur en bromsskiva fungerar: interaktiv 3D-modell",
  "description": "Stoppa en bil från vilken hastighet som helst och se vart energin tar vägen. Ändra tryck, skiva och kolvstorlek, upprepa inbromsningen och se hur bromsarna bleknar.",
  "lead": "En broms omvandlar rörelse till värme. Tryck på pedalen, och på några sekunder absorberar skivan all energi som motorn har gett bilen.",
  "strokes": [
   [
    "Första tredjedelen",
    "Nu försvinner mer än hälften av energin, eftersom energin ökar med hastighetens kvadrat."
   ],
   [
    "Andra tredjedelen",
    "Bilen går långsammare, så skivan värms upp mindre."
   ],
   [
    "Sista tredjedelen",
    "Endast ungefär en tiondel av energin återstår."
   ]
  ],
  "groups": [
   [
    "Roterar med hjulet",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Klämmer",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Håller",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Yttemperatur",
  "thick": "Tjocklek",
  "muN": "Lägsta friktion",
  "clampN": "Klämkraft",
  "press": "Tryck",
  "mass": "Belastning på detta hjul",
  "k": {
   "speed": "Hastighet",
   "bar": "Bromstryck",
   "disc": "Skivdiameter",
   "bore": "Kolvdiameter",
   "stops": "Bromsningar i rad"
  },
  "r": {
   "dist": "Bromssträcka, m",
   "peak": "Högsta temperatur, °C",
   "time": "Tid, s",
   "decel": "Genomsnittlig retardation, g",
   "clamp": "Klämkraft, kN",
   "torque": "Bromsmoment, N·m",
   "power": "Effekt vid start, kW",
   "heat": "Värme per bromsning, kJ",
   "bulk": "Skiva efter bromsning, °C",
   "mu": "Lägsta friktion för belägg"
  },
  "shareH": "När energin avförs",
  "energy": {
   "first": "Första tredjedelen",
   "second": "Andra tredjedelen",
   "third": "Sista tredjedelen"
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
   "never": "Bilen stannar inte inom 90 sekunder.",
   "fade": "Fading: beläggen är för varma och har sämre grepp. Pedalen trycks ner som vanligt, men sträckan ökar.",
   "slip": "Däcket är vid sin gräns. Mer tryck förkortar inte bromssträckan; här skulle ABS gå in."
  },
  "strokesH": "En bromsning i tre delar",
  "parts": {
   "disc": [
    "Bromsskiva",
    "Roterar med hjulet och tar upp värme. Kanalerna mellan de två halvorna pumpar luft genom skivan.",
    "Om den deformeras: en överhettad skiva slår sig och pedalen vibrerar."
   ],
   "pads": [
    "Bromsbelägg",
    "Två block klämmer skivan från båda sidor. Deras friktion skapar bromsmomentet.",
    "Om de slits ut: metall mot metall skär i skivan."
   ],
   "piston": [
    "Kolv",
    "Vätskan trycker ut den och den pressar det inre belägget mot skivan.",
    "Om den kärvar: belägget fortsätter att skava och skivan överhettas."
   ],
   "caliper": [
    "Flytande bromsok",
    "När kolven trycker åt ett håll, glider oket åt det andra hållet och drar in det yttre belägget.",
    "Om den kärvar: endast ett belägg fungerar och slits snabbt."
   ],
   "bracket": [
    "Hållare och styrpinnar",
    "Fäster oket vid axeln och låter det glida på två pinnar.",
    "Om pinnarna rostar: oket kan inte centreras mot skivan."
   ],
   "line": [
    "Bromsslang",
    "Överför trycket från pedalen. Vätskan är nästan okomprimerbar, så kraften kommer omedelbart.",
    "Om luft eller ånga kommer in: pedalen sjunker och bromsen biter inte."
   ],
   "hub": [
    "Nav",
    "Fogar samman skivan, hjulet och lagret.",
    "Om lagret slits: hjulet brummar och skivan vobblar."
   ]
  },
  "tries": [
   [
    "Dubbla hastigheten",
    "Bromsa från 200 km/h istället för 100. Sträckan är ungefär fyra gånger längre: 268 m istället för 64 m."
   ],
   [
    "Överhetta bromsarna",
    "Tio bromsningar i rad. Skivan når över 550 °C och den sista bromsningen är nästan 50 % längre än den första."
   ],
   [
    "Tryck hårdare",
    "Vid 120 bar når däcket sin gräns. Avståndet är 41 m, och vid 100 bar är det detsamma."
   ],
   [
    "Montera en större skiva",
    "Samma tio inbromsningar med en 360 mm skiva. Den har mer massa och längre hävarm: 54 m istället för 95 m."
   ]
  ],
  "modelText": [
   "Klämkraften är exakt: tryck gånger kolvareal. Det yttre bromsbelägget pressas med samma kraft.",
   "Inbromsningen beräknas i små steg: hastighet, avstånd och värmen som går in i skivan. Ett hjul bär 400 kg, däckets grepp är 0,95 och all värme går in i skivan.",
   "Friktionen i belägget är 0,40 upp till 350 °C och sjunker sedan till hälften vid 650 °C. Detta är en typisk kurva, inte en specifik produkt. Verkliga belägg varierar kraftigt.",
   "Skivan är gjord av grått gjutjärn. Yttemperatur beräknas med formeln för värmeflöde i ett tjockt kropp, så det är en uppskattning. Hotspots, lufthastighet och viktförskjutning framåt är inte medräknade."
  ]
 },
 "pump": {
  "short": "Pump",
  "lines": [
   "Flöde",
   "Medelvärde"
  ],
  "turn": "Drevvinkel",
  "name": "Kugghjulspump",
  "title": "Hur en kugghjulspump fungerar: interaktiv 3D-modell",
  "description": "Följ oljan runt kugghjulen och se varför den inte flödar tillbaka. Ändra tryck, varvtal, spel och viskositet och läs av flöde och verkningsgrad.",
  "lead": "Två kugghjul transporterar olja på utsidan och stänger vägen tillbaka där de möts. Sådana pumpar matar motorolja, grävmaskiner och pressar.",
  "strokes": [
   [
    "Utmatning",
    "Tanden går in i gapet och pressar ut oljan i utloppet."
   ],
   [
    "Fyllning",
    "Tänderna separeras, utrymmet ökar och olja strömmar in från inloppet."
   ],
   [
    "Transport uppåt",
    "Väggen stänger gapet. Oljan följer med kugghjulet."
   ],
   [
    "Transport mot utlopp",
    "Gapet når utloppet och möter högt tryck."
   ]
  ],
  "groups": [
   [
    "Kugghjul",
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
    "Stöd",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Tänder",
  "dia": "Yttre diameter",
  "load": "Belastning på kugghjul",
  "module": "Modul",
  "k": {
   "bar": "Tryck",
   "rpm": "Varvtal",
   "gap": "Spel vid tandspets",
   "oil": "Oljeviskositet",
   "z": "Tänder",
   "width": "Kugghjulsbredd"
  },
  "r": {
   "real": "Flöde, l/min",
   "eff": "Verkningsgrad, %",
   "V": "Slagvolym, cm³ per varv",
   "leak": "Läckage tillbaka, l/min",
   "ev": "Volumetrisk verkningsgrad, %",
   "torque": "Vridmoment på axel, N·m",
   "pin": "Effekt in, kW",
   "out": "Hydraulisk effekt, kW",
   "ripple": "Flödespulsation, %",
   "speed": "Tandspetshastighet, m/s",
   "force": "Sidokrafter på kugghjul, kN"
  },
  "shareH": "Var effekten tar vägen",
  "energy": {
   "oil": "In i oljan",
   "leak": "Läckage",
   "drag": "Friktion"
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
   "dry": "Inget kommer ut: all olja läcker tillbaka genom spleten.",
   "fill": "För snabbt: urholkningarna hinner inte fyllas i tid och pumpen börjar kaviteras.",
   "worn": "En tredjedel eller mer av oljan läcker tillbaka. Så beter sig en sliten pump."
  },
  "strokesH": "En urholkning",
  "parts": {
   "drive": [
    "Drivhjul",
    "Motorn driver det, som i sin tur driver det andra kugghjulet.",
    "Vid fel: smutsiga tänder gör att oljan läcker tillbaka."
   ],
   "driven": [
    "Drivet kugghjul",
    "Roterar åt motsatt håll och för med sig sin halva mängd olja.",
    "Vid skärning: axeln går sönder eller drivningen stannar."
   ],
   "body": [
    "Kropp",
    "Väggen ligger nästan mot tänderna och stänger in oljan i urholkningarna.",
    "Vid slitage: trycket pressar kugghjulen mot inloppet så att de skrapar mot väggen."
   ],
   "cover": [
    "Lock",
    "Täcker kugghjulens ändar. Spaltmåttet här är lika viktigt som vid spetsarna.",
    "Vid böjning: oljan läcker förbi kugghjulens ändytor."
   ],
   "bushes": [
    "Lager",
    "Tar upp sidokrafterna eftersom trycket pressar båda kugghjulen mot inloppet.",
    "Vid slitage: kugghjulen hamnar ur centrum och skadar kroppen."
   ],
   "seal": [
    "Axeltätning",
    "Håller oljan inne där axeln går ut ur locket.",
    "Vid fel: pumpen droppar eller suger in luft."
   ],
   "ports": [
    "Inlopp och utlopp",
    "Blått är olja från tanken, orange är olja under tryck.",
    "Om inloppet är för smalt: pumpen ylar och metallen får gropfräsning."
   ]
  },
  "tries": [
   [
    "Slit ut pumpen",
    "Öka spaltmåttet från 25 till 80 µm. Läckaget ökar med spaltens kub: 33 gånger."
   ],
   [
    "Värm oljan",
    "Varm olja är tunn. Vid 10 mPa·s och 50 µm förlorar pumpen nästan en tredjedel av sin kapacitet."
   ],
   [
    "Använd färre tänder",
    "Nio tänder istället för tolv: flödet pulserar mer, 23 % istället för 18 %."
   ],
   [
    "Rotera långsamt",
    "Vid 200 rpm med ett spaltmått på 60 µm läcker allt tillbaka och inget kommer ut."
   ]
  ],
  "modelText": [
   "Geometri och slagvolym är exakt för äkta evolventtänder: modul 3 mm, ingreppsvinkel 20°. Pulseringen uppstår genom tändernas rörliga kontaktpunkt.",
   "Läckage beräknas som laminärt flöde genom en smal spalt vid tandspetsarna och vid kugghjulens ändytor. Det ökar med spaltens kub och minskar med viskositeten.",
   "Friktion: skjuvning av oljan i spalterna plus 3,5 % av tryckmomentet. Verkliga pumpar förlorar mer i lager och tätningar.",
   "Det gula spåret är markerat endast för att det ska vara lätt att följa. Hastighetsgränsen 9 m/s är en tumregel."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Topp {v} vid {n} rpm",
  "lines": [
   "Fas A",
   "Fas B",
   "Fas C"
  ],
  "turn": "Rotorvinkel",
  "name": "Elektrisk motor",
  "title": "Hur en borstlös elmotor fungerar: interaktiv 3D-modell",
  "description": "Se hur strömmen går genom lindningarna och drar med sig magneterna. Ändra spänning, ström, varvtal och poler för att se vridmoment, hastighet och värme.",
  "lead": "Tre grupper av lindningar växlar i tur och magneterna följer efter. Motorer som dessa driver elbilar, skotrar, drönare och verktyg.",
  "strokes": [
   [
    "Fas A leder",
    "Lindning A har den högsta strömmen och drar hårdast."
   ],
   [
    "Fas B leder",
    "Strömmen har flyttat till lindning B och fältet har följt med."
   ],
   [
    "Fas C leder",
    "Lindning C tar över. Sedan är det A:s tur igen."
   ]
  ],
  "groups": [
   [
    "Står stilla",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Roterar",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Mellan dem",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magneter",
  "field": "Fält i spalt",
  "heat": "Värme",
  "temp": "Temperatur",
  "slots": "Statortänder",
  "kt": "Vridmoment per ampere",
  "length": "Kärnlängd",
  "k": {
   "rpm": "Hastighet",
   "amp": "Ström",
   "volt": "Matningsspänning",
   "turns": "Varv i lindning",
   "poles": "Magneter"
  },
  "r": {
   "torque": "Vridmoment, N·m",
   "out": "Effekt, kW",
   "eff": "Verkningsgrad, %",
   "i": "Ström, A",
   "emf": "Motspänning, V",
   "room": "Tillgänglig spänning, V",
   "free": "Maxhastighet, rpm",
   "copper": "Värme i koppar, W",
   "iron": "Värme i järn, W",
   "temp": "Lindningstemperatur, °C",
   "freq": "Strömfrekvens, Hz"
  },
  "shareH": "Effektförlust",
  "energy": {
   "work": "Till axeln",
   "copper": "Koppar",
   "iron": "Järn och lager"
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
   "hot": "Överhettning: om den körs så här länge skulle lindningen nå över 155 °C. Isoleringen bränns sönder.",
   "fast": "Inget vridmoment: vid denna hastighet genererar magneterna lika mycket spänning som matningen ger, så ingen ström flyter.",
   "weak": "Det finns inte tillräckligt med spänning för full ström vid denna hastighet."
  },
  "strokesH": "Strömmen går i en loop",
  "parts": {
   "stator": [
    "Statorkärna",
    "Tunna stålplattor med tolv tänder. De leder det magnetiska fältet till rotorn.",
    "Om plattorna vidrör varandra: virvelströmmar värmer stålet."
   ],
   "coils": [
    "Lindningar",
    "Strömmen gör varje tand till en magnet. Orange och blått visar de två riktningarna.",
    "Om isoleringen brinner: lindningarna kortsluts och motorn stannar."
   ],
   "magnets": [
    "Magneter",
    "Nord- och sydpoler växlar. Lindningarna drar i vissa och trycker på andra.",
    "Om de överhettas: förlorar de sin styrka permanent."
   ],
   "rotor": [
    "Rotorkärna",
    "Håller magneterna och sluter fältets bana. Hål gör den lättare.",
    "Om en magnet lossnar: skrapar den mot statorn."
   ],
   "shaft": [
    "Axel",
    "För ut vridmomentet. Spjälan förhindrar att remskivan slirar.",
    "Om den böjs: den smala spalten stängs på ena sidan."
   ],
   "bearings": [
    "Lager",
    "Håll rotorn i mitten, ett millimeter från tänderna.",
    "Om de slits: motorn brummar och sedan vidrör rotorn statorn."
   ],
   "housing": [
    "Kåpa",
    "Dess flänsar avger värme till luften.",
    "Om den täcks av smuts: motorn överhettas vid normal belastning."
   ],
   "cover": [
    "Främre lock",
    "Håller det främre lagret och täcker lindningarna.",
    "Om det lossnar: rotorn går ur centrum."
   ]
  },
  "tries": [
   [
    "Hitta maxhastighet",
    "Ställ in 3 500 rpm. Magneterna ger högre spänning än matningen, och vridmomentet försvinner."
   ],
   [
    "Linda färre varv",
    "Sex varv istället för tolv: motorn når 5 000 rpm, men ger hälften så stort vridmoment per ampere."
   ],
   [
    "Överbelasta",
    "Tre gånger strömmen ger tre gånger vridmomentet och nästan nio gånger mer värme i kopparen."
   ],
   [
    "Halvera spänningen",
    "Vid 24 V drar motorn lika hårt, men maxhastigheten är hälften så låg."
   ]
  ],
  "modelText": [
   "Ström, frekvens och lindningsordning är exakt för en idealisk drivning som håller strömmen i takt med rotorn.",
   "Vridmomentet kommer från fältet i spaltgapet (0,85 T), trådlängden och lindningsfaktorn: 0,866 med 8 magneter, 0,933 med 10 och 14.",
   "Kopplarförluster beror på trådens resistans när den är varm. Järnförluster och temperatur är uppskattningar: 0,9 °C per watt efter lång drift.",
   "Vridmomentsrippel, magnetförsvagning vid värme och drift över maxhastighet genom fältförsvagning är inte medräknade."
  ]
 },
 "nav": {
  "menu": "Meny",
  "mechs": "Mekanismer",
  "practice": "Öva",
  "workshop": "Kugghjulslabb",
  "sheets": "Arbetsblad",
  "experiments": "Experiment",
  "saved": "Mina experiment",
  "glossary": "Ordlista",
  "method": "Hur vi beräknar",
  "pricing": "Planer"
 },
 "cat": {
  "title": "Mekanismer i 3D: motor, växlar, broms, pump, motor",
  "description": "Funktionella 3D-modeller av sex mekanismer och en lista över alla deras delar. Öppna valfri modell i laboratoriet, montera isär och ändra måtten.",
  "lead": "Varje modell fungerar, kan monteras isär och ändras.",
  "find": "Hitta en mekanism eller en del",
  "parts": "Alla delar",
  "none": "Ingenting hittades. Prova ett annat ord.",
  "more": "Beskrivning"
 },
 "exp": {
  "title": "Experiment med mekanismer",
  "description": "Färdiga experiment: sätt ett hjul på is, överhetta en broms, slit ut en pump, förstör en motor. Varje experiment öppnas i laboratoriet med allt förinställt.",
  "lead": "Ett klick ställer in allt. Ändra sedan vad du vill."
 },
 "prac": {
  "title": "Övning: kan du delarna?",
  "description": "Tio snabba frågor om delar i motor, växellåda, differential, broms, pump och motor. Svaren kontrolleras direkt.",
  "lead": "Tio frågor. Identifiera en del utifrån dess bild eller dess funktion.",
  "start": "Start",
  "which": "Vilken del är detta?",
  "does": "Vad gör denna del?",
  "right": "Rätt",
  "wrong": "Nej, det är: {x}",
  "next": "Nästa",
  "of": "Fråga {a} av {b}",
  "score": "{a} av {b}",
  "again": "Försök igen",
  "best": "Bästa resultat: {a} av {b}",
  "review": "Värt att titta på igen",
  "all": "Alla mekanismer"
 },
 "saved": {
  "title": "Mina experiment",
  "description": "Experiment som du har sparat i laboratoriet.",
  "lead": "De sparas endast i denna webbläsare. För att öppna ett experiment på en annan enhet, kopiera dess länk.",
  "empty": "Inget här än. Ändra något i laboratoriet och tryck på Spara.",
  "open": "Öppna",
  "copy": "Kopiera länk"
 },
 "gl": {
  "title": "Mekanismordlista",
  "description": "Korta förklaringar av orden som används i modellerna: vridmoment, utväxling, modul, kompressionsgrad, bromsfading, slagvolym och andra.",
  "lead": "Varje ord förklaras med en eller två meningar.",
  "terms": [
   [
    "Kuggspel",
    "Det lilla mellanrummet mellan ingripande kuggar. Utan det kärvar kugghjulen vid uppvärmning."
   ],
   [
    "Bromsfading",
    "Förlust av bromskraft när beläggen blir för varma."
   ],
   [
    "Kavitation",
    "Bubblor som bildas där vätsketrycket blir för lågt. När de kollapsar skadas metallen."
   ],
   [
    "Kompressionsgrad",
    "Hur många gånger volymen ovanför kolven minskar från dess lägsta till dess högsta punkt."
   ],
   [
    "Täckningsgrad",
    "Hur många par kuggar som i genomsnitt arbetar samtidigt. Den måste vara högre än ett, annars rycker kraftöverföringen."
   ],
   [
    "Slagvolym",
    "Volymen som en pump eller en motor förflyttar under en hel cykel."
   ],
   [
    "Verkningsgrad",
    "Andelen av den tillförda energin som blir till nyttigt arbete."
   ],
   [
    "Friktionskoefficient",
    "Hur stor friktionen är i förhållande till kraften som pressar två ytor mot varandra."
   ],
   [
    "Utväxling",
    "Hur många varv ingången snurrar för ett varv av utgången."
   ],
   [
    "Involut",
    "Kurvan som utgör en kuggs profil. Kugghjul med sådana kuggar roterar jämnt även om axlarna står något för långt ifrån varandra."
   ],
   [
    "Modul",
    "Storleken på en kugge: delningsdiametern dividerat med antalet kuggar. Kugghjul ingriper endast om deras moduler är desamma."
   ],
   [
    "Delningscirkel",
    "Den imaginära cirkeln som två kugghjul rullar på utan att glida."
   ],
   [
    "Effekt",
    "Arbete utfört per sekund. Vid rotation är det vridmoment gånger varvtal."
   ],
   [
    "Ingreppsvinkel",
    "Vinkeln som en kugge trycker på en annan. Vanligtvis 20 grader."
   ],
   [
    "Slaglängd",
    "Kolvens väg från ena änden till den andra."
   ],
   [
    "Vridmoment",
    "Vridkraft: kraften multiplicerad med hävarmens längd."
   ],
   [
    "Underkäppning",
    "En förtunning vid kuggens rot på kugghjul med få kuggar. Skärverktyget tar bort materialet."
   ],
   [
    "Viskositet",
    "Hur trögflytande en vätska är. Varm olja är tunnare än kall olja."
   ]
  ]
 },
 "meth": {
  "title": "Hur Mechanica beräknar",
  "description": "Vad som är exakt i våra modeller, vad som är förenklat och vad som utelämnats för varje mekanism.",
  "lead": "Varje siffra har en av tre etiketter. Nedan förklaras vad de betyder."
 },
 "ws": {
  "title": "Kugghjulsgenerator: STL-, DXF- och SVG-filer",
  "description": "Designa ett kugghjulspar, ett ringhjul eller ett planetväxelset, se hur de ingriper och ladda ner filer för 3D-utskrift, laserskärning eller CAD.",
  "h1": "Kugghjulsværkstad",
  "lead": "Ställ in måtten, se hur kuggarna ingriper och hämta filer för 3D-skrivare, laser eller CAD.",
  "kinds": [
   "Två kugghjul",
   "Kugghjul i ring",
   "Planetväxelset"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Tänder, första kugghjulet",
   "z2": "Tänder, andra kugghjulet",
   "zs": "Tänder, solhjul",
   "zp": "Tänder, planethjul",
   "zr": "Tänder, ringhjul",
   "n": "Antal planethjul",
   "angle": "Ingreppsvinkel",
   "width": "Tjocklek, mm",
   "shape": "Axelhål",
   "hole": "Hålstorlek, mm",
   "play": "Tandgap för utskrift, mm"
  },
  "shapes": [
   "Rund",
   "D-formad",
   "Sexkant"
  ],
  "r": {
   "ratio": "Utväxling",
   "a": "Avstånd mellan axlar, mm",
   "d1": "Yttre diameter, första, mm",
   "d2": "Yttre diameter, andra, mm",
   "rim": "Ringens yttre diameter, mm",
   "contact": "Tänder i ingrepp",
   "zr": "Tänder på ringhjulet"
  },
  "bad": {
   "hole": "Hålet är för stort: det når ända in i tänderna.",
   "clash": "Ringhjulet behöver minst tio tänder mer än kugghjulet inuti.",
   "fit": "Setet kan inte monteras: summan av solhjulets och ringhjulets tänder måste vara delbar med antalet planethjul.",
   "touch": "Planethjulen tar i varandra. Använd färre planethjul eller ett större solhjul.",
   "thin": "Få tänder: botten är avsmalnad som vid en riktig fräsning. Kugghjulet fungerar, men det är svagare.",
   "point": "Tänderna skulle bli spetsiga, så de har gjorts något kortare."
  },
  "files": "Filer",
  "svgT": "Kontur för ritning och laser",
  "dxfT": "Kontur för CAD och laser",
  "stlT": "Solid för 3D-utskrift",
  "run": "Rotera",
  "stop": "Stopp",
  "link": "Kopiera länk",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Utskrift",
    "Lämna 0,1–0,2 mm tandgap. Om kuggarna kärvar, lägg till lite mer."
   ],
   [
    "Exakt form",
    "Tänderna är sanna evolventer med en botten som lämnats av en rät fräs. Enheten är millimeter."
   ],
   [
    "Styrka",
    "Detta verktyg kontrollerar inte om kugghjulet håller för din belastning."
   ]
  ]
 },
 "sh": {
  "title": "Fysikuppgifter om maskiner med svar",
  "description": "Skapa utskrivbara arbetsblad om motorer, växlar, bromsar, pumpar och motorer. Varje student får olika siffror och svaren är färdiga.",
  "h1": "Arbetsblad",
  "lead": "Samma problem, olika siffror för varje student. Svaren finns på en separat sida.",
  "topics": "Ämnen",
  "count": "Problem",
  "variants": "Varianter",
  "make": "Andra tal",
  "print": "Skriv ut eller spara som PDF",
  "answers": "Svar",
  "variant": "Variant {n}",
  "name": "Namn",
  "cls": "Klass",
  "key": "Med svar",
  "link": "Kopiera länk",
  "pick": "Välj minst ett ämne.",
  "q": {
   "swept": [
    "En cylinder har en borr på {b} mm och en slaglängd på {s} mm. Vilken volym sveper kolven?",
    "cm³"
   ],
   "ratio": [
    "Kolven sveper {v} cm³, och {c} cm³ återstår ovanför den i toppläget. Beräkna kompressionsgraden.",
    ""
   ],
   "piston": [
    "Slaglängden är {s} mm och axeln roterar med {n} rpm. Beräkna kolvens medelhastighet.",
    "m/s"
   ],
   "sun": [
    "En planetväxel har {s} kuggar på solhjulet och {r} på ringhjulet. Ringhjulet är fixerat och solhjulet är drivet. Hur många gånger långsammare roterar planethållaren?",
    ""
   ],
   "planet": [
    "Solhjulet har {s} kuggar och ringhjulet {r}. Hur många kuggar har varje planethjul?",
    ""
   ],
   "outer": [
    "En bil svänger med radien {r} m. Hjulen sitter 1,5 m isär och roterar i genomsnitt med {n} rpm. Hur snabbt roterar det yttre hjulet?",
    "rpm"
   ],
   "clamp": [
    "Bromstrycket är {p} bar och kolvdiametern är {d} mm. Med vilken kraft trycker den mot belägg?",
    "kN"
   ],
   "heat": [
    "En bil med massan {m} kg stannar från {v} km/h. Hur mycket värme absorberar bromsarna?",
    "kJ"
   ],
   "stop": [
    "En bil färdas i {v} km/h och retarderar med {a} m/s². Beräkna bromssträckan.",
    "m"
   ],
   "flow": [
    "En pump förflyttar {v} cm³ per varv vid {n} rpm. Den volymetriska verkningsgraden är {e} %. Beräkna flödet.",
    "l/min"
   ],
   "hydro": [
    "En pump levererar {q} l/min vid {p} bar. Beräkna flödeseffekten.",
    "kW"
   ],
   "hertz": [
    "En motor har {m} magneter och roterar med {n} rpm. Beräkna strömfrekvensen.",
    "Hz"
   ],
   "shaft": [
    "En motor ger {t} N·m vid {n} rpm. Beräkna dess effekt.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Köp och returer",
  "seller": "Säljare",
  "title": "Prisplaner",
  "description": "Laboratoriet är gratis. En betalplan ger tillgång till kugghjulsfiler för 3D-utskrift och CAD, arbetsblad för hela klasser, samt högupplösta bilder och videor av modellerna.",
  "lead": "Laboratoriet, övningar och ordlista är gratis för alla och kommer att förbli så.",
  "free": "Gratis",
  "pro": "Verkstad",
  "now": "Betalning är ännu inte öppen. Tills dess är alla verktyg nedan gratis att använda.",
  "rows": [
   [
    "Alla mekanismer och experiment",
    1,
    1
   ],
   [
    "Kugghjulsberäkning och SVG-kontur",
    1,
    1
   ],
   [
    "STL- och DXF-filer",
    0,
    1
   ],
   [
    "Arbetsblad, en variant",
    1,
    1
   ],
   [
    "Arbetsblad, upp till 30 varianter med svar",
    0,
    1
   ],
   [
    "Bilder upp till 1600 px",
    1,
    1
   ],
   [
    "4K-bilder utan bakgrund och video",
    0,
    1
   ],
   [
    "Användning av bilder och filer i kommersiellt arbete",
    0,
    1
   ]
  ],
  "plans": {
   "month": "En månad",
   "year": "Ett år",
   "school": "Skola, ett år"
  },
  "planT": {
   "month": "en person",
   "year": "en person",
   "school": "alla lärare på en skola"
  },
  "ways": {
   "card": "Kort, PayPal, Apple Pay",
   "kz": "Kort utfärdat i Kazakstan",
   "crypto": "Kryptovaluta"
  },
  "pay": "Hur man betalar",
  "have": "Jag har en nyckel",
  "keyL": "Åtkomstnyckel",
  "use": "Använd nyckel",
  "bad": "Denna nyckel fungerar inte. Kontrollera att du har kopierat hela.",
  "ok": "Verkstaden är öppen till {d}.",
  "wait": "Väntar på att betalningen ska bekräftas. Denna sida uppdateras automatiskt.",
  "save": "Spara denna nyckel. Den öppnar verktygen på dina andra enheter.",
  "once": "En engångsbetalning, ingen automatisk förnyelse.",
  "back": "Om ett verktyg inte fungerar för dig, kontakta oss inom 14 dagar så återbetalar vi pengarna.",
  "need": "Detta kräver verkstadsplanen.",
  "yes": "ja",
  "no": "nej"
 },
 "media": {
  "pic": "Bild",
  "pic4": "Bild 4K",
  "vid": "Video",
  "rec": "Spelar in…",
  "no3d": "Starta 3D först",
  "noVid": "Denna webbläsare kan inte spela in video"
 },
 "site": {
  "tagline": "Se igenom maskinen",
  "skip": "Gå till innehåll",
  "home": "Laboratorium",
  "lang": "Språk",
  "foot": "Funktionella modeller av verkliga mekanismer. Ändra en dimension och se hur maskinen reagerar.",
  "pages": {
   "about": "Om projektet",
   "privacy": "Integritet",
   "terms": "Villkor",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: en fungerande motor som du kan se igenom och ändra",
  "description": "Se inuti en fungerande motor i 3D. Dölj och isolera delar, ändra kompression, slaglängd eller kamaxelns timing och se hur tryck, effekt och spel reagerar.",
  "open": "Allt om denna motor",
  "next": "Annan mekanism"
 },
 "ui": {
  "play": "Start",
  "pause": "Paus",
  "step": "Steg 1°",
  "speedL": "Hastighet",
  "casing": "Kåpa",
  "solid": "Intakt",
  "glass": "Genomskinlig",
  "cutaway": "Genomskärning",
  "open": "Demontera",
  "spread": "Avstånd mellan delar",
  "reset": "Återställ",
  "zin": "Zooma in",
  "zout": "Zooma ut",
  "full": "Fullskärm",
  "names": "Etiketter",
  "close": "Stäng",
  "find": "Hitta en del",
  "none": "Ingen sådan del",
  "only": "Endast denna",
  "all": "Alla delar",
  "hide": "Dölj",
  "show": "Visa",
  "part": "Del",
  "list": "Delar",
  "exp": "Vad händer om…",
  "pick": "Välj en del i listan eller klicka på den på modellen.",
  "save": "Spara",
  "share": "Kopiera länk",
  "csv": "Ladda ner CSV",
  "saved": "Sparad i denna webbläsare",
  "noStore": "Webbläsaren tillåter inte att spara",
  "copied": "Länk kopierad",
  "copy": "Kopiera länken",
  "del": "Ta bort",
  "mine": "Sparade experiment",
  "base": "Originalversion",
  "was": "var",
  "tick": "Blå markeringar visar originalversionen.",
  "start3d": "Starta 3D",
  "load3d": "Laddar modellen",
  "fail3d": "Modellen kunde inte laddas. Kontrollera anslutningen och försök igen.",
  "retry": "Försök igen",
  "marks": [
   "exakt",
   "förenklad",
   "för visning"
  ],
  "marksH": "Var siffrorna kommer ifrån",
  "marksT": [
   "mekanismens geometri",
   "pedagogisk modell med färdiga formler",
   "färg och glöd, ej beräknat"
  ],
  "res": "Resultat",
  "lab": "Öppna i laboratoriet",
  "partsH": "Komponenter",
  "how": "Testa",
  "model": "Modellens noggrannhet",
  "noGl": "Din webbläsare kan inte visa 3D här. Siffror och beskrivningar för varje del fungerar fortfarande."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Tryck",
   "Insugsventil",
   "Avgasventil"
  ],
  "turn": "Vevvinkel",
  "name": "Fyrtakts bensinmotor",
  "title": "Hur en fyrtaktsmotor fungerar: interaktiv 3D-modell",
  "description": "Starta, skär upp och demontera en fyrtakts bensinmotor i 3D. Ändra slag, kompression, gaspådrag och kamaxelinställning och se effekt, tryck och ventilspel.",
  "lead": "En cylinder, två ventiler, 720 graders vevaxelrotation. Allt på skärmen rör sig enligt samma beräkning.",
  "strokes": [
   [
    "Insug",
    "Kolven går ned och den öppna insugsventilen släpper in bränsle-luftblandningen."
   ],
   [
    "Kompression",
    "Båda ventilerna är stängda. Kolven komprimerar blandningen och den värms upp."
   ],
   [
    "Arbetstakt",
    "Gnistan tänder blandningen. Trycket trycker kolven nedåt: det enda taktet som ger arbete."
   ],
   [
    "Avgas",
    "Avgasventilen öppnas och den uppåtgående kolven trycker ut de förbrända gaserna."
   ]
  ],
  "groups": [
   [
    "Kolvgrupp",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventilmekanism",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Kåpa och tändning",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diameter",
  "strokeN": "Slaglängd",
  "pNow": "Tryck",
  "mps": "Medelhastighet",
  "k": {
   "stroke": "Kolvslaglängd",
   "cr": "Kompressionstakt",
   "throttle": "Belastning (gaspådrag)",
   "rpm": "Motorvarvtal",
   "timing": "Kamaxelinställningsfel"
  },
  "r": {
   "power": "Effekt, kW",
   "torque": "Vridmoment, N·m",
   "eff": "Verkningsgrad, %",
   "ve": "Luftfyllnad, %",
   "peak": "Topptryck, bar",
   "piston": "Kolvbotten, °C",
   "exhaust": "Avgastemperatur, °C",
   "retard": "Tändfördröjning, °",
   "clear": "Ventil till kolv, mm",
   "cc": "Slagvolym, cm³"
  },
  "shareH": "Vart bränsleenergin tar vägen",
  "energy": {
   "work": "Arbete",
   "friction": "Friktion",
   "heat": "Kylning",
   "exhaust": "Avgas"
  },
  "best": "upp till {v} vid {n}",
  "tPis": "Kolvbotten-temperatur",
  "u": {
   "mm": "mm",
   "rpm": "varv/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Ventilen slår i kolven. Med denna inställning skulle en riktig motor förstöras.",
   "stall": "Motorn stannar: gasernas arbete räcker inte ens till för friktion och pumpförluster.",
   "knock": "Spikning: tändningen är redan fördröjd till max, men 95-oktanig bensin exploderar ändå av sig själv.",
   "speed": "Medelhastigheten för kolven är över 20 m/s, vilket motsvarar racingmotorer."
  },
  "strokesH": "Fyra takter",
  "parts": {
   "piston": [
    "Kolv",
    "Tar emot gastrycket och överför det till vevstaken. Kolvringarna tätar mot cylinderväggen.",
    "Om den går sönder: slitna kolvringar släpper förbi gas och olja, effekten sjunker och avgaserna ryker."
   ],
   "rod": [
    "Vevstake",
    "Binder samman kolven med vevaxeln och omvandlar linjär rörelse till rotation.",
    "Om det går sönder: en trasig vevstake slår vanligtvis hål på vevhuset."
   ],
   "crankshaft": [
    "Vevaxel",
    "Omvandlar kolvens kraft till vridmoment. Motvikterna balanserar de rörliga massorna.",
    "Om den går sönder: slitna lager knackar, sedan skär axeln."
   ],
   "flywheel": [
    "Svänghjul",
    "Lagrar energi från arbetstakten och håller motorn igång under de andra tre takterna.",
    "Utan det: en encylindrig motor skulle stanna vid låga varvtal."
   ],
   "camshafts": [
    "Kamaxlar",
    "Kamlobbarna öppnar ventilerna. De roterar med halva vevaxelns varvtal, så varje ventil öppnas en gång per två varv.",
    "Om de går sönder: en sliten lobb öppnar ventilen mindre och cylindern fylls sämre."
   ],
   "valves": [
    "Ventiler och fjädrar",
    "Släpper in blandningen och släpper ut avgaserna. Fjädrarna stänger dem och håller dem mot kammen.",
    "Om de går sönder: en läckande ventil förlorar kompression; en bränd ventil måste bytas."
   ],
   "timing": [
    "Kamrem",
    "Håller kamaxlarna i takt med vevaxeln med ett förhållande på två till ett.",
    "Om den går sönder: ventilerna stannar medan kolven fortsätter röra sig, och i många motorer kolliderar de."
   ],
   "plug": [
    "Tändstift",
    "Antänder blandningen precis innan kolven når övre läget.",
    "Om det går sönder: cylindern misständer och oförbränt bränsle går ut i avgaserna."
   ],
   "head": [
    "Cylinderhuvud",
    "Sluter cylindern upptill och håller kanaler, ventiler och tändstift.",
    "Om den går sönder: ett skevt topplock läcker gas eller kylarvätska genom packningen."
   ],
   "block": [
    "Cylinderblock",
    "Styr kolven. Kylarvätska flödar genom den blå vattenväggen runt cylindern.",
    "Om det går sönder: utan kylning expanderar kolven och skrapar mot cylinderväggen."
   ],
   "crankcase": [
    "Vevhus",
    "Håller vevaxellagren och oljan.",
    "Om det går sönder: för lite olja förstör först lagren."
   ]
  },
  "tries": [
   [
    "Låt ventilen träffa kolven",
    "Höj kompressionen till 13 och ändra kamfasen till −60°. Toleransen sjunker till noll, vilket är vad som händer när kamremmen hoppar. Motorn tappar också kraft."
   ],
   [
    "Byt slag mot varvtal",
    "En längre slaglängd ger mer vridmoment vid låga varvtal. Vid 7000 rpm hinner cylindern inte fyllas, friktionen ökar och effekten sjunker."
   ],
   [
    "Stäng strypventilen",
    "Se hur verkningsgraden sjunker. Motorn förbrukar nu energi bara för att suga luft förbi den stängda strypventilen, vilket är anledningen till att bensinmotorer drar mycket bränsle vid låg belastning."
   ],
   [
    "Skapa knackning",
    "Kompression 13, full gas, låga varvtal. Tändningen fördröjs allt mer för att rädda motorn, men på 95-oktan räcker det inte längre."
   ]
  ],
  "modelText": [
   "Rörelsen är exakt: kolv, vevstake, ventiler och kamaxlar följer den verkliga geometrin för en vevstaksmekanism och plana kamföljare.",
   "Tryck och temperatur beräknas steg för steg över vevaxeln. Luft passerar genom spjäll och öppna ventiler, blandningen tar tid på sig att brinna, en del värme går in i väggarna och friktion tar en del av arbetet. Formlerna är välkända: värmeöverföring enligt Woschni (1967), friktion enligt Chen och Flynn (1965), knackning enligt Douaud och Eyzat (1978) för 95-oktan.",
   "Vi kontrollerade den mot en Opel C20NE: samma 86 × 86 mm, kompression 9,2, angiven till 170 N·m och 85 kW, eller 42,5 N·m och 21 kW per cylinder. Modellen med dessa dimensioner ger upp till 39 N·m och 14 kW. Vridmomentet är nära. Vid höga varvtal är modellen svagare eftersom ventilerna är mindre och den inte tar hänsyn till luftvågor i insugsröret.",
   "Blandningens fethet, kallstarter och slitage är inte medräknade. Temperaturer och effekt är ungefärliga. Använd inte dessa siffror för att designa eller reparera en motor."
  ]
 },
 "planetary": {
  "short": "Växellåda",
  "lines": [
   "Ingång",
   "Utgång"
  ],
  "turn": "Ingående axelns vinkel",
  "name": "Planethjulväxel",
  "title": "Så fungerar en planethjulväxel: interaktiv 3D-modell",
  "description": "Håll ringhjulet, planethållaren eller solhjulet och se hur en växelsats saktar ner eller går baklänges. Ändra antalet kuggar och planethjul och läs av vridmoment och kuggbelastning.",
  "lead": "Samma kugghjul ger tre olika utväxlingar. Det avgörande är vilken del du håller stilla: automatväxellådor, skruvdragare och vindkraftverk fungerar alla på detta sätt.",
  "strokes": [
   [
    "Ringhjul låst",
    "Ingång på solhjulet, utgång på planethållaren. Kraftig utväxling, samma rotationsriktning."
   ],
   [
    "Planethållare låst",
    "Ingång på solhjulet, utgång på ringhjulet. Planethjulen roterar på stället och ringhjulet går baklänges: detta är back."
   ],
   [
    "Solhjul låst",
    "Ingång på ringhjulet, utgång på planethållaren. Liten utväxling, samma rotationsriktning."
   ]
  ],
  "groups": [
   [
    "Kugghjul",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Planethållare",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Kåpa",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Kuggar",
  "dia": "Delningsdiameter",
  "spin": "Rotation på axel",
  "force": "Kraft på kuggarna",
  "k": {
   "zs": "Solhjulskuggar",
   "n": "Planethjul",
   "torque": "Ingående vridmoment",
   "rpm": "Ingående varvtal"
  },
  "r": {
   "out": "Utgående vridmoment, N·m",
   "stress": "Kuggtryck, MPa",
   "ratio": "Utväxling",
   "rpmOut": "Utgående varvtal, rpm",
   "eff": "Kuggverkningsgrad, %",
   "loss": "Friktionsvärme, W",
   "safety": "Kuggens säkerhetsfaktor",
   "hold": "Stoppar håller, N·m",
   "top": "Kraft på mest belastade planethjulet, N",
   "planet": "Planethastighet, rpm",
   "zp": "Planethjulens kuggar",
   "gap": "Spel mellan planethjul, mm"
  },
  "shareH": "Effektutgång",
  "energy": {
   "useful": "Till utgången",
   "sun": "Friktion vid solhjulet",
   "ring": "Friktion vid ringhjulet"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Kan inte monteras: summan av solhjulets och ringhjulets kuggar måste vara delbar med antalet planethjul. De röda planethjulen passar inte i ringhjulets kuggar.",
   "touch": "Kan inte monteras: planethjulen vidrör varandra. Använd färre planethjul eller ett större solhjul.",
   "over": "Överlast: trycket överstiger gränsen för härdat stål. Kuggar kommer att drabbas av utmattning (pitting).",
   "near": "Nära gränsen: mindre än 20 % säkerhetsmarginal."
  },
  "locked": "Växeln är låst och roterar inte",
  "strokesH": "Tre växlar i en",
  "ringT": "Ringhjulskuggar",
  "module": "Modul",
  "range": "Utväxling",
  "parts": {
   "sun": [
    "Solhjul",
    "Sitter i mitten och vidrör alla planethjul samtidigt, så kraften fördelas mellan dem.",
    "Om det går sönder: dess kuggar arbetar oftare än de andra och drabbas vanligtvis av utmattning först."
   ],
   "planets": [
    "Planethjul",
    "Rullar mellan solhjulet och ringhjulet. Varje hjul roterar kring sin egen axel och rör sig runt solhjulet med planethållaren.",
    "Om ett går sönder: en avbruten kugg faller in i nästa ingrepp och låser växeln."
   ],
   "ring": [
    "Ringhjul",
    "Kuggarna sitter på insidan. Planethjulen trycker mot det när de driver planethållaren.",
    "Om stoppen glider: ringhjulet roterar fritt och utgångsmomentet försvinner."
   ],
   "carrier": [
    "Planethållare",
    "Håller planethjulsaxlarna med jämnt avstånd och överför deras rörelse till en axel.",
    "Om den går sönder: en böjd axel gör att planethjulet lutar, och hela belastningen hamnar på kuggens kant."
   ],
   "bearings": [
    "Nålager",
    "Varje planethjul roterar på tunna rullar runt sin axel. Två ingrepp trycker på lagret samtidigt.",
    "Om ett går sönder: utan olja överhettas rullarna, planethjulet tjuter och skär ihop."
   ],
   "housing": [
    "Kåpa",
    "Håller axlarna på en linje, håller oljan och tar upp kraften från stoppen.",
    "Om den går sönder: vid lösa bultar roterar hela kåpan med momentet."
   ],
   "cover": [
    "Främre lock",
    "Sluter in växlar och håller ingående axels lager.",
    "Om det går sönder: olja läcker ut genom den slitna tätningen."
   ],
   "lock": [
    "Stopp",
    "Håller en av de tre delarna. I en automatlåda är det bromsar och kopplingar som gör detta.",
    "Utan stopp: allt roterar fritt och utgången ger ingen kraft."
   ]
  },
  "tries": [
   [
    "Montera det omöjliga",
    "Använd ett solhjul med 26 kuggar och tre planethjul. 26 + 84 = 110 är inte delbart med tre, och planethjulen passar inte i ringhjulet."
   ],
   [
    "Koppla ur back",
    "Håll planethållaren. Kugghjulen är desamma, men utgången roterar åt andra hållet, 3,5 gånger långsammare än ingången."
   ],
   [
    "Dubbla antalet planethjul",
    "Sex planethjul istället för tre fördubblar inte styrkan: på grund av ojämnheter bär det mest belastade kugget 44 % mer än genomsnittet. Jämför med tre på samma solhjul."
   ],
   [
    "Överbelasta kuggarna",
    "Höj ingångsmomentet till 170 N·m. Säkerhetsfaktorn sjunker under ett. Ett större solhjul återställer den, men utväxlingen blir mindre."
   ]
  ],
  "modelText": [
   "Rörelse och geometri är exakta: kuggarna har en sann evolventform, modul 1,5 mm, ingreppsvinkel 20°. Alla hastigheter följer av antalet kuggar. Monteringskontrollen är också exakt.",
   "Kuggfriktion beräknas med Ohlendorfs förlustfaktor (1958) och Schlenks friktionsformel (1994). Kuggtrycket följer Hertz, och gränsen 1240 MPa är AGMA-värdet för härdat stål. Ojämn fördelning mellan planethjulen är 1,10 för tre, 1,25 för fyra, 1,35 för fem och 1,44 för sex, enligt IEC 61400-4.",
   "Som jämförelse anger Neugart en verkningsgrad på 97–98 % för sina enväxlade planetväxlar. Denna modell ger cirka 99 % eftersom den endast räknar kuggfriktion. Tätningar, lager och oljevirvling tar resten.",
   "Kuggbrott vid roten, stötar, slitage och oljeuppvärmning är inte medräknade. Använd inte dessa siffror för att konstruera en växellåda."
  ]
 },
 "pagesText": {
  "about": [
   "Om Mechanica",
   "Mechanica är en samling mekanismer som fungerar direkt i webbläsaren. Varje modell är byggd efter sina egna mått, så när du ändrar en del ändras formen, rörelsen och siffrorna samtidigt.",
   "Varje modell anger exakt vad den beräknar och vad den förenklar.",
   "Mechanica är en del av Disserio."
  ],
  "privacy": [
   "Integritet",
   "Modellerna körs i din webbläsare. De inställningar du väljer och de experiment du sparar stannar på din enhet och skickas inte till oss.",
   "Vi kräver inget konto.",
   "Vissa referenssidor visar annonser från Google. Google kan använda cookies för att visa, mäta och anpassa annonser. Du kan blockera eller radera cookies i din webbläsare och stänga av annonspersonalisering på adssettings.google.com."
  ],
  "terms": [
   "Villkor",
   "Modellerna är för utbildningsändamål. Använd dem inte för att konstruera, reparera eller certifiera maskiner.",
   "Du får länka till vilken sida som helst och visa modellerna i undervisningen."
  ],
  "contact": [
   "Kontakt",
   "Hittat ett fel i en mekanism eller vill du föreslå en nästa? Skriv till info@soavtor.org."
  ]
 },
 "nf": [
  "Denna del saknas",
  "Det finns ingen sida på denna adress. Motorn här saknar kolv, så den kommer inte att gå heller.",
  "Till laboratoriet"
 ]
};
