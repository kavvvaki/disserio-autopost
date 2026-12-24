// Dutch. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Differentieel",
  "lines": [
   "Linkerwiel",
   "Rechterwiel"
  ],
  "turn": "Cardanashoek",
  "name": "Differentieel",
  "title": "Hoe een differentieel werkt: interactief 3D-model",
  "description": "Stuur de as door een bocht, zet één wiel op ijs en blokkeer het differentieel. Zie hoe de snelheid, het koppel en de tractie van elk wiel veranderen.",
  "lead": "In een bocht legt het buitenste wiel een grotere afstand af dan het binnenste wiel. Het differentieel laat ze met verschillende snelheden draaien en drijft beide nog steeds aan.",
  "strokes": [
   [
    "Open",
    "De wielen kunnen met verschillende snelheden draaien, maar beide krijgen altijd hetzelfde koppel."
   ],
   [
    "Geblokkeerd",
    "Beide wielen draaien als één geheel. Het wiel met grip kan bijna al het koppel opnemen."
   ]
  ],
  "groups": [
   [
    "Eindoverbrenging",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Differentieel",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "As",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Tanden",
  "spin": "Snelheid",
  "leftW": "Linkerwiel",
  "rightW": "Rechterwiel",
  "final": "Eindoverbrengingsverhouding",
  "track": "Wielbasis",
  "k": {
   "turn": "Bochtstraal",
   "left": "Grip, linkswiel",
   "right": "Grip, rechtswiel",
   "torque": "Koppel op de as",
   "speed": "Autosnelheid",
   "lock": "Differentieel"
  },
  "r": {
   "pull": "Asdruk, N",
   "tr": "Koppel, rechtswiel, N·m",
   "tl": "Koppel, linkswiel, N·m",
   "nl": "Linkerwiel, rpm",
   "nr": "Rechterwiel, rpm",
   "cage": "Behuizing, rpm",
   "spider": "Satellietwielen op hun as, rpm",
   "hill": "Helling die een auto van 1.600 kg kan beklimmen, %",
   "used": "Koppel dat de weg bereikt, %",
   "scrub": "Wringspanning tussen de wielen, N·m"
  },
  "shareH": "Welk wiel krijgt het vermogen",
  "energy": {
   "left": "Links",
   "right": "Rechts"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "rpm",
   "turns": "omw.",
   "straight": "rechtdoor"
  },
  "warn": {
   "spin": "Eén wiel slipt. Het andere wiel krijgt niet meer koppel dan het slippende wiel, waardoor de auto nauwelijks trekt.",
   "both": "Beide wielen slippen: het koppel is groter dan de weg kan verdragen.",
   "wind": "Geblokkeerd in een bocht: de wielen kunnen niet met verschillende snelheden draaien, waardoor de banden slippen en de as onder spanning komt te staan."
  },
  "strokesH": "Open en vergrendeld",
  "parts": {
   "pinion": [
    "Antriebspionier",
    "Brengt de rotatie van de aandrijfas naar de as en draait deze 90° om.",
    "Bij defect: een versleten rondsel jankt onder belasting en verliest daarna tanden."
   ],
   "crown": [
    "Rondsel",
    "Heeft bijna vier keer zoveel tanden als het rondsel, waardoor het langzamer draait en met meer koppel.",
    "Bij defect: de as tikt één keer per omwenteling en de aandrijving valt weg."
   ],
   "cage": [
    "Behuizing",
    "Is aan het rondsel gebout en voert de kleine tandwielen met zich mee.",
    "Bij defect: de tandwielen verliezen hun uitlijning en breken."
   ],
   "spiders": [
    "Satellietwielen",
    "Op een rechte weg draaien ze niet om hun as. In een bocht rollen ze, waardoor het ene wiel vertraagt en het andere versnelt.",
    "Bij defect: na langdurige wielspin zonder voldoende olie lopen ze vast op de as."
   ],
   "sides": [
    "Sidedifferentieelwielen",
    "Eén voor elk wiel. Beide raken dezelfde kleine tandwielen, waardoor ze beide hetzelfde koppel ontvangen.",
    "Als één faalt: geen enkel wiel wordt aangedreven."
   ],
   "shafts": [
    "Halve assen",
    "Draagt het koppel van de zijwielen naar de wielen.",
    "Als één breekt: een open differentieel stopt met het aandrijven van beide wielen."
   ],
   "wheels": [
    "Wielen",
    "Witte stippen tonen hoe ver elk wiel is gedraaid.",
    "Als de banden een verschillende grootte hebben: de satellietwielen draaien constant en slijten uit."
   ],
   "housing": [
    "Asbehuizing",
    "Houdt de tandwielen op hun plaats, houdt de olie vast en draagt het gewicht van de auto.",
    "Als deze faalt: olie lekt langs de afdichtingen en de tandwielen lopen droog."
   ]
  },
  "tries": [
   [
    "Maak een scherpe bocht",
    "Stel de straal in op 5 m. Het buitenste wiel draait 35 % sneller dan het binnenste wiel, en het koppel blijft gelijk."
   ],
   [
    "Plaats een wiel op ijs",
    "Verlaag de grip van het linkerwiel naar 0,05. Het rechterwiel staat op een droge weg, maar de trekkracht daalt naar 400 N."
   ],
   [
    "Blokkeer",
    "Hetzelfde ijs op een recht wegsegment, maar geblokkeerd. Het droge wiel neemt het koppel op en de trekkracht is weer 1804 N."
   ],
   [
    "Blokkeer in een bocht",
    "Nu is de blokkering schadelijk: de banden moeten slippen en de wielen werken tegen elkaar in."
   ]
  ],
  "modelText": [
   "De snelheden zijn exact: deze volgen uit het aantal tanden, de draaicirkel en de 1,5 m tussen de wielen. De tanden zijn echte kegeltandwielen.",
   "Het koppel is vereenvoudigd. Een open differentieel verdeelt dit gelijkmatig, en het wiel met de minste grip bepaalt de limiet. Elk wiel draagt 4.000 N en heeft een straal van 0,31 m.",
   "Hoe snel een draaiend wiel wegloopt is slechts ter illustratie. Wrijving in de tandwielen, bandenslip en gewichtsverplaatsing in een bocht zijn buiten beschouwing gelaten. Bij blokkering in een bocht wordt de wind-up geschat op basis van de grip van de zwakkere band.",
   "Echte limited-slip differentielen werken tussen deze twee toestanden in."
  ]
 },
 "brake": {
  "short": "Rem",
  "step": "Stap",
  "lines": [
   "Snelheid",
   "Schijftemperatuur"
  ],
  "turn": "Remmoment",
  "name": "Schijfrem",
  "title": "Hoe een schijfrem werkt: interactief 3D-model",
  "description": "Stop een auto bij elke snelheid en zie waar de energie blijft. Verander de druk, de remschijf en de zuigergrootte, herhaal de stop en zie de remmen vervagen.",
  "lead": "Een rem zet beweging om in warmte. Trap op het pedaal en binnen enkele seconden absorbeert de remschijf alle energie die de motor aan de auto gaf.",
  "strokes": [
   [
    "Eerste derde",
    "Nu gaat meer dan de helft van de energie verloren, omdat energie groeit met het kwadraat van de snelheid."
   ],
   [
    "Tweede derde",
    "De auto rijdt langzamer, dus de remschijf wordt minder warm."
   ],
   [
    "Laatste derde",
    "Slechts ongeveer een tiende van de energie is over."
   ]
  ],
  "groups": [
   [
    "Draait mee met het wiel",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Drukt samen",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Houdt vast",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Oppervlaktetemperatuur",
  "thick": "Dikte",
  "muN": "Laagste wrijving",
  "clampN": "Klemkracht",
  "press": "Druk",
  "mass": "Belasting op dit wiel",
  "k": {
   "speed": "Snelheid",
   "bar": "Remdruk",
   "disc": "Diameter remschijf",
   "bore": "Diameter zuiger",
   "stops": "Remacties achter elkaar"
  },
  "r": {
   "dist": "Remweg, m",
   "peak": "Heetste punt, °C",
   "time": "Tijd, s",
   "decel": "Gemiddelde vertraging, g",
   "clamp": "Klemkracht, kN",
   "torque": "Remkoppel, N·m",
   "power": "Vermogen bij de start, kW",
   "heat": "Warmte per remactie, kJ",
   "bulk": "Schijf na de remactie, °C",
   "mu": "Laagste wrijving remblokken"
  },
  "shareH": "Wanneer de energie verdwijnt",
  "energy": {
   "first": "Eerste derde",
   "second": "Tweede derde",
   "third": "Laatste derde"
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
   "never": "De auto stopt niet binnen 90 seconden.",
   "fade": "Fade: de blokken zijn te heet en hebben minder grip. Het pedaal wordt ingedrukt zoals voorheen, maar de afstand wordt groter.",
   "slip": "De band zit op zijn limiet. Meer druk verkort de remweg niet; hier zou ABS ingrijpen."
  },
  "strokesH": "Eén remactie in drie delen",
  "parts": {
   "disc": [
    "Remschijf",
    "Draait mee met het wiel en voert warmte af. De kanalen tussen de twee helften pompen lucht erdoorheen.",
    "Als het misgaat: een oververhitte schijf vervormt en het pedaal gaat trillen."
   ],
   "pads": [
    "Remblokken",
    "Twee blokken drukken de schijf van beide kanten samen. Hun wrijving zorgt voor het remkoppel.",
    "Als ze versleten zijn: metaal wrijft op metaal en beschadigt de schijf."
   ],
   "piston": [
    "Zuiger",
    "Vloeistof duwt deze naar buiten en hij drukt het binnenste remblok tegen de schijf.",
    "Als hij vastloopt: het blok blijft constant wrijven en de schijf wordt te heet."
   ],
   "caliper": [
    "Zwevende remklauw",
    "Wanneer de zuiger één kant op duwt, schuift de klauw de andere kant op en trekt het buitenste remblok aan.",
    "Als hij vastzit: slechts één blok werkt en slijt snel."
   ],
   "bracket": [
    "Beugel en pennen",
    "Bevestigt de klauw aan de as en laat deze over twee pennen glijden.",
    "Als de pennen roesten: de klauw kan zich niet meer centraal op de schijf positioneren."
   ],
   "line": [
    "Remslang",
    "Brengt de druk van het pedaal over. Vloeistof is nauwelijks samendrukbaar, dus de kracht komt direct aan.",
    "Als er lucht of stoom in komt: het pedaal zakt in en de rem grijpt niet aan."
   ],
   "hub": [
    "Naaf",
    "Verbindt de schijf, het wiel en het lager.",
    "Als het lager versleten is: het wiel maakt een brommend geluid en de schijf trilt."
   ]
  },
  "tries": [
   [
    "Verdubbel de snelheid",
    "Rem vanaf 200 km/h in plaats van 100. De afstand is ongeveer vier keer zo lang: 268 m in plaats van 64 m."
   ],
   [
    "Remmen oververhitten",
    "Tien remacties achter elkaar. De schijf wordt warmer dan 550 °C en de laatste remweg is bijna 50 % langer dan de eerste."
   ],
   [
    "Harder drukken",
    "Bij 120 bar bereikt de band zijn limiet. De afstand is 41 m, en 100 bar geeft hetzelfde resultaat."
   ],
   [
    "Plaats een grotere remschijf",
    "Dezelfde tien stops met een 360 mm remschijf. Deze heeft meer massa en een langere hefboom: 54 m in plaats van 95 m."
   ]
  ],
  "modelText": [
   "De klemkracht is exact: druk maal de oppervlakte van de zuiger. Het buitenste remblok wordt met dezelfde kracht aangedrukt.",
   "De remweg wordt in kleine stappen berekend: snelheid, afstand en de warmte die in de remschijf gaat. Eén wiel draagt 400 kg, de band heeft een grip van 0,95 en alle warmte gaat naar de remschijf.",
   "De wrijving van de remblokken is 0,40 tot 350 °C en daalt daarna naar de helft bij 650 °C. Dit is een typische curve, geen specifiek product. Echte remblokken verschillen sterk.",
   "De remschijf is van grijs gietijzer. De oppervlaktetemperatuur wordt berekend met de formule voor een warmteflux in een dik lichaam, dus het is een schatting. Hotspots, luchtsnelheid en gewichtsverplaatsing naar voren zijn niet meegenomen."
  ]
 },
 "pump": {
  "short": "Pomp",
  "lines": [
   "Debiet",
   "Gemiddeld"
  ],
  "turn": "Hoek van het aandrijfwiel",
  "name": "Tandwielpomp",
  "title": "Werking van een tandwielpomp: interactief 3D-model",
  "description": "Volg de olie rond de tandwielen en zie waarom deze niet terugstroomt. Verander de druk, snelheid, speling en viscositeit en bekijk het debiet en het rendement.",
  "lead": "Twee tandwielen transporteren de olie aan de buitenzijde en sluiten de terugstroom af waar ze elkaar raken. Dergelijke pompen voeden motorolie, graafmachines en persen.",
  "strokes": [
   [
    "Uitgestoten",
    "Een tand gaat in de opening en duwt de olie naar de uitlaat."
   ],
   [
    "Gevuld",
    "De tanden gaan uit elkaar, de ruimte wordt groter en olie stroomt de inlaat in."
   ],
   [
    "Omhoog getransporteerd",
    "De wand sluit de opening. De olie beweegt mee met het tandwiel."
   ],
   [
    "Naar de uitlaat geleid",
    "De opening bereikt de uitlaat en komt onder hoge druk te staan."
   ]
  ],
  "groups": [
   [
    "Tandwielen",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Behuizing",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Steunen",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Tanden",
  "dia": "Buitendiameter",
  "load": "Belasting op een tandwiel",
  "module": "Tandmodule",
  "k": {
   "bar": "Druk",
   "rpm": "Toerental",
   "gap": "Topafstand",
   "oil": "Olieviscositeit",
   "z": "Tanden",
   "width": "Tandbreedte"
  },
  "r": {
   "real": "Debiet, l/min",
   "eff": "Rendement, %",
   "V": "Verplaatsing, cm³ per omwenteling",
   "leak": "Interne lekkage, l/min",
   "ev": "Volumetrisch rendement, %",
   "torque": "Koppel op de as, N·m",
   "pin": "Ingangsvermogen, kW",
   "out": "Hydraulisch vermogen, kW",
   "ripple": "Pulsatie van het debiet, %",
   "speed": "Tandtopsnelheid, m/s",
   "force": "Zijdelingse belasting op een tandwiel, kN"
  },
  "shareH": "Waar gaat de energie heen?",
  "energy": {
   "oil": "In de olie",
   "leak": "Lekkage",
   "drag": "Wrijving"
  },
  "u": {
   "bar": "bar",
   "rpm": "tpm",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Er komt niets uit: alle olie lekt via de spelingen terug.",
   "fill": "Te snel: de ruimtes vullen mogelijk niet op tijd, waardoor de pomp gaat caviteren.",
   "worn": "Een derde van de olie of meer lekt terug. Dit is hoe een versleten pomp zich gedraagt."
  },
  "strokesH": "De weg van één ruimte",
  "parts": {
   "drive": [
    "Aandrijftandwiel",
    "De motor draait dit wiel, en dit draait het tweede tandwiel.",
    "Bij defect: door vuil beschadigde tanden laten olie teruglekken."
   ],
   "driven": [
    "Aangedreven tandwiel",
    "Draait de andere kant op en transporteert zijn eigen helft van de olie.",
    "Bij vastlopen: de as breekt of de aandrijving slaat af."
   ],
   "body": [
    "Behuizing",
    "De wand raakt de tanden bijna aan en sluit de olie in de ruimtes op.",
    "Bij slijtage: de druk duwt de tandwielen naar de inlaat en ze schrapen tegen de wand."
   ],
   "cover": [
    "Deksel",
    "Sluit de uiteinden van de tandwielen af. De speling hier is net zo belangrijk als bij de toppen.",
    "Bij vervorming: de olie lekt langs de tandwielvlakken."
   ],
   "bushes": [
    "Lagers",
    "Vangen de zijdelingse belasting op, omdat de druk beide tandwielen naar de inlaat duwt.",
    "Bij slijtage: de tandwielen raken uit het midden en beschadigen de behuizing."
   ],
   "seal": [
    "Asafdichting",
    "Houdt de olie binnen waar de as uit het deksel komt.",
    "Bij defect: de pomp lekt of zuigt lucht aan."
   ],
   "ports": [
    "Inlaat en uitlaat",
    "Blauw is olie uit de tank, oranje is olie onder druk.",
    "Als de inlaat te nauw is: de pomp jankt en het metaal vertoont putjes."
   ]
  },
  "tries": [
   [
    "Slijt de pomp uit",
    "Vergroot de topspeling van 25 naar 80 µm. De lekkage groeit met de derde macht van de speling: 33 keer."
   ],
   [
    "Verwarm de olie",
    "Warme olie is dun. Bij 10 mPa·s en 50 µm verliest de pomp bijna een derde van zijn opbrengst."
   ],
   [
    "Gebruik minder tanden",
    "Negen tanden in plaats van twaalf: de opbrengst pulseert meer, 23 % in plaats van 18 %."
   ],
   [
    "Draai langzaam",
    "Bij 200 rpm met een speling van 60 µm lekt alles terug en komt er niets uit."
   ]
  ],
  "modelText": [
   "De geometrie en verplaatsing zijn exact voor echte evolvente tanden: module 3 mm, ingrijphoek 20°. De pulsatie ontstaat door het bewegende contactpunt van de tanden.",
   "Lekkage is laminaire stroming door een nauwe spleet bij de tandtoppen en de tandwielvlakken. Het groeit met de derde macht van de speling en neemt af met de viscositeit.",
   "Wrijving bestaat uit de olie die afschuift in de spelingen plus 3,5 % van het drukkoppel. Echte pompen verliezen meer in lagers en afdichtingen.",
   "De gele ruimte is alleen gemarkeerd zodat je deze kunt volgen. De snelheidslimiet van 9 m/s is een vuistregel."
  ]
 },
 "motor": {
  "short": "Elektromotor",
  "best": "Piek {v} bij {n} rpm",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Rotorhoek",
  "name": "Elektrische motor",
  "title": "Hoe een borstelloze elektromotor werkt: interactief 3D-model",
  "description": "Bekijk hoe de stroom door de spoelen loopt en de magneten meesleept. Verander de spanning, stroom, wikkelingen en polen en zie het effect op het koppel, de snelheid en de warmte.",
  "lead": "Drie groepen spoelen schakelen om de beurt, en de magneten volgen. Motoren zoals deze drijven elektrische auto's, scooters, drones en gereedschap aan.",
  "strokes": [
   [
    "Fase A loopt voor",
    "Spoelen A voeren de sterkste stroom en trekken het hardst."
   ],
   [
    "Fase B loopt voor",
    "De stroom is naar spoelen B verplaatst en het veld is mee gedraaid."
   ],
   [
    "Fase C loopt voor",
    "Spoelen C nemen het over. Daarna is het weer de beurt aan A."
   ]
  ],
  "groups": [
   [
    "Staat stil",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Draait",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Tussen hen in",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magneten",
  "field": "Veld in de speling",
  "heat": "Warmte",
  "temp": "Temperatuur",
  "slots": "Statortanden",
  "kt": "Koppel per ampère",
  "length": "Kernlengte",
  "k": {
   "rpm": "Snelheid",
   "amp": "Stroom",
   "volt": "Voedingsspanning",
   "turns": "Wikkelingen per spoel",
   "poles": "Magneten"
  },
  "r": {
   "torque": "Koppel, N·m",
   "out": "Vermogen, kW",
   "eff": "Rendement, %",
   "i": "Stromende stroom, A",
   "emf": "Tegenspanning, V",
   "room": "Beschikbare spanning, V",
   "free": "Maximale snelheid, rpm",
   "copper": "Warmte in het koper, W",
   "iron": "Warmte in het ijzer, W",
   "temp": "Wikkelingstemperatuur, °C",
   "freq": "Stroomfrequentie, Hz"
  },
  "shareH": "Waar het vermogen heen gaat",
  "energy": {
   "work": "Naar de as",
   "copper": "Koper",
   "iron": "IJzer en lagers"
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
   "hot": "Oververhitting: de wikkeling zou boven de 155 °C komen als dit langdurig zo doorgaat. De isolatie brandt door.",
   "fast": "Geen koppel: bij deze snelheid wekken de magneten evenveel spanning op als de voeding levert, dus er loopt geen stroom.",
   "weak": "Er is niet genoeg spanning voor de volledige stroom bij deze snelheid."
  },
  "strokesH": "De stroom loopt rond",
  "parts": {
   "stator": [
    "Statorkern",
    "Dunne staalplaten met twaalf tanden. Ze leiden het magnetische veld naar de rotor.",
    "Als de platen elkaar raken: wervelstromen warmen het staal op."
   ],
   "coils": [
    "Spoelen",
    "De stroom maakt van elke tand een magneet. Oranje en blauw tonen de twee richtingen.",
    "Als de isolatie doorbrandt: de wikkelingen sluiten kort en de motor stopt."
   ],
   "magnets": [
    "Magneten",
    "Noord- en zuidpolen wisselen elkaar af. De spoelen trekken de ene aan en duwen de andere weg.",
    "Als ze oververhit raken: verliezen ze permanent hun kracht."
   ],
   "rotor": [
    "Rotorkern",
    "Houdt de magneten vast en sluit het veldpad. Gaten maken het lichter.",
    "Als een magneet loslaat: schuurt deze tegen de stator."
   ],
   "shaft": [
    "As",
    "Draagt het koppel over. De spie voorkomt dat de poelie slipt.",
    "Als deze buigt: sluit de nauwe speling aan één kant."
   ],
   "bearings": [
    "Lagers",
    "Houd de rotor in het midden, één millimeter van de tanden af.",
    "Als ze slijten: de motor bromt en daarna raakt de rotor de stator."
   ],
   "housing": [
    "Behuizing",
    "De koelribben geven de warmte af aan de lucht.",
    "Als het vervuild is: de motor oververhit bij normale belasting."
   ],
   "cover": [
    "Voorste kap",
    "Houdt het voorste lager op zijn plaats en sluit de wikkelingen af.",
    "Als deze loszit: de rotor loopt uit het midden."
   ]
  },
  "tries": [
   [
    "Zoek de topsnelheid",
    "Stel 3.500 rpm in. De draaiende magneten wekken meer spanning op dan de voeding levert, en het koppel valt weg."
   ],
   [
    "Wikkel minder slagen",
    "Zes slagen in plaats van twaalf: de motor haalt 5.000 rpm, maar geeft de helft van het koppel per ampère."
   ],
   [
    "Overbelast hem",
    "Drie keer de stroom geeft drie keer het koppel en bijna negen keer de warmte in het koper."
   ],
   [
    "Halveer de spanning",
    "Bij 24 V trekt de motor even hard, maar de topsnelheid is de helft."
   ]
  ],
  "modelText": [
   "Stroom, frequentie en wikkelvolgorde zijn exact voor een ideale aandrijving die de stroom in de pas houdt met de rotor.",
   "Koppel komt uit het veld in de luchtspleet (0,85 T), de draadlengte en de wikkelingsfactor: 0,866 bij 8 magneten, 0,933 bij 10 en 14.",
   "Koperverlies volgt uit de weerstand van de draad als deze warm is. IJzerverlies en temperatuur zijn schattingen: 0,9 °C per watt na langdurig gebruik.",
   "Koppelfluctuaties, verzwakking van magneten door warmte en werken boven de topsnelheid door het veld te verzwakken, zijn niet meegenomen."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mechanismen",
  "practice": "Oefenen",
  "workshop": "Versnellingsbak-werkplaats",
  "sheets": "Werkbladen",
  "experiments": "Experimenten",
  "saved": "Mijn experimenten",
  "glossary": "Woordenlijst",
  "method": "Hoe wij berekenen",
  "pricing": "Plannen"
 },
 "cat": {
  "title": "Mechanismen in 3D: motor, tandwielen, rem, pomp, elektromotor",
  "description": "Werkende 3D-modellen van zes mechanismen en een lijst van alle onderdelen. Open een model in het laboratorium, haal het uit elkaar en pas de afmetingen aan.",
  "lead": "Elk model werkt, kan worden gedemonteerd en aangepast.",
  "find": "Zoek een mechanisme of onderdeel",
  "parts": "Alle onderdelen",
  "none": "Niets gevonden. Probeer een ander woord.",
  "more": "Beschrijving"
 },
 "exp": {
  "title": "Experimenten met mechanismen",
  "description": "Kant-en-klare experimenten: zet een wiel op ijs, oververhit een rem, slijt een pomp, breek een motor. Elk experiment opent in het laboratorium met de instellingen al klaar.",
  "lead": "Eén klik en alles staat klaar. Verander daarna wat je wilt."
 },
 "prac": {
  "title": "Oefenen: ken je de onderdelen?",
  "description": "Tien snelle vragen over de onderdelen van een motor, versnellingsbak, differentieel, rem, pomp en elektromotor. Antwoorden worden direct gecontroleerd.",
  "lead": "Tien vragen. Benoem een onderdeel aan de hand van de afbeelding of de functie.",
  "start": "Start",
  "which": "Welk onderdeel is dit?",
  "does": "Welk onderdeel doet dit?",
  "right": "Correct",
  "wrong": "Nee, dit is: {x}",
  "next": "Volgende",
  "of": "Vraag {a} van {b}",
  "score": "{a} van {b}",
  "again": "Probeer het opnieuw",
  "best": "Beste resultaat: {a} van {b}",
  "review": "Het is de moeite waard om nog eens te kijken",
  "all": "Alle mechanismen"
 },
 "saved": {
  "title": "Mijn experimenten",
  "description": "Experimenten die u in het laboratorium heeft opgeslagen.",
  "lead": "Deze worden alleen in deze browser bewaard. Kopieer de link om een experiment elders te openen.",
  "empty": "Nog niets hier. Wijzig iets in het laboratorium en druk op Opslaan.",
  "open": "Open",
  "copy": "Kopieer link"
 },
 "gl": {
  "title": "Woordenlijst van mechanismen",
  "description": "Korte uitleg van de gebruikte termen in de modellen: koppel, overbrengingsverhouding, module, compressieverhouding, brake fade, cilinderinhoud en meer.",
  "lead": "Elk woord bestaat uit één of twee zinnen.",
  "terms": [
   [
    "Tandspeling",
    "De kleine opening tussen de in elkaar grijpende tanden. Zonder deze speling lopen de tandwielen vast bij opwarming."
   ],
   [
    "Brake fade",
    "Verlies van remkracht wanneer de remblokken te heet worden."
   ],
   [
    "Cavitatie",
    "Bellen die ontstaan waar de vloeistofdruk te laag wordt. Wanneer ze imploderen, veroorzaken ze putjes in het metaal."
   ],
   [
    "Compressieverhouding",
    "Hoeveel keer het volume boven de zuiger krimpt van het laagste naar het hoogste punt."
   ],
   [
    "Contactratio",
    "Het gemiddelde aantal tandparen dat tegelijkertijd ingrijpt. Dit moet hoger zijn dan één, anders loopt de aandrijving schokkerig."
   ],
   [
    "Cilinderinhoud",
    "Het volume dat een pomp of motor verplaatst in één volledige cyclus."
   ],
   [
    "Rendement",
    "Het deel van de toegevoerde energie dat als nuttige arbeid uitkomt."
   ],
   [
    "Wrijvingscoëfficiënt",
    "Hoe groot de wrijving is ten opzichte van de kracht die twee oppervlakken op elkaar drukt."
   ],
   [
    "Overbrengingsverhouding",
    "Hoe vaak de ingang draait voor één omwenteling van de uitgang."
   ],
   [
    "Evolvente",
    "De curve van een tand van een tandwiel. Tandwielen met deze vorm draaien gelijkmatig, zelfs als ze iets te ver uit elkaar staan."
   ],
   [
    "Moduul",
    "De grootte van een tandwieltand: de deeldiameter gedeeld door het aantal tanden. Tandwielen grijpen alleen in als hun modules gelijk zijn."
   ],
   [
    "Deling",
    "De denkbeeldige cirkel waarop twee tandwielen zonder slippen rollen."
   ],
   [
    "Vermogen",
    "Verrichte arbeid per seconde. Bij rotatie is dit koppel vermenigvuldigd met snelheid."
   ],
   [
    "Ingrijpingshoek",
    "De hoek waaronder de ene tand op de andere drukt. Meestal 20 graden."
   ],
   [
    "Slag",
    "De weg die de zuiger aflegt van het ene uiteinde naar het andere."
   ],
   [
    "Koppel",
    "Draaikracht: de kracht vermenigvuldigd met de armlengte."
   ],
   [
    "Onderbeveling",
    "Een uitgedunde tandvoet bij tandwielen met weinig tanden. Het snijgereedschap verwijdert deze."
   ],
   [
    "Viscositeit",
    "Hoe dik een vloeistof is. Warme olie is dunner dan koude olie."
   ]
  ]
 },
 "meth": {
  "title": "Hoe Mechanica berekent",
  "description": "Wat er exact is in onze modellen, wat vereenvoudigd is en wat er is weggelaten voor elk mechanisme.",
  "lead": "Elk getal heeft een van de drie labels. Hieronder staat de uitleg."
 },
 "ws": {
  "title": "Tandwielgenerator: STL, DXF en SVG bestanden",
  "description": "Ontwerp een tandwielpaar, een ringwiel of een planeetwielset, bekijk de ingreep en download bestanden voor 3D-printen, lasersnijden of CAD.",
  "h1": "Tandwielwerkplaats",
  "lead": "Stel de afmetingen in, bekijk de tandwielingreep en download de bestanden voor een 3D-printer, laser of CAD.",
  "kinds": [
   "Twee tandwielen",
   "Tandwiel in een ring",
   "Planeetwielset"
  ],
  "k": {
   "m": "Moduul, mm",
   "z1": "Tanden, eerste tandwiel",
   "z2": "Tanden, tweede tandwiel",
   "zs": "Tanden, zonnewiel",
   "zp": "Tanden, planeetwiel",
   "zr": "Tanden, ringwiel",
   "n": "Aantal planeetwielen",
   "angle": "Ingrijphoek",
   "width": "Dikte, mm",
   "shape": "Asgat",
   "hole": "Gatgrootte, mm",
   "play": "Tandspeling voor printen, mm"
  },
  "shapes": [
   "Rond",
   "D-vormig",
   "Zeshoek"
  ],
  "r": {
   "ratio": "Overbrengingsverhouding",
   "a": "Asafstand, mm",
   "d1": "Buitendiameter, eerste, mm",
   "d2": "Buitendiameter, tweede, mm",
   "rim": "Buitendiameter van de ring, mm",
   "contact": "Tanden in contact",
   "zr": "Tanden op de ring"
  },
  "bad": {
   "hole": "Het gat is te groot: het bereikt de tanden.",
   "clash": "De ring heeft minstens tien tanden meer nodig dan het tandwiel erin.",
   "fit": "Deze set kan niet worden gemonteerd: de som van de tanden van het zonnewiel en het ringwiel moet deelbaar zijn door het aantal planeetwielen.",
   "touch": "De planeetwielen raken elkaar. Gebruik er minder of een groter zonnewiel.",
   "thin": "Weinig tanden: de voet is dunner gemaakt, zoals bij een echte frees. Het tandwiel werkt, maar is zwakker.",
   "point": "De tanden zouden spits worden, dus ze zijn iets korter gemaakt."
  },
  "files": "Bestanden",
  "svgT": "omtrek voor tekening en laser",
  "dxfT": "omtrek voor CAD en laser",
  "stlT": "solide voor 3D-printen",
  "run": "Draaien",
  "stop": "Stop",
  "link": "Link kopiëren",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Printen",
    "Laat 0,1–0,2 mm tandspeling over. Als de tandwielen klemmen, voeg dan iets meer toe."
   ],
   [
    "Exacte vorm",
    "De tanden zijn echte evolvente met een voet zoals die van een rechte frees. Eenheden zijn millimeters."
   ],
   [
    "Sterkte",
    "Dit hulpmiddel controleert niet of een tandwiel jouw belasting kan dragen."
   ]
  ]
 },
 "sh": {
  "title": "Fysica-werkbladen over machines, met antwoorden",
  "description": "Maak printbare werkbladen over motoren, tandwielen, remmen, pompen en elektromotoren. Elke student krijgt andere getallen en de antwoorden staan klaar.",
  "h1": "Werkbladen",
  "lead": "Dezelfde opgaven, andere getallen voor elke student. De antwoorden staan op een aparte pagina.",
  "topics": "Onderwerpen",
  "count": "Opdrachten",
  "variants": "Varianten",
  "make": "Nieuwe getallen",
  "print": "Printen of opslaan als PDF",
  "answers": "Antwoorden",
  "variant": "Variant {n}",
  "name": "Naam",
  "cls": "Klas",
  "key": "Met antwoorden",
  "link": "Link kopiëren",
  "pick": "Kies ten minste één onderwerp.",
  "q": {
   "swept": [
    "Een cilinder heeft een boring van {b} mm en een slag van {s} mm. Welk volume verplaatst de zuiger?",
    "cm³"
   ],
   "ratio": [
    "De zuiger verplaatst {v} cm³ en er blijft {c} cm³ over aan de bovenkant. Bereken de compressieverhouding.",
    ""
   ],
   "piston": [
    "De slag is {s} mm en de as draait met {n} rpm. Bereken de gemiddelde snelheid van de zuiger.",
    "m/s"
   ],
   "sun": [
    "Een planeetwieltandwiel heeft {s} tanden op het zonnewiel en {r} op het ringwiel. Het ringwiel staat vast en het zonnewiel wordt aangedreven. Hoeveel keer langzamer draait de planeetdrager?",
    ""
   ],
   "planet": [
    "Het zonnewiel heeft {s} tanden en het ringwiel {r}. Hoeveel tanden heeft elk planeetwiel?",
    ""
   ],
   "outer": [
    "Een auto maakt een bocht met een straal van {r} m. De wielen staan 1,5 m uit elkaar en draaien gemiddeld met {n} rpm. Hoe snel draait het buitenste wiel?",
    "rpm"
   ],
   "clamp": [
    "De remdruk is {p} bar en de zuiger heeft een diameter van {d} mm. Met welke kracht drukt deze het remblok aan?",
    "kN"
   ],
   "heat": [
    "Een auto van {m} kg stopt van {v} km/h. Hoeveel warmte absorberen de remmen?",
    "kJ"
   ],
   "stop": [
    "Een auto rijdt {v} km/h en vertraagt met {a} m/s². Bereken de remweg.",
    "m"
   ],
   "flow": [
    "Een pomp verplaatst {v} cm³ per omwenteling bij {n} rpm. Het volumetrisch rendement is {e} %. Bereken de opbrengst.",
    "l/min"
   ],
   "hydro": [
    "Een pomp levert {q} l/min bij {p} bar. Bereken het vermogen van de stroming.",
    "kW"
   ],
   "hertz": [
    "Een motor heeft {m} magneten en draait met {n} rpm. Bereken de frequentie van de stroom.",
    "Hz"
   ],
   "shaft": [
    "Een motor levert {t} N·m bij {n} rpm. Bereken het vermogen.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Aankopen en terugbetalingen",
  "seller": "Verkoper",
  "title": "Plannen",
  "description": "Het laboratorium is gratis. Een betaald plan voegt tandwielbestanden toe voor 3D-printen en CAD, werkbladen voor een hele klas, en grote afbeeldingen en video's van de modellen.",
  "lead": "Het laboratorium, de oefeningen en het woordenboek zijn gratis voor iedereen en dat zal zo blijven.",
  "free": "Gratis",
  "pro": "Werkplaats",
  "now": "Betalingen zijn nog niet beschikbaar. Tot die tijd is elke tool hieronder gratis te gebruiken.",
  "rows": [
   [
    "Alle mechanismen en experimenten",
    1,
    1
   ],
   [
    "Tandwielontwerp en SVG-omtrek",
    1,
    1
   ],
   [
    "STL- en DXF-bestanden",
    0,
    1
   ],
   [
    "Werkbladen, één variant",
    1,
    1
   ],
   [
    "Werkbladen, tot 30 varianten met antwoorden",
    0,
    1
   ],
   [
    "Afbeeldingen tot 1600 px",
    1,
    1
   ],
   [
    "4K-afbeeldingen zonder achtergrond en video",
    0,
    1
   ],
   [
    "Gebruik van afbeeldingen en bestanden in betaald werk",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Eén maand",
   "year": "Eén jaar",
   "school": "School, één jaar"
  },
  "planT": {
   "month": "één persoon",
   "year": "één persoon",
   "school": "alle docenten van één school"
  },
  "ways": {
   "card": "Kaart, PayPal, Apple Pay",
   "kz": "Kaart uitgegeven in Kazachstan",
   "crypto": "Cryptovaluta"
  },
  "pay": "Hoe te betalen",
  "have": "Ik heb een sleutel",
  "keyL": "Toegangssleutel",
  "use": "Gebruik sleutel",
  "bad": "Deze sleutel werkt niet. Controleer of je de hele code hebt gekopieerd.",
  "ok": "De werkplaats is open tot {d}.",
  "wait": "We wachten op de bevestiging van de betaling. Deze pagina wordt vanzelf bijgewerkt.",
  "save": "Bewaar deze sleutel. Hij opent de hulpmiddelen op je andere apparaten.",
  "once": "Eén betaling, geen automatische verlenging.",
  "back": "Werkt een hulpmiddel niet voor jou, schrijf ons dan binnen 14 dagen en we betalen het geld terug.",
  "need": "Hiervoor is het Workshop-abonnement nodig.",
  "yes": "ja",
  "no": "nee"
 },
 "media": {
  "pic": "Afbeelding",
  "pic4": "Afbeelding 4K",
  "vid": "Video",
  "rec": "Opnemen...",
  "no3d": "Start eerst 3D",
  "noVid": "Deze browser kan geen video opnemen"
 },
 "site": {
  "tagline": "Kijk door de machine heen",
  "skip": "Ga naar inhoud",
  "home": "Laboratorium",
  "lang": "Taal",
  "foot": "Werkende modellen van echte mechanismen. Verander een afmeting en zie wat de machine ermee doet.",
  "pages": {
   "about": "Over",
   "privacy": "Privacy",
   "terms": "Voorwaarden",
   "contact": "Contact"
  }
 },
 "home": {
  "title": "Mechanica: een draaiende motor die je kunt doorzien en aanpassen",
  "description": "Bekijk de binnenkant van een draaiende motor in 3D. Verberg en isoleer onderdelen, verander de compressie, slag of kleptiming en zie hoe druk, vermogen en spelingen reageren.",
  "open": "Alles over deze motor",
  "next": "Ander mechanisme"
 },
 "ui": {
  "play": "Start",
  "pause": "Pauze",
  "step": "Stap 1°",
  "speedL": "Snelheid",
  "casing": "Behuizing",
  "solid": "Gesloten",
  "glass": "Transparant",
  "cutaway": "Doorsnede",
  "open": "Demonteren",
  "spread": "Afstand tussen onderdelen",
  "reset": "Reset",
  "zin": "Inzoomen",
  "zout": "Uitzoomen",
  "full": "Volledig scherm",
  "names": "Labels",
  "close": "Sluiten",
  "find": "Zoek onderdeel",
  "none": "Onderdeel niet gevonden",
  "only": "Alleen dit",
  "all": "Alle onderdelen",
  "hide": "Verbergen",
  "show": "Tonen",
  "part": "Onderdeel",
  "list": "Onderdelen",
  "exp": "Wat als…",
  "pick": "Kies een onderdeel uit de lijst of klik op het model.",
  "save": "Opslaan",
  "share": "Link kopiëren",
  "csv": "Download CSV",
  "saved": "Opgeslagen in deze browser",
  "noStore": "De browser staat opslaan niet toe",
  "copied": "Link gekopieerd",
  "copy": "Kopieer de link",
  "del": "Verwijderen",
  "mine": "Opgeslagen experimenten",
  "base": "Originele versie",
  "was": "was",
  "tick": "Blauwe markeringen geven de originele versie aan.",
  "start3d": "Start 3D",
  "load3d": "Model laden",
  "fail3d": "Het model is niet geladen. Controleer de verbinding en probeer het opnieuw.",
  "retry": "Opnieuw proberen",
  "marks": [
   "exact",
   "vereenvoudigd",
   "indicatief"
  ],
  "marksH": "Waar de getallen vandaan komen",
  "marksT": [
   "geometrie van het mechanisme",
   "educatief model op basis van bekende formules",
   "kleur en gloed, niet berekend"
  ],
  "res": "Resultaat",
  "lab": "Openen in het laboratorium",
  "partsH": "Waaruit het bestaat",
  "how": "Wat te proberen",
  "model": "Hoe nauwkeurig is dit model",
  "noGl": "Je browser kan hier geen 3D weergeven. De getallen en de beschrijving van elk onderdeel werken nog steeds."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Druk",
   "Inlaatklep",
   "Uitlaatklep"
  ],
  "turn": "Krukasangle",
  "name": "Viertakt benzinemotor",
  "title": "Hoe een viertaktmotor werkt: interactief 3D-model",
  "description": "Start, snijd open en demonteer een viertakt benzinemotor in 3D. Verander de slag, compressie, gasklep en nokkenasstand en bekijk vermogen, druk en klepspeling.",
  "lead": "Eén cilinder, twee kleppen, 720 graden krukasrotatie. Alles op het scherm beweegt volgens dezelfde berekening.",
  "strokes": [
   [
    "Inlaat",
    "De zuiger gaat naar beneden en de open inlaatklep laat het brandstof-luchtmengsel binnen."
   ],
   [
    "Compressie",
    "Beide kleppen zijn gesloten. De zuiger perst het mengsel samen en het warmt op."
   ],
   [
    "Arbeidsslag",
    "De bougie ontsteekt het mengsel. De druk duwt de zuiger naar beneden: dit is de enige slag die arbeid levert."
   ],
   [
    "Uitlaat",
    "De uitlaatklep gaat open en de stijgende zuiger duwt de verbrande gassen naar buiten."
   ]
  ],
  "groups": [
   [
    "Zuigergroep",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Kleppentrein",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Behuizing en ontsteking",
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
  "pNow": "Druk",
  "mps": "Gemiddelde snelheid",
  "k": {
   "stroke": "Zuigerslag",
   "cr": "Compressieverhouding",
   "throttle": "Belasting (gas)",
   "rpm": "Toerental",
   "timing": "Verschil in nokkenasstand"
  },
  "r": {
   "power": "Vermogen, kW",
   "torque": "Koppel, N·m",
   "eff": "Rendement, %",
   "ve": "Vullingsgraad, %",
   "peak": "Piekdruk, bar",
   "piston": "Zuigerbodem, °C",
   "exhaust": "Uitlaat, °C",
   "retard": "Ontsteking vertraagd met, °",
   "clear": "Klep tot zuiger, mm",
   "cc": "Cilinderinhoud, cm³"
  },
  "shareH": "Waar de brandstofenergie heen gaat",
  "energy": {
   "work": "Arbeid",
   "friction": "Wrijving",
   "heat": "Koeling",
   "exhaust": "Uitlaat"
  },
  "best": "tot {v} bij {n}",
  "tPis": "Kroon-temperatuur",
  "u": {
   "mm": "mm",
   "rpm": "tpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "De klep raakt de zuiger. Met deze timing zou een echte motor vernield zijn.",
   "stall": "De motor slaat af: het gas levert minder arbeid dan wrijving en pompen kosten.",
   "knock": "Kloppen: de ontsteking is al zo veel mogelijk verlaat en toch ontploft benzine met octaangetal 95 vanzelf.",
   "speed": "De gemiddelde zuigersnelheid is hoger dan 20 m/s, het gebied van racemotoren."
  },
  "strokesH": "Vier slagen",
  "parts": {
   "piston": [
    "Zuiger",
    "Vangt de gasdruk op en geeft die door aan de drijfstang. De zuigerveren dichten af tegen de cilinderwand.",
    "Bij defect: versleten zuigerveren laten gas en olie door, het vermogen daalt en de uitlaat rookt."
   ],
   "rod": [
    "Drijfstang",
    "Verbindt de zuiger met de krukas en zet een rechte beweging om in een draaibeweging.",
    "Bij defect: een gebroken drijfstang slaat meestal door het carter heen."
   ],
   "crankshaft": [
    "Krukas",
    "Vangt de druk van de zuiger op als koppel. De contragewichten balanceren de bewegende massa.",
    "Bij defect: versleten lagers tikken, waarna de as vastloopt."
   ],
   "flywheel": [
    "Vliegwiel",
    "Slaat energie op uit de arbeidsslag en houdt de motor draaiende tijdens de andere drie slagen.",
    "Zonder dit: een eencilinder motor zou bij lage toeren afslaan."
   ],
   "camshafts": [
    "Nokkenassen",
    "De nokken openen de kleppen. Ze draaien met de helft van de krukassnelheid, zodat elke klep één keer per twee omwentelingen opent.",
    "Bij defect: een versleten nok zorgt dat de klep minder opent en de cilinder slecht vult."
   ],
   "valves": [
    "Kleppen en veren",
    "Laten het mengsel binnen en de verbrandingsgassen ontsnappen. De veren sluiten ze en houden ze op de nokken.",
    "Bij defect: een lekkende klep verliest compressie; een verbrande klep moet worden vervangen."
   ],
   "timing": [
    "Distributieriem",
    "Houdt de nokkenassen in fase met de krukas met een verhouding van twee op één.",
    "Bij defect: de kleppen stoppen terwijl de zuiger blijft bewegen, en in veel motoren botsen ze tegen elkaar."
   ],
   "plug": [
    "Bougie",
    "Ontsteekt het mengsel vlak voordat de zuiger het bovenste dode punt bereikt.",
    "Bij defect: de cilinder slaat een slag over en onverbrande brandstof gaat naar de uitlaat."
   ],
   "head": [
    "Cilinderkop",
    "Sluit de cilinder aan de bovenkant af en huisvest de poorten, kleppen en bougie.",
    "Bij defect: een kromme kop laat gas of koelvloeistof door de pakking lekken."
   ],
   "block": [
    "Cilinderblok",
    "Geleidt de zuiger. Koelvloeistof stroomt door de blauwe koelmantel rond de cilinder.",
    "Bij defect: zonder koeling zet de zuiger uit en beschadigt de wand."
   ],
   "crankcase": [
    "Carter",
    "Huisvest de krukaslagers en de olie.",
    "Bij defect: bij te weinig olie gaan eerst de lagers kapot."
   ]
  },
  "tries": [
   [
    "Laat de klep de zuiger raken",
    "Verhoog de compressie naar 13 en verschuif de nokkenas-timing naar −60°. De speling valt naar nul, zoals bij een versprongen distributieriem. Het vermogen is ook zeer laag."
   ],
   [
    "Ruil slag voor toerental in",
    "Een langere slag geeft meer koppel bij lage toeren. Bij 7000 rpm heeft de cilinder geen tijd om te vullen, de wrijving stijgt en het vermogen daalt."
   ],
   [
    "Sluit de gasklep",
    "Let op de dalende efficiëntie. De motor verbruikt nu arbeid om alleen al lucht langs de gesloten gasklep te zuigen, wat verklaart waarom benzinemotoren gul zijn bij een lage belasting."
   ],
   [
    "Laat de motor kloppen",
    "Compressie 13, vol gas, laag toerental. De ontsteking wordt steeds verder verlaat om de motor te sparen, maar met benzine met octaangetal 95 is dat niet meer genoeg."
   ]
  ],
  "modelText": [
   "De beweging is exact: de zuiger, drijfstang, kleppen en nokken volgen de werkelijke geometrie van een krukasmechanisme en platte klepstoters.",
   "Druk en temperatuur worden stap voor stap berekend over de krukashoek. Lucht stroomt door de gasklep en de open kleppen, het mengsel heeft tijd nodig om te verbranden, wat deel van de warmte gaat naar de wanden en wrijving verbruikt wat arbeid. De formules zijn bekend: warmteoverdracht volgens Woschni (1967), wrijving volgens Chen en Flynn (1965), en pingelen volgens Douaud en Eyzat (1978) voor 95-octaan benzine.",
   "We hebben dit gecontroleerd met de Opel C20NE: dezelfde 86 × 86 mm, compressie 9,2, vermogen 170 N·m en 85 kW, oftewel 42,5 N·m en 21 kW per cilinder. Het model met deze afmetingen levert tot 39 N·m en 14 kW. Het koppel komt dicht in de buurt. Bij hoge snelheid is het model zwakker, omdat de kleppen kleiner zijn en de luchtgolven in het inlaatspruitstuk niet worden meegenomen.",
   "Mengselverrijking, koude starts en slijtage zijn niet meegenomen. Temperaturen en vermogen zijn benaderingen. Gebruik deze cijfers niet voor het ontwerpen of repareren van een motor."
  ]
 },
 "planetary": {
  "short": "Versnellingsbak",
  "lines": [
   "Ingang",
   "Uitgang"
  ],
  "turn": "Inlaatas hoek",
  "name": "Planeetwielkast",
  "title": "Hoe een planeetwielkast werkt: interactief 3D-model",
  "description": "Houd het ringwiel, de planeetdrager of het zonnewiel vast en zie hoe één tandwielset vertraagt of achteruit draait. Wijzig het aantal tanden en planeetwielen en lees het koppel en de tandbelasting af.",
  "lead": "Dezelfde tandwielen geven drie verschillende overbrengingsverhoudingen. Het hangt ervan af welk onderdeel je stilhoudt: automaten, accuboormachines en windturbines werken allemaal zo.",
  "strokes": [
   [
    "Ringwiel vastgezet",
    "Ingang op het zonnewiel, uitgang op de planeetdrager. De sterkste reductie, draait in dezelfde richting."
   ],
   [
    "Planeetdrager vastgezet",
    "Ingang op het zonnewiel, uitgang op het ringwiel. De planeetwielen draaien op hun plek en het ringwiel draait achteruit: dit is de achteruitversnelling."
   ],
   [
    "Zonnewiel vastgezet",
    "Ingang op het ringwiel, uitgang op de planeetdrager. Een lichte reductie, draait in dezelfde richting."
   ]
  ],
  "groups": [
   [
    "Tandwielen",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Planeetdrager",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Behuizing",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Tanden",
  "dia": "Deeldiameter",
  "spin": "Draait om de as",
  "force": "Kracht op de tanden",
  "k": {
   "zs": "Zonnewieltanden",
   "n": "Planeetwielen",
   "torque": "Ingangskoppel",
   "rpm": "Ingangssnelheid"
  },
  "r": {
   "out": "Uitgangskoppel, N·m",
   "stress": "Tanddruk, MPa",
   "ratio": "Overbrengingsverhouding",
   "rpmOut": "Uitgangssnelheid, rpm",
   "eff": "Tandwielrendement, %",
   "loss": "Wrijvingswarmte, W",
   "safety": "Veiligheidsfactor tand",
   "hold": "Stopper houdt, N·m",
   "top": "Kracht op het zwaarst belaste planeetwiel, N",
   "planet": "Planeetwielsnelheid, rpm",
   "zp": "Planeetwieltanden",
   "gap": "Tussenruimte tussen planeetwielen, mm"
  },
  "shareH": "Waar de kracht heen gaat",
  "energy": {
   "useful": "Naar de uitgang",
   "sun": "Wrijving bij de zon",
   "ring": "Wrijving bij de ring"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Kan niet worden gemonteerd: de som van de zon- en ringtanden moet deelbaar zijn door het aantal planeetwielen. De rode planeetwielen grijpen niet in de ringtanden.",
   "touch": "Het kan niet worden gemonteerd: de planeetwielen raken elkaar. Gebruik minder planeetwielen of een groter zonnewiel.",
   "over": "Overbelasting: de druk ligt boven de limiet voor gehard staal. De tanden zullen gaan pitted (putjes vormen).",
   "near": "Bij de limiet: minder dan 20 % reserve."
  },
  "locked": "De tandwielen zitten vast en draaien niet.",
  "strokesH": "Drie tandwieloverbrengingen in één",
  "ringT": "Ringvertanding",
  "module": "Tandmodule",
  "range": "Reductie",
  "parts": {
   "sun": [
    "Zonnewiel",
    "Zit in het midden en raakt alle planeetwielen tegelijk, waardoor de kracht over hen wordt verdeeld.",
    "Bij defect: de tanden werken vaker dan de andere en vertonen meestal als eerste putjes."
   ],
   "planets": [
    "Planeetwielen",
    "Rollen tussen het zonnewiel en het ringwiel. Elk draait op zijn eigen as en beweegt met de planeetdrager rond het zonnewiel.",
    "Bij defect: een afgebroken tand valt in de volgende ingreep en blokkeert de tandwielkast."
   ],
   "ring": [
    "Ringwiel",
    "De tanden zitten aan de binnenzijde. De planeetwielen duwen hiertegen aan wanneer ze de planeetdrager aandrijven.",
    "Als de stopper slipt: de ring draait vrij en het uitgangskoppel valt weg."
   ],
   "carrier": [
    "Planeetdrager",
    "Houdt de planeetassen gelijkmatig verdeeld en brengt hun beweging over naar één as.",
    "Bij defect: een verbogen as doet het planeetwiel kantelen, waardoor de hele belasting op de tandrand komt te staan."
   ],
   "bearings": [
    "Naaldlagers",
    "Elk planeetwiel draait op dunne rollen rond zijn as. Twee ingrepen drukken tegelijkertijd op het lager.",
    "Bij defect: zonder olie worden de rollen te heet, het planeetwiel gaat piepen en loopt vast."
   ],
   "housing": [
    "Behuizing",
    "Houdt de assen op één as, houdt de olie vast en vangt de kracht van de stopper op.",
    "Bij defect: bij losse bouten draait de hele behuizing mee met het koppel."
   ],
   "cover": [
    "Voorste deksel",
    "Sluit de tandwielen af en houdt het lager van de ingangas vast.",
    "Bij defect: olie lekt weg via de versleten afdichting."
   ],
   "lock": [
    "Stopper",
    "Houdt één van de drie onderdelen vast. In een automaat worden dit remmen en koppelingen.",
    "Zonder dit: alles draait vrij en de uitgang trekt niet."
   ]
  },
  "tries": [
   [
    "Assembleer het onmogelijke",
    "Gebruik een zonnewiel met 26 tanden en drie planeetwielen. 26 + 84 = 110 is niet deelbaar door drie, dus de planeetwielen passen niet in het ringwiel."
   ],
   [
    "Schakel achteruit",
    "Houd de planeetdrager vast. De tandwielen zijn hetzelfde, maar de uitgang draait de andere kant op, 3,5 keer langzamer dan de ingang."
   ],
   [
    "Verdubbel de planeetwielen",
    "Zes planeetwielen in plaats van drie verdubbelen de sterkte niet: tandwielen zijn nooit perfect, en het zwaarst belaste wiel draagt 44 % meer dan gemiddeld. Vergelijk dit met drie wielen op hetzelfde zonnewiel."
   ],
   [
    "Overbelast de tanden",
    "Verhoog het ingangskoppel naar 170 N·m. De veiligheidsfactor daalt onder de één. Een groter zonnewiel herstelt dit, maar de reductie wordt kleiner."
   ]
  ],
  "modelText": [
   "Beweging en geometrie zijn exact: de tanden zijn echte evolvente, module 1,5 mm, ingrijphoek 20°. Alle snelheden volgen uit het aantal tanden. De assemblagecontrole is ook exact.",
   "Tandwrijving wordt berekend met de Ohlendorf-verliesfactor (1958) en de Schlenk-wrijvingsformule (1994). De tanddruk volgt de Hertz-theorie, en de limiet van 1240 MPa is de AGMA-waarde voor gehard en gecarburiseerd staal. De ongelijkmatige verdeling tussen de planeetwielen is 1,10 voor drie, 1,25 voor vier, 1,35 voor vijf en 1,44 voor zes, conform IEC 61400-4.",
   "Ter vergelijking: Neugart vermeldt een rendement van 97–98 % voor hun eentraps planeetwielkasten. Dit model geeft ongeveer 99 % omdat alleen de tandwrijving wordt meegerekend. Afdichtingen, lagers en olieruis nemen de rest weg.",
   "Tandbreuk bij de voet, schokken, slijtage en olie-opwarming zijn niet meegenomen. Gebruik deze cijfers niet voor het ontwerpen van een tandwielkast."
  ]
 },
 "pagesText": {
  "about": [
   "Over Mechanica",
   "Mechanica is een collectie mechanismen die in de browser werken. Elk model is gebouwd op basis van eigen afmetingen; als je er één wijzigt, veranderen de vorm, de beweging en de cijfers mee.",
   "Bij elk model staat vermeld wat er exact wordt berekend en wat wordt vereenvoudigd.",
   "Mechanica is onderdeel van Disserio."
  ],
  "privacy": [
   "Privacy",
   "De modellen draaien in je browser. De instellingen die je kiest en de experimenten die je opslaat, blijven op je apparaat en worden niet naar ons verzonden.",
   "Een account is niet nodig.",
   "Sommige informatiepagina's tonen advertenties van Google. Google kan cookies gebruiken om deze te tonen, te meten en aan te passen. Je kunt cookies blokkeren of verwijderen in je browser en advertentiepersonalisatie uitschakelen op adssettings.google.com."
  ],
  "terms": [
   "Voorwaarden",
   "De modellen zijn bedoeld voor educatieve doeleinden. Gebruik ze niet voor het ontwerpen, repareren of certificeren van machines.",
   "Je mag naar elke pagina linken en de modellen in de klas laten zien."
  ],
  "contact": [
   "Contact",
   "Heb je een fout in een mechanisme gevonden of wil je een suggestie doen voor het volgende model? Schrijf naar info@soavtor.org."
  ]
 },
 "nf": [
  "Dit onderdeel ontbreekt",
  "Er is geen pagina op dit adres. De motor hier mist een zuiger, dus die komt ook nergens.",
  "Naar het laboratorium"
 ]
};
