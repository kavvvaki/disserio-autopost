// German. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Differenzial",
  "lines": [
   "Linkes Rad",
   "Rechtes Rad"
  ],
  "turn": "Kardanwellenwinkel",
  "name": "Differenzial",
  "title": "Funktionsweise eines Differenzials: interaktives 3D-Modell",
  "description": "Fahren Sie die Achse durch eine Kurve, stellen Sie ein Rad auf Eis und sperren Sie das Differenzial. Beobachten Sie, wie sich Drehzahl, Drehmoment und Traktion jedes Rades ändern.",
  "lead": "In einer Kurve legt das äußere Rad einen längeren Weg zurück als das innere. Das Differenzial ermöglicht unterschiedliche Drehzahlen und treibt dennoch beide Räder an.",
  "strokes": [
   [
    "Offen",
    "Die Räder können sich mit unterschiedlichen Geschwindigkeiten drehen, erhalten aber immer das gleiche Drehmoment."
   ],
   [
    "Gesperrt",
    "Beide Räder drehen sich wie eine Einheit. Das Rad mit Grip kann fast das gesamte Drehmoment aufnehmen."
   ]
  ],
  "groups": [
   [
    "Endgetriebe",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Differenzial",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Achse",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Zähne",
  "spin": "Drehzahl",
  "leftW": "Linkes Rad",
  "rightW": "Rechtes Rad",
  "final": "Endübersetzung",
  "track": "Spurweite",
  "k": {
   "turn": "Kurvenradius",
   "left": "Grip, links",
   "right": "Grip, rechts",
   "torque": "Drehmoment an der Welle",
   "speed": "Fahrgeschwindigkeit",
   "lock": "Differenzial"
  },
  "r": {
   "pull": "Achslast, N",
   "tr": "Drehmoment, rechts, N·m",
   "tl": "Drehmoment, links, N·m",
   "nl": "Linkes Rad, U/min",
   "nr": "Rechtes Rad, U/min",
   "cage": "Differentialkorb, U/min",
   "spider": "Satellitenräder auf ihrer Achse, U/min",
   "hill": "Steigung für ein 1.600 kg schweres Auto, %",
   "used": "Drehmomentübertragung auf die Straße, %",
   "scrub": "Verwindung zwischen den Rädern, N·m"
  },
  "shareH": "Welches Rad erhält die Kraft",
  "energy": {
   "left": "Links",
   "right": "Rechts"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "U/min",
   "turns": "Umdrehungen",
   "straight": "Geradeaus"
  },
  "warn": {
   "spin": "Ein Rad dreht durch. Das andere erhält nicht mehr Drehmoment als das durchdrehende Rad, daher hat das Auto kaum Zugkraft.",
   "both": "Beide Räder drehen durch: Das Drehmoment ist höher als die Haftung der Straße.",
   "wind": "Blockade in Kurven: Die Räder können sich nicht mit unterschiedlichen Geschwindigkeiten drehen. Die Reifen rutschen und die Achse verwindet sich."
  },
  "strokesH": "Offen und gesperrt",
  "parts": {
   "pinion": [
    "Antriebsritzel",
    "Überträgt die Rotation der Kardanwelle auf die Achse und dreht sie um 90°.",
    "Bei Defekt: Ein verschlissenes Ritzel heult unter Last auf und verliert dann Zähne."
   ],
   "crown": [
    "Tellerrad",
    "Hat fast viermal so viele Zähne wie das Ritzel, dreht sich daher langsamer und mit mehr Drehmoment.",
    "Bei Defekt: Die Achse schlägt einmal pro Umdrehung und der Antrieb fällt aus."
   ],
   "cage": [
    "Differentialgehäuse",
    "Ist mit dem Tellerrad verschraubt und führt die kleinen Zahnräder mit.",
    "Bei Defekt: Die Zahnräder verlieren ihre Ausrichtung und brechen."
   ],
   "spiders": [
    "Ausgleichsräder",
    "Auf gerader Strecke drehen sie sich nicht um ihre Achse. In einer Kurve rollen sie: Ein Rad wird abgebremst, das andere beschleunigt.",
    "Wenn sie ausfallen: Nach langem Durchdrehen ohne genügend Öl fressen sie an der Achse fest."
   ],
   "sides": [
    "Achswellenräder",
    "Eines für jedes Rad. Beide berühren dieselben kleinen Zahnräder, sodass beide das gleiche Drehmoment erhalten.",
    "Wenn eines ausfällt: Keines der Räder wird angetrieben."
   ],
   "shafts": [
    "Halbachsen",
    "Übertragen das Drehmoment von den Ausgleichsrädern zu den Rädern.",
    "Wenn eine bricht: Ein offenes Differenzial treibt keine Räder mehr an."
   ],
   "wheels": [
    "Räder",
    "Weiße Punkte zeigen, wie weit sich jedes Rad gedreht hat.",
    "Wenn die Reifen unterschiedliche Größen haben: Die kleinen Zahnräder drehen sich ständig und verschleißen."
   ],
   "housing": [
    "Achsgehäuse",
    "Hält die Zahnräder an Ort und Stelle, hält das Öl darin und trägt das Gewicht des Autos.",
    "Wenn es ausfällt: Öl tritt an den Dichtringen aus und die Zahnräder laufen trocken."
   ]
  },
  "tries": [
   [
    "Fahren Sie eine enge Kurve",
    "Stellen Sie den Radius auf 5 m ein. Das äußere Rad dreht sich 35 % schneller als das innere, das Drehmoment bleibt gleich."
   ],
   [
    "Ein Rad auf Eis stellen",
    "Senken Sie die Haftung des linken Rades auf 0,05. Das rechte Rad steht auf trockener Straße, aber der Zug sinkt auf 400 N."
   ],
   [
    "Sperren",
    "Dasselbe Eis auf gerader Strecke, aber gesperrt. Das trockene Rad übernimmt das Drehmoment und der Zug steigt wieder auf 1.804 N."
   ],
   [
    "In der Kurve sperren",
    "Jetzt ist die Sperre schädlich: Die Reifen müssen rutschen und die Räder arbeiten gegeneinander."
   ]
  ],
  "modelText": [
   "Die Drehzahlen sind exakt: Sie ergeben sich aus der Zähnezahl, dem Kurvenradius und dem Abstand von 1,5 m zwischen den Rädern. Die Zähne sind echte Kegelräder.",
   "Das Drehmoment ist vereinfacht. Ein offenes Differenzial teilt es gleichmäßig auf, und das Rad mit der geringeren Haftung setzt die Grenze. Jedes Rad trägt 4.000 N und hat einen Radius von 0,31 m.",
   "Wie schnell ein durchdrehendes Rad beschleunigt, ist nur zur Veranschaulichung. Reibung in den Zahnrädern, Reifenrutschen und Gewichtsverlagerung in der Kurve sind nicht berücksichtigt. Bei der Sperrung in einer Kurve wird die Verwindung anhand der Haftung des schwächeren Reifens geschätzt.",
   "Echte Sperrdifferenziale arbeiten zwischen diesen beiden Zuständen."
  ]
 },
 "brake": {
  "short": "Bremse",
  "step": "Schritt",
  "lines": [
   "Geschwindigkeit",
   "Scheibentemperatur"
  ],
  "turn": "Bremsmoment",
  "name": "Scheibenbremse",
  "title": "Funktionsweise einer Scheibenbremse: interaktives 3D-Modell",
  "description": "Stoppen Sie ein Auto aus jeder Geschwindigkeit und sehen Sie, wohin die Energie fließt. Ändern Sie Druck, Scheiben- und Kolbengröße, wiederholen Sie den Bremsvorgang und beobachten Sie das Bremsfading.",
  "lead": "Eine Bremse wandelt Bewegung in Wärme um. Treten Sie das Pedal, und in wenigen Sekunden nimmt die Scheibe die gesamte Energie auf, die der Motor dem Auto gegeben hat.",
  "strokes": [
   [
    "Erstes Drittel",
    "Jetzt fließt mehr als die Hälfte der Energie ab, da die Energie mit dem Quadrat der Geschwindigkeit wächst."
   ],
   [
    "Zweites Drittel",
    "Das Auto ist langsamer, daher erhitzt sich die Scheibe weniger."
   ],
   [
    "Letztes Drittel",
    "Nur etwa ein Zehntel der Energie bleibt übrig."
   ]
  ],
  "groups": [
   [
    "Dreht sich mit dem Rad",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Drückt zusammen",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Hält",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Oberflächentemperatur",
  "thick": "Dicke",
  "muN": "Geringste Reibung",
  "clampN": "Klemmkraft",
  "press": "Druck",
  "mass": "Last auf diesem Rad",
  "k": {
   "speed": "Geschwindigkeit",
   "bar": "Bremsdruck",
   "disc": "Scheibendurchmesser",
   "bore": "Kolbendurchmesser",
   "stops": "Bremsungen hintereinander"
  },
  "r": {
   "dist": "Bremsweg, m",
   "peak": "Heißeste Stelle, °C",
   "time": "Zeit, s",
   "decel": "Durchschnittliche Verzögerung, g",
   "clamp": "Klemmkraft, kN",
   "torque": "Bremsmoment, N·m",
   "power": "Leistung zu Beginn, kW",
   "heat": "Wärme pro Bremsvorgang, kJ",
   "bulk": "Scheibe nach dem Stopp, °C",
   "mu": "Geringste Belagsreibung"
  },
  "shareH": "Wenn die Energie abfließt",
  "energy": {
   "first": "Erstes Drittel",
   "second": "Zweites Drittel",
   "third": "Letztes Drittel"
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
   "never": "Das Auto stoppt nicht innerhalb von 90 Sekunden.",
   "fade": "Fading: Die Beläge sind zu heiß und haben weniger Grip. Das Pedal wird wie zuvor gedrückt, aber der Bremsweg vergrößert sich.",
   "slip": "Der Reifen ist an seiner Grenze. Höherer Druck verkürzt den Bremsweg nicht mehr; hier würde ABS eingreifen."
  },
  "strokesH": "Ein Bremsvorgang in drei Teilen",
  "parts": {
   "disc": [
    "Bremsscheibe",
    "Dreht sich mit dem Rad und nimmt die Wärme auf. Die Kanäle zwischen den beiden Hälften pumpen Luft hindurch.",
    "Im Fehlerfall: Eine überhitzte Scheibe verzieht sich und das Pedal pulsiert."
   ],
   "pads": [
    "Bremsbeläge",
    "Zwei Blöcke drücken die Scheibe von beiden Seiten ein. Ihre Reibung erzeugt das Bremsmoment.",
    "Wenn sie verschleißen: Metall reibt auf Metall und zerkratzt die Scheibe."
   ],
   "piston": [
    "Kolben",
    "Die Flüssigkeit drückt ihn heraus, und er presst den inneren Belag gegen die Scheibe.",
    "Wenn er klemmt: Der Belag reibt ständig und die Scheibe überhitzt."
   ],
   "caliper": [
    "Festsattel",
    "Wenn der Kolben in eine Richtung drückt, gleitet der Bremssattel in die andere Richtung und zieht den äußeren Bremsbelag heran.",
    "Wenn er klemmt: Nur ein Belag arbeitet und verschleißt schnell."
   ],
   "bracket": [
    "Träger und Führungsbolzen",
    "Hält den Bremssattel an der Achse und ermöglicht das Gleiten auf zwei Bolzen.",
    "Wenn die Bolzen rosten: Der Bremssattel kann sich nicht mehr mittig zur Scheibe ausrichten."
   ],
   "line": [
    "Bremsschlauch",
    "Überträgt den Druck vom Pedal. Die Flüssigkeit ist kaum komprimierbar, sodass die Kraft sofort ankommt.",
    "Wenn Luft oder Dampf eindringt: Das Pedal sinkt durch und die Bremse greift nicht."
   ],
   "hub": [
    "Radnabe",
    "Verbindet die Scheibe, das Rad und das Lager.",
    "Wenn das Lager verschleißt: Das Rad summt und die Scheibe eiert."
   ]
  },
  "tries": [
   [
    "Geschwindigkeit verdoppeln",
    "Bremsen aus 200 km/h statt 100 km/h. Der Bremsweg ist etwa viermal so lang: 268 m statt 64 m."
   ],
   [
    "Bremsen überhitzen",
    "Zehn Bremsvorgänge hintereinander. Die Scheibe erreicht 550 °C und der letzte Bremsweg ist fast 50 % länger als der erste."
   ],
   [
    "Stärker drücken",
    "Bei 120 bar erreicht der Reifen sein Limit. Der Bremsweg beträgt 41 m, bei 100 bar ist er gleich lang."
   ],
   [
    "Größere Scheibe einbauen",
    "Dieselbe zehn Bremsvorgänge mit einer 360 mm Scheibe. Sie hat mehr Masse und einen längeren Hebel: 54 m statt 95 m."
   ]
  ],
  "modelText": [
   "Die Klemmkraft ist exakt: Druck mal Kolbenfläche. Der äußere Bremsbelag wird mit der gleichen Kraft angedrückt.",
   "Der Bremsvorgang wird in kleinen Schritten berechnet: Geschwindigkeit, Weg und die in die Scheibe fließende Wärme. Ein Rad trägt 400 kg, der Reifen hat einen Reibwert von 0,95 und die gesamte Wärme geht in die Scheibe.",
   "Die Reibung der Beläge liegt bei 0,40 bis 350 °C und fällt bis 650 °C auf die Hälfte ab. Dies ist eine typische Kurve, kein spezifisches Produkt. Reale Beläge unterscheiden sich stark.",
   "Die Scheibe ist aus Grauguss. Die Oberflächentemperatur wird mit der Formel für Wärmestrom in einen massiven Körper berechnet, daher ist es ein Schätzwert. Hotspots, Luftgeschwindigkeit und Lastwechsel werden nicht berücksichtigt."
  ]
 },
 "pump": {
  "short": "Pumpe",
  "lines": [
   "Förderstrom",
   "Durchschnitt"
  ],
  "turn": "Antriebszahnradwinkel",
  "name": "Zahnradpumpe",
  "title": "Funktionsweise einer Zahnradpumpe: interaktives 3D-Modell",
  "description": "Verfolgen Sie das Öl um die Zahnräder und sehen Sie, warum es nicht zurückfließt. Ändern Sie Druck, Drehzahl, Zahnspiel und Viskosität und lesen Sie Förderstrom und Wirkungsgrad ab.",
  "lead": "Zwei Zahnräder transportieren das Öl außen herum und schließen den Rückweg dort, wo sie aufeinandertreffen. Solche Pumpen speisen Motoröl, Bagger und Pressen.",
  "strokes": [
   [
    "Ausstoßen",
    "Ein Zahn tritt in die Lücke und drückt das Öl zum Auslass."
   ],
   [
    "Füllen",
    "Die Zähne trennen sich, der Raum wird größer und Öl fließt vom Einlass ein."
   ],
   [
    "Nach oben transportieren",
    "Die Wand schließt die Lücke. Das Öl fließt mit dem Zahnrad mit."
   ],
   [
    "Zum Auslass führen",
    "Die Lücke erreicht den Auslass und trifft auf hohen Druck."
   ]
  ],
  "groups": [
   [
    "Zahnräder",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Gehäuse",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Stütze",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Zähne",
  "dia": "Außendurchmesser",
  "load": "Last auf einem Zahnrad",
  "module": "Zahnmodul",
  "k": {
   "bar": "Druck",
   "rpm": "Drehzahl",
   "gap": "Zahnspalt",
   "oil": "Ölviskosität",
   "z": "Zähne",
   "width": "Zahnradbreite"
  },
  "r": {
   "real": "Förderstrom, l/min",
   "eff": "Wirkungsgrad, %",
   "V": "Verdrängung, cm³ pro Umdrehung",
   "leak": "Rücklauf, l/min",
   "ev": "Volumetrischer Wirkungsgrad, %",
   "torque": "Wellenmoment, N·m",
   "pin": "Eingangsleistung, kW",
   "out": "Hydraulische Leistung, kW",
   "ripple": "Förderpulsation, %",
   "speed": "Zahnspitzengeschwindigkeit, m/s",
   "force": "Seitenkraft auf ein Zahnrad, kN"
  },
  "shareH": "Wohin die Leistung geht",
  "energy": {
   "oil": "In das Öl",
   "leak": "Leckage",
   "drag": "Reibung"
  },
  "u": {
   "bar": "bar",
   "rpm": "U/min",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Nichts kommt heraus: Das gesamte Öl fließt durch die Spalte zurück.",
   "fill": "Zu schnell: Die Spalte können sich nicht rechtzeitig füllen und die Pumpe beginnt zu kavitieren.",
   "worn": "Ein Drittel des Öls oder mehr fließt zurück. So verhält sich eine verschlissene Pumpe."
  },
  "strokesH": "Der Weg eines Zahnraums",
  "parts": {
   "drive": [
    "Antriebszahnrad",
    "Der Motor dreht es und es dreht das zweite Zahnrad.",
    "Im Schadensfall: Verschmutzte, zerkratzte Zähne lassen Öl zurückfließen."
   ],
   "driven": [
    "Abtriebszahnrad",
    "Dreht in die Gegenrichtung und transportiert seine Hälfte des Öls.",
    "Im Schadensfall: Die Welle bricht oder der Antrieb bleibt stehen."
   ],
   "body": [
    "Gehäuse",
    "Die Wand berührt fast die Zähne und schließt das Öl in den Zahnräumen ein.",
    "Bei Verschleiß: Der Druck drückt die Zahnräder zum Einlass und sie schleifen an der Wand."
   ],
   "cover": [
    "Deckel",
    "Schließt die Enden der Zahnräder ab. Das Spiel hier ist genauso wichtig wie an den Spitzen.",
    "Bei Verformung: Das Öl fließt an den Zahnradflächen vorbei."
   ],
   "bushes": [
    "Lager",
    "Nehmen die Seitenkraft auf, da der Druck beide Zahnräder zum Einlass drückt.",
    "Bei Verschleiß: Die Zahnräder laufen aus der Mitte und beschädigen das Gehäuse."
   ],
   "seal": [
    "Wellendichtring",
    "Hält das Öl dort zurück, wo die Welle aus dem Deckel austritt.",
    "Im Schadensfall: Die Pumpe tropft oder zieht Luft an."
   ],
   "ports": [
    "Einlass und Auslass",
    "Blau ist Öl aus dem Tank, Orange ist Öl unter Druck.",
    "Wenn der Einlass zu eng ist: Die Pumpe heult auf und das Metall bekommt Lochfraß."
   ]
  },
  "tries": [
   [
    "Verschleißen Sie die Pumpe",
    "Erhöhen Sie das Zahnspiels von 25 auf 80 µm. Die Leckage wächst mit der dritten Potenz des Spalts: um das 33-Fache."
   ],
   [
    "Erhitzen Sie das Öl",
    "Heißes Öl ist dünnflüssig. Bei 10 mPa·s und 50 µm verliert die Pumpe fast ein Drittel ihrer Förderung."
   ],
   [
    "Weniger Zähne wählen",
    "Neun Zähne statt zwölf: Die Förderung pulsiert stärker, 23 % statt 18 %."
   ],
   [
    "Langsam drehen",
    "Bei 200 U/min und 60 µm Spiel fließt alles zurück und es kommt nichts heraus."
   ]
  ],
  "modelText": [
   "Geometrie und Hubraum sind bei echten Evolventenverzahnungen exakt: Modul 3 mm, Eingriffswinkel 20°. Die Pulsation entsteht durch den wandernden Berührungspunkt der Zähne.",
   "Leckage ist eine laminare Strömung durch schmale Spalte an den Zahnspitzen und Zahnradflächen. Sie wächst mit der dritten Potenz des Spalts und sinkt mit der Viskosität.",
   "Die Reibung umfasst die Scherung des Öls in den Spaltmaßen plus 3,5 % des Druckdrehmoments. Reale Pumpen verlieren mehr in den Lagern und Dichtungen.",
   "Der gelbe Spalt ist nur zur Orientierung markiert. Die Grenzgeschwindigkeit von 9 m/s ist ein Richtwert."
  ]
 },
 "motor": {
  "short": "E-Motor",
  "best": "Max. {v} bei {n} U/min",
  "lines": [
   "Phase A",
   "Phase B",
   "Phase C"
  ],
  "turn": "Rotorwinkel",
  "name": "Elektromotor",
  "title": "Funktionsweise eines bürstenlosen Elektromotors: interaktives 3D-Modell",
  "description": "Beobachten Sie, wie der Strom durch die Wicklungen fließt und die Magnete mitzieht. Ändern Sie Spannung, Strom, Windungszahl und Polzahl und beobachten Sie Drehmoment, Drehzahl und Wärme.",
  "lead": "Drei Gruppen von Wicklungen schalten nacheinander, und die Magnete folgen. Solche Motoren treiben Elektroautos, Roller, Drohnen und Werkzeuge an.",
  "strokes": [
   [
    "Phase A führt",
    "Die Wicklungen A führen den stärksten Strom und ziehen am stärksten."
   ],
   [
    "Phase B führt",
    "Der Strom ist zu den Wicklungen B gewandert, und das Feld hat sich mitbewegt."
   ],
   [
    "Phase C führt",
    "Die Wicklungen C übernehmen. Danach ist wieder Phase A an der Reihe."
   ]
  ],
  "groups": [
   [
    "Stillstand",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Dreht sich",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Dazwischen",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnete",
  "field": "Feld im Spalt",
  "heat": "Wärme",
  "temp": "Temperatur",
  "slots": "Statorzähne",
  "kt": "Drehmoment pro Ampere",
  "length": "Kernlänge",
  "k": {
   "rpm": "Drehzahl",
   "amp": "Strom",
   "volt": "Versorgungsspannung",
   "turns": "Windungen pro Wicklung",
   "poles": "Magnete"
  },
  "r": {
   "torque": "Drehmoment, N·m",
   "out": "Leistung, kW",
   "eff": "Wirkungsgrad, %",
   "i": "Fließender Strom, A",
   "emf": "Gegen-EMK, V",
   "room": "Verfügbare Spannung, V",
   "free": "Höchstdrehzahl, U/min",
   "copper": "Wärme im Kupfer, W",
   "iron": "Wärme im Eisen, W",
   "temp": "Wicklungstemperatur, °C",
   "freq": "Stromfrequenz, Hz"
  },
  "shareH": "Leistungsverlust",
  "energy": {
   "work": "An der Welle",
   "copper": "Kupfer",
   "iron": "Eisen und Lager"
  },
  "u": {
   "rpm": "U/min",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Überhitzung: Bei Dauerbetrieb würde die Wicklung über 155 °C heiß werden. Die Isolierung brennt durch.",
   "fast": "Kein Drehmoment: Bei dieser Drehzahl erzeugen die Magnete so viel Spannung wie die Versorgung liefert, daher fließt kein Strom.",
   "weak": "Die Spannung reicht bei dieser Drehzahl nicht für den vollen Strom aus."
  },
  "strokesH": "Der Strom fließt im Kreis",
  "parts": {
   "stator": [
    "Statorblechpaket",
    "Dünne Stahlbleche mit zwölf Zähnen. Sie leiten das Magnetfeld zum Rotor.",
    "Wenn die Bleche Kontakt haben: Wirbelströme erwärmen den Stahl."
   ],
   "coils": [
    "Wicklungen",
    "Der Strom macht jeden Zahn zum Magneten. Orange und Blau zeigen die zwei Stromrichtungen.",
    "Wenn die Isolierung brennt: Die Wicklungen schließen kurz und der Motor stoppt."
   ],
   "magnets": [
    "Magnete",
    "Nord- und Südpole wechseln sich ab. Die Spulen ziehen einige an und stoßen andere ab.",
    "Wenn sie überhitzen: Sie verlieren dauerhaft an Kraft."
   ],
   "rotor": [
    "Rotorkern",
    "Hält die Magnete und schließt den Feldweg. Bohrungen machen ihn leichter.",
    "Wenn ein Magnet sich löst: Er schleift am Stator."
   ],
   "shaft": [
    "Welle",
    "Gibt das Drehmoment nach außen ab. Die Passfeder verhindert das Durchrutschen der Riemenscheibe.",
    "Wenn sie sich verbiegt: Der schmale Spalt schließt sich auf einer Seite."
   ],
   "bearings": [
    "Lager",
    "Halten den Rotor mittig, einen Millimeter von den Zähnen entfernt.",
    "Wenn sie verschleißen: Der Motor summt und der Rotor berührt schließlich den Stator."
   ],
   "housing": [
    "Gehäuse",
    "Die Kühlrippen geben die Wärme an die Luft ab.",
    "Wenn es mit Schmutz bedeckt ist: Der Motor überhitzt bei normaler Last."
   ],
   "cover": [
    "Vorderdeckel",
    "Hält das vordere Lager und schließt die Spulen ab.",
    "Wenn er locker ist: Der Rotor läuft außermittig."
   ]
  },
  "tries": [
   [
    "Maximale Drehzahl finden",
    "Stellen Sie 3500 U/min ein. Die rotierenden Magnete erzeugen mehr Spannung als die Versorgung hat, und das Drehmoment bricht weg."
   ],
   [
    "Weniger Windungen wickeln",
    "Sechs Windungen statt zwölf: Der Motor erreicht 5000 U/min, liefert aber nur das halbe Drehmoment pro Ampere."
   ],
   [
    "Überlasten",
    "Der dreifache Strom liefert das dreifache Drehmoment, aber fast die neunfache Erwärmung im Kupfer."
   ],
   [
    "Spannung halbieren",
    "Bei 24 V zieht der Motor genauso stark, aber die maximale Drehzahl ist nur halb so hoch."
   ]
  ],
  "modelText": [
   "Strom, Frequenz und Spulenfolge sind exakt für einen idealen Antrieb, der den Strom synchron zum Rotor führt.",
   "Das Drehmoment stammt aus dem Feld im Spalt (0,85 T), der Drahtlänge und dem Wicklungsfaktor: 0,866 bei 8 Magneten, 0,933 bei 10 und 14.",
   "Der Kupferverlust ergibt sich aus dem Widerstand des warmen Drahtes. Eisenverlust und Temperatur sind Schätzwerte: 0,9 °C pro Watt nach langem Betrieb.",
   "Drehmomentpulsationen, das Nachlassen der Magnetkraft durch Hitze und der Betrieb über der Höchstdrehzahl durch Feldabschwächung sind nicht berücksichtigt."
  ]
 },
 "nav": {
  "menu": "Menü",
  "mechs": "Mechanismen",
  "practice": "Üben",
  "workshop": "Zahnradwerkstatt",
  "sheets": "Arbeitsblätter",
  "experiments": "Experimente",
  "saved": "Meine Experimente",
  "glossary": "Glossar",
  "method": "Berechnungsweise",
  "pricing": "Tarife"
 },
 "cat": {
  "title": "3D-Mechanismen: Motor, Getriebe, Bremse, Pumpe, Elektromotor",
  "description": "Funktionsfähige 3D-Modelle von sechs Mechanismen und eine Liste aller Bauteile. Öffnen Sie eines im Labor, zerlegen Sie es und ändern Sie die Maße.",
  "lead": "Jedes Modell ist betriebsbereit, zerlegbar und veränderbar.",
  "find": "Mechanismus oder Bauteil suchen",
  "parts": "Alle Teile",
  "none": "Nichts gefunden. Versuchen Sie ein anderes Wort.",
  "more": "Beschreibung"
 },
 "exp": {
  "title": "Experimente mit Mechanismen",
  "description": "Fertige Experimente: Ein Rad auf Eis stellen, eine Bremse überhitzen, eine Pumpe verschleißen oder einen Motor zerstören. Jedes Experiment ist im Labor bereits vorbereitet.",
  "lead": "Ein Klick genügt für die Einrichtung. Danach können Sie alles nach Belieben ändern."
 },
 "prac": {
  "title": "Übung: Kennen Sie die Bauteile?",
  "description": "Zehn kurze Fragen zu Bauteilen von Motor, Getriebe, Differenzial, Bremse, Pumpe und Elektromotor. Die Antworten werden sofort geprüft.",
  "lead": "Zehn Fragen. Benennen Sie ein Bauteil anhand eines Bildes oder seiner Funktion.",
  "start": "Start",
  "which": "Welches Bauteil ist das?",
  "does": "Welches Bauteil hat diese Funktion?",
  "right": "Richtig",
  "wrong": "Nein, das ist: {x}",
  "next": "Weiter",
  "of": "Frage {a} von {b}",
  "score": "{a} von {b}",
  "again": "Noch einmal versuchen",
  "best": "Bestes Ergebnis: {a} von {b}",
  "review": "Nochmals ansehen",
  "all": "Alle Mechanismen"
 },
 "saved": {
  "title": "Meine Experimente",
  "description": "In der Laborumgebung gespeicherte Experimente.",
  "lead": "Diese werden nur in diesem Browser gespeichert. Um ein Experiment woanders zu öffnen, kopieren Sie den Link.",
  "empty": "Noch nichts vorhanden. Ändern Sie etwas im Labor und drücken Sie auf Speichern.",
  "open": "Öffnen",
  "copy": "Link kopieren"
 },
 "gl": {
  "title": "Glossar der Mechanismen",
  "description": "Kurze Erklärungen der in den Modellen verwendeten Begriffe: Drehmoment, Übersetzung, Modul, Verdichtungsverhältnis, Bremsfading, Hubraum und andere.",
  "lead": "Jeder Begriff wird in ein bis zwei Sätzen erklärt.",
  "terms": [
   [
    "Zahnspiel",
    "Der kleine Spalt zwischen den ineinandergreifenden Zähnen. Ohne ihn würden die Zahnräder bei Erwärmung klemmen."
   ],
   [
    "Bremsfading",
    "Verlust der Bremskraft, wenn die Beläge zu heiß werden."
   ],
   [
    "Kavitation",
    "Blasen, die entstehen, wenn der Flüssigkeitsdruck zu niedrig sinkt. Wenn sie implodieren, entstehen Materialausbrüche am Metall."
   ],
   [
    "Verdichtungsverhältnis",
    "Das Verhältnis, um das das Volumen über dem Kolben vom untersten zum obersten Punkt schrumpft."
   ],
   [
    "Überdeckungsgrad",
    "Die durchschnittliche Anzahl der Zahnpaarungen, die gleichzeitig in Eingriff sind. Dieser Wert muss über eins liegen, sonst ruckt der Antrieb."
   ],
   [
    "Hubraum",
    "Das Volumen, das eine Pumpe oder ein Motor in einem vollständigen Zyklus fördert."
   ],
   [
    "Wirkungsgrad",
    "Der Anteil der eingesetzten Energie, der als nutzbare Arbeit abgegeben wird."
   ],
   [
    "Reibungskoeffizient",
    "Wie groß die Reibung im Vergleich zur Normalkraft ist, die zwei Flächen zusammendrückt."
   ],
   [
    "Übersetzungsverhältnis",
    "Wie oft sich der Eingang dreht, während sich der Ausgang einmal dreht."
   ],
   [
    "Evolvente",
    "Die Kurve, nach der ein Zahnprofil geformt ist. Zahnräder mit diesem Profil laufen gleichmäßig, auch wenn der Achsabstand leicht zu groß ist."
   ],
   [
    "Modul",
    "Die Größe eines Zahnprofils: Teilkreisdurchmesser geteilt durch die Zähnezahl. Zahnräder greifen nur ineinander, wenn ihre Module übereinstimmen."
   ],
   [
    "Teilkreis",
    "Der gedachte Kreis, auf dem zwei Zahnräder ohne Gleiten rollen."
   ],
   [
    "Leistung",
    "Arbeit pro Sekunde. Bei Rotation ist es Drehmoment mal Drehzahl."
   ],
   [
    "Eingriffswinkel",
    "Der Winkel, unter dem ein Zahn auf einen anderen drückt. Meist 20 Grad."
   ],
   [
    "Hub",
    "Der Weg des Kolbens von einem Ende zum anderen."
   ],
   [
    "Drehmoment",
    "Drehkraft: die Kraft multipliziert mit der Hebelarmlänge."
   ],
   [
    "Unterschnitt",
    "Ein verjüngter Zahnfuß bei Zahnrädern mit wenigen Zähnen. Das Schneidwerkzeug entfernt ihn."
   ],
   [
    "Viskosität",
    "Wie dick eine Flüssigkeit ist. Heißes Öl ist dünnflüssiger als kaltes Öl."
   ]
  ]
 },
 "meth": {
  "title": "Wie Mechanica berechnet",
  "description": "Was in unseren Modellen exakt ist, was vereinfacht ist und was weggelassen wird, für jeden Mechanismus.",
  "lead": "Jede Zahl trägt eine von drei Kennzeichnungen. Unten steht die Erklärung dazu."
 },
 "ws": {
  "title": "Zahnradgenerator: STL-, DXF- und SVG-Dateien",
  "description": "Entwerfen Sie ein Zahnradpaar, ein Hohlrad oder ein Planetengetriebe, sehen Sie den Eingriff und laden Sie Dateien für 3D-Druck, Laserschneiden oder CAD herunter.",
  "h1": "Zahnradwerkstatt",
  "lead": "Stellen Sie die Maße ein, beobachten Sie den Zahneingriff und laden Sie die Dateien für 3D-Drucker, Laser oder CAD herunter.",
  "kinds": [
   "Zwei Zahnräder",
   "Zahnrad in einem Hohlrad",
   "Planetengetriebe"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Zähne, erstes Zahnrad",
   "z2": "Zähne, zweites Zahnrad",
   "zs": "Zähne, Sonnenrad",
   "zp": "Zähne, Planetenrad",
   "zr": "Zähne, Hohlrad",
   "n": "Anzahl der Planeten",
   "angle": "Eingriffswinkel",
   "width": "Dicke, mm",
   "shape": "Wellenbohrung",
   "hole": "Bohrungsgröße, mm",
   "play": "Zahnspiel für den Druck, mm"
  },
  "shapes": [
   "Rund",
   "D-förmig",
   "Sechseck"
  ],
  "r": {
   "ratio": "Übersetzung",
   "a": "Achsabstand, mm",
   "d1": "Außendurchmesser, erstes, mm",
   "d2": "Außendurchmesser, zweites, mm",
   "rim": "Außendurchmesser Hohlrad, mm",
   "contact": "Zähne im Eingriff",
   "zr": "Zähne am Hohlrad"
  },
  "bad": {
   "hole": "Die Bohrung ist zu groß: sie erreicht die Zähne.",
   "clash": "Das Hohlrad benötigt mindestens zehn Zähne mehr als das darin liegende Zahnrad.",
   "fit": "Dieses Set kann nicht montiert werden: Die Summe der Sonnen- und Hohlradzähne muss durch die Anzahl der Planeten teilbar sein.",
   "touch": "Die Planeten berühren sich. Nutzen Sie weniger Planeten oder ein größeres Sonnenrad.",
   "thin": "Wenige Zähne: Der Zahnfuß ist verjüngt, wie bei einem echten Fräser. Das Zahnrad funktioniert, ist aber schwächer.",
   "point": "Die Zähne würden spitz zulaufen, daher sind sie etwas kürzer gemacht."
  },
  "files": "Dateien",
  "svgT": "Kontur für Zeichnung und Laser",
  "dxfT": "Kontur für CAD und Laser",
  "stlT": "Volumenkörper für 3D-Druck",
  "run": "Drehen",
  "stop": "Stopp",
  "link": "Link kopieren",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Drucken",
    "Lassen Sie 0,1–0,2 mm Zahnspiel. Wenn die Zahnräder klemmen, vergrößern Sie den Abstand etwas."
   ],
   [
    "Exakte Form",
    "Die Zähne sind echte Evolventen mit einem Zahnfuß, der durch einen Geradfräser entsteht. Einheiten sind Millimeter."
   ],
   [
    "Festigkeit",
    "Dieses Werkzeug prüft nicht, ob ein Zahnrad Ihrer Last standhält."
   ]
  ]
 },
 "sh": {
  "title": "Physik-Arbeitsblätter zu Maschinen mit Lösungen",
  "description": "Erstellen Sie Arbeitsblätter zu Motoren, Getrieben, Bremsen, Pumpen und Elektromotoren. Jeder Schüler erhält andere Zahlen, und die Lösungen sind bereits fertig.",
  "h1": "Arbeitsblätter",
  "lead": "Gleiche Aufgaben, unterschiedliche Zahlen für jeden Schüler. Die Lösungen befinden sich auf einer separaten Seite.",
  "topics": "Themen",
  "count": "Aufgaben",
  "variants": "Varianten",
  "make": "Neue Zahlen",
  "print": "Drucken oder als PDF speichern",
  "answers": "Lösungen",
  "variant": "Variante {n}",
  "name": "Name",
  "cls": "Klasse",
  "key": "Mit Lösungen",
  "link": "Link kopieren",
  "pick": "Wählen Sie mindestens ein Thema aus.",
  "q": {
   "swept": [
    "Ein Zylinder hat eine Bohrung von {b} mm und einen Hub von {s} mm. Welches Hubvolumen verdrängt der Kolben?",
    "cm³"
   ],
   "ratio": [
    "Der Kolben verdrängt {v} cm³, und am oberen Totpunkt verbleiben {c} cm³. Berechnen Sie das Verdichtungsverhältnis.",
    ""
   ],
   "piston": [
    "Der Hub beträgt {s} mm und die Welle dreht sich mit {n} U/min. Berechnen Sie die mittlere Kolbengeschwindigkeit.",
    "m/s"
   ],
   "sun": [
    "Ein Planetengetriebe hat {s} Zähne am Sonnenrad und {r} am Hohlrad. Das Hohlrad ist feststehend und das Sonnenrad wird angetrieben. Um wie viel langsamer dreht sich der Planetenträger?",
    ""
   ],
   "planet": [
    "Das Sonnenrad hat {s} Zähne und das Hohlrad {r} Zähne. Wie viele Zähne hat jedes Planetenrad?",
    ""
   ],
   "outer": [
    "Ein Auto fährt mit einem Radius von {r} m. Der Radstand beträgt 1,5 m und die Räder drehen sich im Durchschnitt mit {n} U/min. Wie schnell dreht sich das äußere Rad?",
    "U/min"
   ],
   "clamp": [
    "Der Bremsdruck beträgt {p} bar und der Kolbendurchmesser ist {d} mm. Mit welcher Kraft drückt er den Bremsbelag?",
    "kN"
   ],
   "heat": [
    "Ein Auto mit {m} kg stoppt aus {v} km/h. Wie viel Wärme nehmen die Bremsen auf?",
    "kJ"
   ],
   "stop": [
    "Ein Auto fährt mit {v} km/h und verzögert mit {a} m/s². Berechnen Sie den Bremsweg.",
    "m"
   ],
   "flow": [
    "Eine Pumpe fördert {v} cm³ pro Umdrehung bei {n} U/min. Ihr volumetrischer Wirkungsgrad beträgt {e} %. Berechnen Sie die Förderleistung.",
    "l/min"
   ],
   "hydro": [
    "Eine Pumpe liefert {q} l/min bei {p} bar. Berechnen Sie die Durchflussleistung.",
    "kW"
   ],
   "hertz": [
    "Ein Motor hat {m} Magnete und dreht mit {n} U/min. Berechnen Sie die Stromfrequenz.",
    "Hz"
   ],
   "shaft": [
    "Ein Motor liefert {t} N·m bei {n} U/min. Berechnen Sie die Leistung.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Kauf und Rückerstattung",
  "seller": "Verkäufer",
  "title": "Tarife",
  "description": "Das Labor ist kostenlos. Ein kostenpflichtiger Tarif bietet Zahnraddateien für 3D-Druck und CAD, Arbeitsblätter für die ganze Klasse sowie hochauflösende Bilder und Videos der Modelle.",
  "lead": "Das Labor, die Übungen und das Glossar sind für alle kostenlos und bleiben es auch.",
  "free": "Kostenlos",
  "pro": "Werkstatt",
  "now": "Zahlungen sind noch nicht möglich. Bis dahin sind alle unten aufgeführten Werkzeuge kostenlos nutzbar.",
  "rows": [
   [
    "Alle Mechanismen und Experimente",
    1,
    1
   ],
   [
    "Zahnradkonstruktion und SVG-Umriss",
    1,
    1
   ],
   [
    "STL- und DXF-Dateien",
    0,
    1
   ],
   [
    "Arbeitsblätter, eine Variante",
    1,
    1
   ],
   [
    "Arbeitsblätter, bis zu 30 Varianten mit Lösungen",
    0,
    1
   ],
   [
    "Bilder bis 1600 px",
    1,
    1
   ],
   [
    "4K-Bilder ohne Hintergrund und Videos",
    0,
    1
   ],
   [
    "Nutzung von Bildern und Dateien in kommerziellen Arbeiten",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Ein Monat",
   "year": "Ein Jahr",
   "school": "Schule, ein Jahr"
  },
  "planT": {
   "month": "eine Person",
   "year": "eine Person",
   "school": "alle Lehrkräfte einer Schule"
  },
  "ways": {
   "card": "Karte, PayPal, Apple Pay",
   "kz": "Karte aus Kasachstan",
   "crypto": "Kryptowährung"
  },
  "pay": "Zahlungsinformationen",
  "have": "Ich habe einen Schlüssel",
  "keyL": "Zugangsschlüssel",
  "use": "Schlüssel anwenden",
  "bad": "Dieser Schlüssel funktioniert nicht. Prüfen Sie, ob Sie ihn vollständig kopiert haben.",
  "ok": "Die Werkstatt ist geöffnet bis {d}.",
  "wait": "Warten auf Zahlungsbestätigung. Diese Seite aktualisiert sich automatisch.",
  "save": "Speichern Sie diesen Schlüssel. Er ermöglicht den Zugriff auf die Werkzeuge auf Ihren anderen Geräten.",
  "once": "Einmalzahlung, keine automatische Verlängerung.",
  "back": "Wenn ein Werkzeug nicht für Sie geeignet ist, schreiben Sie uns innerhalb von 14 Tagen und wir erstatten das Geld.",
  "need": "Dafür brauchen Sie den Tarif „Werkstatt“.",
  "yes": "ja",
  "no": "nein"
 },
 "media": {
  "pic": "Bild",
  "pic4": "4K-Bild",
  "vid": "Video",
  "rec": "Aufnahme läuft…",
  "no3d": "Zuerst 3D starten",
  "noVid": "Dieser Browser kann kein Video aufnehmen"
 },
 "site": {
  "tagline": "Maschine transparent anzeigen",
  "skip": "Zum Inhalt springen",
  "home": "Labor",
  "lang": "Sprache",
  "foot": "Funktionsmodelle echter Mechanismen. Ändern Sie ein Maß und sehen Sie, wie sich die Maschine verhält.",
  "pages": {
   "about": "Über uns",
   "privacy": "Datenschutz",
   "terms": "AGB",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: ein laufender Motor, den man durchsehen und verändern kann",
  "description": "Sehen Sie in einen laufenden Motor in 3D. Blenden Sie Teile aus oder isolieren Sie diese, ändern Sie Verdichtung, Hub oder Ventilsteuerung und beobachten Sie die Reaktion von Druck, Leistung und Spiel.",
  "open": "Alles über diesen Motor",
  "next": "Anderer Mechanismus"
 },
 "ui": {
  "play": "Start",
  "pause": "Pause",
  "step": "Schritt 1°",
  "speedL": "Geschwindigkeit",
  "casing": "Gehäuse",
  "solid": "Geschlossen",
  "glass": "Transparent",
  "cutaway": "Schnitt",
  "open": "Zerlegen",
  "spread": "Abstand zwischen Teilen",
  "reset": "Zurücksetzen",
  "zin": "Vergrößern",
  "zout": "Verkleinern",
  "full": "Vollbild",
  "names": "Beschriftungen",
  "close": "Schließen",
  "find": "Teil suchen",
  "none": "Teil nicht gefunden",
  "only": "Nur dieses",
  "all": "Alle Teile",
  "hide": "Ausblenden",
  "show": "Einblenden",
  "part": "Teil",
  "list": "Teileliste",
  "exp": "Was wäre, wenn…",
  "pick": "Wählen Sie ein Teil in der Liste oder klicken Sie es am Modell an.",
  "save": "Speichern",
  "share": "Link kopieren",
  "csv": "CSV herunterladen",
  "saved": "Im Browser gespeichert",
  "noStore": "Der Browser erlaubt das Speichern nicht",
  "copied": "Link kopiert",
  "copy": "Link kopieren",
  "del": "Löschen",
  "mine": "Gespeicherte Experimente",
  "base": "Originalversion",
  "was": "war",
  "tick": "Blaue Markierungen zeigen die Originalversion.",
  "start3d": "3D starten",
  "load3d": "Modell wird geladen",
  "fail3d": "Das Modell wurde nicht geladen. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
  "retry": "Erneut versuchen",
  "marks": [
   "exakt",
   "vereinfacht",
   "nur zur Darstellung"
  ],
  "marksH": "Herkunft der Werte",
  "marksT": [
   "Geometrie des Mechanismus",
   "Lehrmodell mit veröffentlichten Formeln",
   "Farbe und Leuchten sind nicht berechnet"
  ],
  "res": "Ergebnis",
  "lab": "Im Labor öffnen",
  "partsH": "Zusammensetzung",
  "how": "Was man ausprobieren kann",
  "model": "Genauigkeit des Modells",
  "noGl": "Ihr Browser kann hier kein 3D anzeigen. Die Werte und die Beschreibung der Teile funktionieren jedoch weiterhin."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Druck",
   "Einlassventil",
   "Auslassventil"
  ],
  "turn": "Kurbelwinkel",
  "name": "Viertakt-Benzinmotor",
  "title": "Funktionsweise eines Viertaktmotors: interaktives 3D-Modell",
  "description": "Starten, aufschneiden und zerlegen Sie einen Viertakt-Benzinmotor in 3D. Ändern Sie Hub, Verdichtung, Drossel und Nockensteuerung und beobachten Sie Leistung, Druck und Ventilspiel.",
  "lead": "Ein Zylinder, zwei Ventile, 720 Grad Kurbelwellendrehung. Alles auf dem Bildschirm bewegt sich nach derselben Berechnung.",
  "strokes": [
   [
    "Einlass",
    "Der Kolben bewegt sich nach unten und das offene Einlassventil lässt das Kraftstoff-Luft-Gemisch einströmen."
   ],
   [
    "Verdichtung",
    "Beide Ventile sind geschlossen. Der Kolben komprimiert das Gemisch, wodurch es sich erwärmt."
   ],
   [
    "Arbeitstakt",
    "Die Zündkerze entzündet das Gemisch. Der Druck drückt den Kolben nach unten: der einzige Takt, der Arbeit verrichtet."
   ],
   [
    "Auslass",
    "Das Auslassventil öffnet sich und der aufsteigende Kolben drückt die Abgase heraus."
   ]
  ],
  "groups": [
   [
    "Kolbengruppe",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventiltrieb",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Gehäuse und Zündung",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Durchmesser",
  "strokeN": "Hub",
  "pNow": "Druck",
  "mps": "Mittlere Geschwindigkeit",
  "k": {
   "stroke": "Kolbenhub",
   "cr": "Verdichtungsverhältnis",
   "throttle": "Last (Drossel)",
   "rpm": "Motordrehzahl",
   "timing": "Nockensteuerfehler"
  },
  "r": {
   "power": "Leistung, kW",
   "torque": "Drehmoment, N·m",
   "eff": "Wirkungsgrad, %",
   "ve": "Luftfüllung, %",
   "peak": "Spitzendruck, bar",
   "piston": "Kolbenboden, °C",
   "exhaust": "Abgas, °C",
   "retard": "Zündverzug, °",
   "clear": "Ventil zu Kolben, mm",
   "cc": "Hubraum, cm³"
  },
  "shareH": "Wohin die Kraftstoffenergie fließt",
  "energy": {
   "work": "Arbeit",
   "friction": "Reibung",
   "heat": "Kühlung",
   "exhaust": "Abgas"
  },
  "best": "bis zu {v} bei {n}",
  "tPis": "Kolbenboden-Temperatur",
  "u": {
   "mm": "mm",
   "rpm": "U/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Das Ventil schlägt auf den Kolben. Mit dieser Ventilsteuerung würde ein echter Motor zerstört werden.",
   "stall": "Der Motor geht aus: Die Arbeit der Gase reicht nicht aus, um die Reibung und den Gaswechsel zu überwinden.",
   "knock": "Klopfen: Die Zündung ist bereits am Limit verzögert, aber 95-Oktan-Benzin detoniert dennoch selbstständig.",
   "speed": "Die mittlere Kolbengeschwindigkeit liegt über 20 m/s, das ist Rennmotorniveau."
  },
  "strokesH": "Viertaktmotor",
  "parts": {
   "piston": [
    "Kolben",
    "Nimmt den Gasdruck auf und leitet ihn an das Pleuel weiter. Die Ringe dichten ihn gegen die Zylinderwand ab.",
    "Bei Defekt: Verschlissene Ringe lassen Gas und Öl durch, die Leistung sinkt und der Auspuff raucht."
   ],
   "rod": [
    "Pleuel",
    "Verbindet den Kolben mit der Kurbelwelle und wandelt die Linearbewegung in eine Drehbewegung um.",
    "Bei Defekt: Ein gebrochenes Pleuel schlägt meist durch das Kurbelgehäuse."
   ],
   "crankshaft": [
    "Kurbelwelle",
    "Wandelt den Schub des Kolbens in Drehmoment um. Ihre Gegengewichte gleichen die bewegte Masse aus.",
    "Bei Defekt: Verschlissene Lager klopfen, dann frisst die Welle."
   ],
   "flywheel": [
    "Schwungrad",
    "Speichert die Energie aus dem Arbeitstakt und führt den Motor durch die anderen drei Takte.",
    "Ohne es: Ein Einzylindermotor würde bei niedrigen Drehzahlen absterben."
   ],
   "camshafts": [
    "Nockenwellen",
    "Die Nocken öffnen die Ventile. Sie drehen sich mit der halben Kurbelwellendrehzahl, sodass sich jedes Ventil einmal in zwei Umdrehungen öffnet.",
    "Bei Defekt: Ein verschlissener Nocken öffnet das Ventil weniger, wodurch der Zylinder schlechter füllt."
   ],
   "valves": [
    "Ventile und Federn",
    "Sie lassen das Gemisch ein und die Abgase aus. Die Federn schließen sie und halten sie auf dem Nocken.",
    "Bei Defekt: Ein undichtes Ventil verliert Kompression; ein verbranntes Ventil muss ersetzt werden."
   ],
   "timing": [
    "Zahnriemen",
    "Hält die Nockenwellen mit einer Übersetzung von zwei zu eins synchron zur Kurbelwelle.",
    "Bei Defekt: Die Ventile stoppen, während der Kolben weiterläuft; in vielen Motoren kollidieren sie."
   ],
   "plug": [
    "Zündkerze",
    "Zündet das Gemisch kurz bevor der Kolben den oberen Totpunkt erreicht.",
    "Bei Defekt: Der Zylinder Fehlzündungen erzeugt und unverbranntes Kraftstoff in den Auspuff gelangt."
   ],
   "head": [
    "Zylinderkopf",
    "Schließt den Zylinder nach oben ab und hält die Kanäle, Ventile und die Zündkerze.",
    "Bei Defekt: Ein verzogener Kopf lässt Gase oder Kühlmittel durch die Dichtung austreten."
   ],
   "block": [
    "Zylinderblock",
    "Führt den Kolben. Kühlmittel fließt durch den blauen Mantel um den Zylinder.",
    "Bei Ausfall: Ohne Kühlung dehnt sich der Kolben aus und frisst an der Wand."
   ],
   "crankcase": [
    "Kurbelgehäuse",
    "Hält die Kurbelwellenlager und das Öl.",
    "Bei Ausfall: Zu wenig Öl zerstört zuerst die Lager."
   ]
  },
  "tries": [
   [
    "Lass das Ventil auf den Kolben schlagen",
    "Erhöhe die Kompression auf 13 und verschiebe den Nockenwellenwinkel auf −60°. Das Ventilspiel sinkt auf Null, wie bei einem übersprungenen Zahnriemen. Der Motor hat kaum Leistung."
   ],
   [
    "Hub gegen Drehzahl tauschen",
    "Ein längerer Hub liefert mehr Drehmoment bei niedrigen Drehzahlen. Bei 7000 U/min kann sich der Zylinder nicht mehr füllen, die Reibung steigt und die Leistung sinkt."
   ],
   [
    "Drosselklappe schließen",
    "Beobachte den sinkenden Wirkungsgrad. Der Motor verrichtet nun Arbeit, nur um Luft am geschlossenen Drosselklappenspalt vorbeizuziehen; deshalb sind Benzinmotoren bei geringer Last durstig."
   ],
   [
    "Klopfende Verbrennung verursachen",
    "Kompression 13, Vollgas, niedrige Drehzahl. Die Zündung wird immer weiter verzögert, um den Motor zu retten, aber bei 95-Oktan-Benzin reicht das nicht mehr aus."
   ]
  ],
  "modelText": [
   "Die Bewegung ist exakt: Kolben, Pleuel, Ventile und Nocken folgen der realen Geometrie eines Kurbel-Pleuel-Mechanismus und flacher Taster.",
   "Druck und Temperatur werden schrittweise über den Kurbelwinkel berechnet. Luft strömt durch die Drossel und die offenen Ventile, das Gemisch braucht Zeit zum Verbrennen, etwas Wärme geht in die Wände und Reibung verbraucht Arbeit. Die Formeln sind bekannt: Wärmeübergang nach Woschni (1967), Reibung nach Chen und Flynn (1965), Klopfen nach Douaud und Eyzat (1978) für 95-Oktan-Benzin.",
   "Wir haben es mit dem Opel C20NE verglichen: gleiche 86 × 86 mm, Kompression 9,2, Nennleistung 170 N·m und 85 kW, also 42,5 N·m und 21 kW pro Zylinder. Das Modell mit diesen Maßen liefert bis zu 39 N·m und 14 kW. Das Drehmoment ist nah dran. Bei hohen Drehzahlen ist das Modell schwächer, da die Ventile kleiner sind und die Luftwellen im Ansaugrohr nicht berücksichtigt werden.",
   "Gemischanreicherung, Kaltstarts und Verschleiß sind nicht berücksichtigt. Temperaturen und Leistung sind Näherungswerte. Verwenden Sie diese Werte nicht für die Konstruktion oder Reparatur eines Motors."
  ]
 },
 "planetary": {
  "short": "Getriebe",
  "lines": [
   "Eingang",
   "Ausgang"
  ],
  "turn": "Eingangswellenwinkel",
  "name": "Planetengetriebe",
  "title": "Funktionsweise eines Planetengetriebes: interaktives 3D-Modell",
  "description": "Halte das Hohlrad, den Planetenträger oder das Sonnenrad fest und sieh zu, wie ein Getriebe langsamer läuft oder rückwärts dreht. Ändere die Zähnezahl und die Anzahl der Planeten und lies Drehmoment und Zahnlast ab.",
  "lead": "Dieselbe Zahnräder ergeben drei verschiedene Übersetzungen. Entscheidend ist, welches Teil man stillhält: Automatikgetriebe, Akkuschrauber und Windkraftanlagen funktionieren alle so.",
  "strokes": [
   [
    "Hohlrad fixiert",
    "Eingang am Sonnenrad, Ausgang am Planetenträger. Höchste Untersetzung, Drehung in die gleiche Richtung."
   ],
   [
    "Planetenträger festgesetzt",
    "Eingang am Sonnenrad, Ausgang am Hohlrad. Die Planetenräder drehen sich auf der Stelle und das Hohlrad läuft rückwärts: das ist der Rückwärtsgang."
   ],
   [
    "Sonnenrad festgesetzt",
    "Eingang am Hohlrad, Ausgang am Planetenträger. Eine leichte Untersetzung in dieselbe Richtung."
   ]
  ],
  "groups": [
   [
    "Zahnräder",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Planetenträger",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Gehäuse",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Zähne",
  "dia": "Teilkreisdurchmesser",
  "spin": "Drehung um die Achse",
  "force": "Kraft auf den Zähnen",
  "k": {
   "zs": "Sonnenradzahnung",
   "n": "Planetenräder",
   "torque": "Eingangsdrehmoment",
   "rpm": "Eingangsgeschwindigkeit"
  },
  "r": {
   "out": "Ausgangsdrehmoment, N·m",
   "stress": "Zahndruck, MPa",
   "ratio": "Übersetzung",
   "rpmOut": "Abtriebsdrehzahl, U/min",
   "eff": "Zahnradwirkungsgrad, %",
   "loss": "Reibungswärme, W",
   "safety": "Sicherheitsfaktor der Zähne",
   "hold": "Stopper-Haltkraft, N·m",
   "top": "Kraft auf das am stärksten belastete Planetenrad, N",
   "planet": "Planetenradgeschwindigkeit, U/min",
   "zp": "Planetenradzähne",
   "gap": "Abstand zwischen den Planeten, mm"
  },
  "shareH": "Leistungsverlust",
  "energy": {
   "useful": "Zum Abtrieb",
   "sun": "Reibung am Sonnenrad",
   "ring": "Reibung am Hohlrad"
  },
  "u": {
   "mm": "mm",
   "rpm": "U/min",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Nicht montierbar: Die Summe der Zähne von Sonnenrad und Hohlrad muss durch die Anzahl der Planeten teilbar sein. Die roten Planeten greifen nicht in das Hohlrad.",
   "touch": "Nicht montierbar: Die Planeten berühren sich. Verwenden Sie weniger Planeten oder ein größeres Sonnenrad.",
   "over": "Überlastung: Der Druck liegt über dem Limit für gehärteten Stahl. Es wird zu Lochfraß an den Zähnen kommen.",
   "near": "Nahe am Limit: Weniger als 20 % Reserve."
  },
  "locked": "Die Zahnräder sind blockiert und drehen sich nicht.",
  "strokesH": "Drei Getriebe in einem",
  "ringT": "Zahnung des Hohlrads",
  "module": "Zahnmodul",
  "range": "Untersetzung",
  "parts": {
   "sun": [
    "Sonnenrad",
    "Sitzt im Zentrum und berührt alle Planeten gleichzeitig, sodass die Kraft auf diese verteilt wird.",
    "Bei Ausfall: Seine Zähne werden häufiger beansprucht als die anderen und weisen meist zuerst Lochfraß auf."
   ],
   "planets": [
    "Planetenräder",
    "Laufen zwischen Sonnenrad und Hohlrad. Jedes dreht sich auf seiner eigenen Achse und umkreist mit dem Planetenträger das Sonnenrad.",
    "Bei Ausfall: Ein abgebrochener Zahn fällt in den nächsten Zahneingriff und blockiert das Getriebe."
   ],
   "ring": [
    "Hohlrad",
    "Die Zähne liegen innen. Die Planeten drücken gegen das Hohlrad, wenn sie den Planetenträger antreiben.",
    "Wenn die Arretierung rutscht: Das Hohlrad dreht sich frei und das Ausgangsdrehmoment geht verloren."
   ],
   "carrier": [
    "Planetenträger",
    "Hält die Planetenachsen in gleichmäßigen Abständen und überträgt deren Bewegung auf eine Welle.",
    "Bei Ausfall: Eine verbogene Achse verkantet das Planetenrad, wodurch die gesamte Last auf die Zahnflanke wirkt."
   ],
   "bearings": [
    "Nadellager",
    "Jedes Planetenrad dreht sich auf dünnen Rollen um seinen Bolzen. Zwei Zahneingriffe drücken gleichzeitig auf das Lager.",
    "Wenn eines ausfällt: Ohne Öl überhitzen die Rollen, das Planetenrad kreischt und klemmt."
   ],
   "housing": [
    "Gehäuse",
    "Hält die Wellen auf einer Achse, hält das Öl und nimmt die Kraft des Stoppers auf.",
    "Wenn es ausfällt: Bei losen Bolzen dreht sich das gesamte Gehäuse mit dem Drehmoment mit."
   ],
   "cover": [
    "Vorderdeckel",
    "Schließt die Zahnräder ein und hält das Lager der Eingangswelle.",
    "Wenn es ausfällt: Öl tritt durch die verschlissene Dichtung aus."
   ],
   "lock": [
    "Stopper",
    "Hält eines der drei Teile. In einem Automatikgetriebe übernehmen das Bremsen und Kupplungen.",
    "Ohne ihn: Alles dreht sich frei durch und der Ausgang überträgt keine Kraft."
   ]
  },
  "tries": [
   [
    "Das Unmögliche montieren",
    "Nimm ein Sonnenrad mit 26 Zähnen und drei Planeten. 26 + 84 = 110 lässt sich nicht durch drei teilen, und die Planeten passen nicht in das Hohlrad."
   ],
   [
    "Rückwärtsgang einlegen",
    "Halte den Planetenträger. Die Zahnräder sind gleich, aber der Ausgang dreht sich in die entgegengesetzte Richtung, 3,5-mal langsamer als der Eingang."
   ],
   [
    "Verdopple die Planeten",
    "Sechs Planeten statt drei verdoppeln die Festigkeit nicht: Zahnräder sind nie perfekt, und das am stärksten belastete trägt 44 % mehr als der Durchschnitt. Vergleiche dies mit drei Planeten auf demselben Sonnenrad."
   ],
   [
    "Überlastung der Zähne",
    "Erhöhe das Eingangsdrehmoment auf 170 N·m. Der Sicherheitsfaktor sinkt unter eins. Ein größeres Sonnenrad stellt ihn wieder her, aber die Übersetzung wird kleiner."
   ]
  ],
  "modelText": [
   "Bewegung und Geometrie sind exakt: Die Zähne sind echte Evolventen, Modul 1,5 mm, Eingriffswinkel 20°. Alle Geschwindigkeiten ergeben sich aus der Zähnezahl. Die Montageprüfung ist ebenfalls exakt.",
   "Die Zahnreibung nutzt den Ohlendorf-Verlustfaktor (1958) und die Schlenk-Reibungsformel (1994). Der Zahndruck folgt nach Hertz, und der Grenzwert von 1240 MPa ist der AGMA-Wert für vergüteten und gehärteten Stahl. Die ungleichmäßige Lastverteilung zwischen den Planeten beträgt 1,10 bei drei, 1,25 bei vier, 1,35 bei fünf und 1,44 bei sechs, wie in IEC 61400-4.",
   "Zum Vergleich: Neugart gibt für seine einstufigen Planetengetriebe einen Wirkungsgrad von 97–98 % an. Dieses Modell erreicht etwa 99 %, da nur die Zahnreibung berechnet wird. Dichtungen, Lager und das Aufschäumen des Öls nehmen den Rest.",
   "Zahnfußbruch, Stöße, Verschleiß und Ölaufheizung sind nicht berücksichtigt. Nutze diese Zahlen nicht für die Konstruktion eines Getriebes."
  ]
 },
 "pagesText": {
  "about": [
   "Über Mechanica",
   "Mechanica ist eine Sammlung von Mechanismen, die im Browser funktionieren. Jedes Modell ist nach seinen eigenen Maßen aufgebaut. Wenn du eines änderst, ändern sich Form, Bewegung und Zahlen gemeinsam.",
   "Jedes Modell gibt an, was genau berechnet wird und was vereinfacht wird.",
   "Mechanica ist Teil von Disserio."
  ],
  "privacy": [
   "Datenschutz",
   "Die Modelle laufen in deinem Browser. Die gewählten Einstellungen und gespeicherten Experimente bleiben auf deinem Gerät und werden nicht an uns gesendet.",
   "Keine Registrierung erforderlich.",
   "Einige Nachschlageseiten zeigen Werbung von Google. Google kann Cookies verwenden, um sie anzuzeigen, zu messen und anzupassen. Sie können Cookies im Browser blockieren oder löschen und personalisierte Werbung unter adssettings.google.com abschalten."
  ],
  "terms": [
   "Bedingungen",
   "Die Modelle dienen Lernzwecken. Nutzen Sie diese nicht für die Konstruktion, Reparatur oder Zertifizierung von Maschinen.",
   "Sie dürfen auf jede Seite verlinken und die Modelle im Unterricht zeigen."
  ],
  "contact": [
   "Kontakt",
   "Fehler im Mechanismus gefunden oder einen Vorschlag für das nächste Modell? Schreiben Sie an info@soavtor.org."
  ]
 },
 "nf": [
  "Dieses Teil fehlt",
  "Unter dieser Adresse gibt es keine Seite. Dem Motor hier fehlt der Kolben, also wird er auch nirgendwohin fahren.",
  "Zum Labor"
 ]
};
