// Italian. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Differenziale",
  "lines": [
   "Ruota sinistra",
   "Ruota destra"
  ],
  "turn": "Angolo dell'albero di trasmissione",
  "name": "Differenziale",
  "title": "Come funziona un differenziale: modello 3D interattivo",
  "description": "Guida l'asse in curva, metti una ruota sul ghiaccio e blocca il differenziale. Osserva come cambiano velocità, coppia e trazione di ogni ruota.",
  "lead": "In curva la ruota esterna percorre una distanza maggiore rispetto a quella interna. Il differenziale permette loro di girare a velocità diverse trasmettendo comunque moto a entrambe.",
  "strokes": [
   [
    "Aperto",
    "Le ruote possono girare a velocità diverse, ma ricevono sempre la stessa coppia."
   ],
   [
    "Bloccato",
    "Entrambe le ruote girano all'unisono. La ruota con aderenza può assorbire quasi tutta la coppia."
   ]
  ],
  "groups": [
   [
    "Riduzione finale",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Differenziale",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Asse",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Denti",
  "spin": "Velocità di rotazione",
  "leftW": "Ruota sinistra",
  "rightW": "Ruota destra",
  "final": "Rapporto finale",
  "track": "Passo",
  "k": {
   "turn": "Raggio di sterzata",
   "left": "Grip, ruota sinistra",
   "right": "Grip, ruota destra",
   "torque": "Coppia sull'albero",
   "speed": "Velocità dell'auto",
   "lock": "Differenziale"
  },
  "r": {
   "pull": "Trazione dell'asse, N",
   "tr": "Coppia, ruota destra, N·m",
   "tl": "Coppia, ruota sinistra, N·m",
   "nl": "Ruota sinistra, rpm",
   "nr": "Ruota destra, rpm",
   "cage": "Carrier, rpm",
   "spider": "Satelliti sull'asse, rpm",
   "hill": "Pendenza massima per auto da 1.600 kg, %",
   "used": "Coppia trasmessa a terra, %",
   "scrub": "Torsione tra le ruote, N·m"
  },
  "shareH": "Ruota che riceve la potenza",
  "energy": {
   "left": "Sinistra",
   "right": "Destra"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "rpm",
   "turns": "giri",
   "straight": "dritto"
  },
  "warn": {
   "spin": "Una ruota slitta. L'altra riceve non più coppia di quella che slitta, quindi l'auto non tira quasi per nulla.",
   "both": "Entrambe le ruote slittano: la coppia è superiore a quella che la strada può offrire.",
   "wind": "Blocco in curva: le ruote non possono girare a velocità diverse, quindi gli pneumatici slittano e l'asse subisce torsioni."
  },
  "strokesH": "Aperto e bloccato",
  "parts": {
   "pinion": [
    "Pignone di attacco",
    "Trasmette la rotazione dell'albero di trasmissione al differenziale e la devia di 90°.",
    "In caso di guasto: un pignone usurato emette un fischio sotto carico, poi perde i denti."
   ],
   "crown": [
    "Corona",
    "Ha quasi quattro volte i denti del pignone, quindi gira più lentamente e con più coppia.",
    "In caso di guasto: il differenziale batte una volta per giro e la trazione si perde."
   ],
   "cage": [
    "Contenitore",
    "È bullonato alla corona e trascina i satelliti nella rotazione.",
    "In caso di guasto: gli ingranaggi perdono l'allineamento e si rompono."
   ],
   "spiders": [
    "Satelliti",
    "Su una strada dritta non ruotano sul proprio perno. In curva rotolano, rallentando una ruota e accelerando l'altra.",
    "Se si guastano: dopo una lunga slittata senza olio sufficiente, si grippano sul perno."
   ],
   "sides": [
    "Ingranaggi laterali",
    "Uno per ogni ruota. Entrambi toccano gli stessi piccoli ingranaggi, quindi ricevono la stessa coppia.",
    "Se uno si guasta: nessuna delle due ruote riceve trazione."
   ],
   "shafts": [
    "Semiasse",
    "Trasmettono la coppia dagli ingranaggi laterali alle ruote.",
    "Se uno si rompe: un differenziale aperto smette di trasmettere trazione a entrambe le ruote."
   ],
   "wheels": [
    "Ruote",
    "I punti bianchi mostrano quanto ha ruotato ogni ruota.",
    "Se gli pneumatici hanno dimensioni diverse: i piccoli ingranaggi ruotano continuamente e si usurano."
   ],
   "housing": [
    "Alloggiamento del differenziale",
    "Tiene in posizione gli ingranaggi, trattiene l'olio e sostiene il peso dell'auto.",
    "Se si guasta: l'olio fuoriesce dai paraoli e gli ingranaggi lavorano a secco."
   ]
  },
  "tries": [
   [
    "Affronta una curva stretta",
    "Imposta il raggio a 5 m. La ruota esterna gira il 35 % più velocemente di quella interna, e la coppia rimane uguale."
   ],
   [
    "Metti una ruota sul ghiaccio",
    "Abbassa l'aderenza della ruota sinistra a 0,05. La ruota destra è su strada asciutta, ma la trazione scende a 400 N."
   ],
   [
    "Blocca",
    "Stesso ghiaccio su una strada dritta, ma con blocco. La ruota asciutta assorbe la coppia e la trazione torna a 1804 N."
   ],
   [
    "Blocca in curva",
    "Ora il blocco è dannoso: gli pneumatici devono slittare e le ruote lavorano l'una contro l'altra."
   ]
  ],
  "modelText": [
   "Le velocità sono esatte: derivano dal numero di denti, dal raggio di curva e dalla distanza di 1,5 m tra le ruote. I denti sono veri ingranaggi conici.",
   "La coppia è semplificata. Un differenziale aperto la divide equamente, e la ruota con meno aderenza stabilisce il limite. Ogni ruota riceve 4000 N e ha un raggio di 0,31 m.",
   "La velocità con cui ruota una ruota che slitta è solo illustrativa. Non sono considerati l'attrito negli ingranaggi, lo slittamento degli pneumatici e il trasferimento di carico in curva. In caso di blocco in curva, la tensione è stimata in base all'aderenza dello pneumatico più debole.",
   "I veri differenziali autobloccanti lavorano tra questi due stati."
  ]
 },
 "brake": {
  "short": "Freno",
  "step": "Passo",
  "lines": [
   "Velocità",
   "Temperatura disco"
  ],
  "turn": "Momento della frenata",
  "name": "Freno a disco",
  "title": "Come funziona un freno a disco: modello 3D interattivo",
  "description": "Ferma l'auto a qualsiasi velocità e osserva dove va l'energia. Cambia pressione, dimensioni di disco e pistone, ripeti la frenata e osserva il fading del freno.",
  "lead": "Un freno trasforma il moto in calore. Premi il pedale e, in pochi secondi, il disco assorbe tutta l'energia che il motore ha dato all'auto.",
  "strokes": [
   [
    "Primo terzo",
    "Ora viene dissipata più della metà dell'energia, perché l'energia cresce con il quadrato della velocità."
   ],
   [
    "Seconda terza",
    "L'auto è più lenta, quindi il disco si scalda meno."
   ],
   [
    "Ultima terza",
    "Rimane solo circa un decimo dell'energia."
   ]
  ],
  "groups": [
   [
    "Ruota con la ruota",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Schiaccia",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Tiene",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Temperatura superficiale",
  "thick": "Spessore",
  "muN": "Attrito minimo",
  "clampN": "Forza di serraggio",
  "press": "Pressione",
  "mass": "Carico su questa ruota",
  "k": {
   "speed": "Velocità",
   "bar": "Pressione freni",
   "disc": "Diametro disco",
   "bore": "Diametro pistone",
   "stops": "Frenate consecutive"
  },
  "r": {
   "dist": "Distanza di frenata, m",
   "peak": "Superficie più calda, °C",
   "time": "Tempo, s",
   "decel": "Decelerazione media, g",
   "clamp": "Forza di serraggio, kN",
   "torque": "Coppia frenante, N·m",
   "power": "Potenza iniziale, kW",
   "heat": "Calore per frenata, kJ",
   "bulk": "Disco dopo la frenata, °C",
   "mu": "Attrito minimo pastiglie"
  },
  "shareH": "Quando l'energia si dissipa",
  "energy": {
   "first": "Primo terzo",
   "second": "Secondo terzo",
   "third": "Ultima terza"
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
   "never": "L'auto non si ferma entro 90 secondi.",
   "fade": "Fading: le pastiglie sono troppo calde e hanno meno aderenza. Il pedale è premuto allo stesso modo, ma la distanza aumenta.",
   "slip": "Lo pneumatico è al limite. Ulteriore pressione non accorcia la frenata; qui interverrebbe l'ABS."
  },
  "strokesH": "Una frenata in tre parti",
  "parts": {
   "disc": [
    "Disco freno",
    "Ruota insieme alla ruota e assorbe il calore. I canali tra le due metà pompano l'aria attraverso di esso.",
    "In caso di guasto: un disco surriscaldato si imbarca e il pedale pulsa."
   ],
   "pads": [
    "Pastiglie freno",
    "Due blocchi stringono il disco da entrambi i lati. Il loro attrito genera la coppia frenante.",
    "In caso di usura: il metallo sfrega sul metallo e incide il disco."
   ],
   "piston": [
    "Pistone",
    "Il fluido lo spinge verso l'esterno e lui preme la pastiglia interna contro il disco.",
    "In caso di grippaggio: la pastiglia continua a sfregare e il disco si surriscalda."
   ],
   "caliper": [
    "Pinza flottante",
    "Quando il pistone spinge in una direzione, la pinza scorre in quella opposta e tira la pastiglia esterna.",
    "Se si blocca: funziona solo una pastiglia e si usura rapidamente."
   ],
   "bracket": [
    "Supporto e perni",
    "Fissa la pinza all'asse e le permette di scorrere su due perni.",
    "Se i perni arrugginiscono: la pinza non riesce a centrarsi sul disco."
   ],
   "line": [
    "Tubo freno",
    "Trasmette la pressione dal pedale. Il fluido è quasi incompressibile, quindi la forza arriva istantaneamente.",
    "Se entra aria o vapore: il pedale affonda e il freno non morde."
   ],
   "hub": [
    "Mozzo",
    "Unisce il disco, la ruota e il cuscinetto.",
    "Se il cuscinetto si usura: la ruota ronza e il disco oscilla."
   ]
  },
  "tries": [
   [
    "Raddoppia la velocità",
    "Frena da 200 km/h invece di 100. La distanza è circa quattro volte più lunga: 268 m invece di 64 m."
   ],
   [
    "Surriscalda i freni",
    "Dieci frenate consecutive. Il disco supera i 550 °C e l'ultima frenata è quasi il 50 % più lunga della prima."
   ],
   [
    "Premi più forte",
    "A 120 bar lo pneumatico raggiunge il limite. La distanza è di 41 m, e a 100 bar è la stessa."
   ],
   [
    "Monta un disco più grande",
    "Le stesse dieci frenate con un disco da 360 mm. Ha più massa e un braccio di leva maggiore: 54 m invece di 95 m."
   ]
  ],
  "modelText": [
   "La forza di serraggio è esatta: pressione per area del pistone. La pastiglia esterna è premuta con la stessa forza.",
   "La frenata è calcolata in piccoli passi: velocità, distanza e calore assorbito dal disco. Una ruota sostiene 400 kg, l'attrito dello pneumatico è 0,95 e tutto il calore va nel disco.",
   "L'attrito delle pastiglie è 0,40 fino a 350 °C e poi scende della metà a 650 °C. Questo è un andamento tipico, non di un prodotto specifico. Le pastiglie reali variano molto.",
   "Il disco è in ghisa grigia. La temperatura superficiale è calcolata con la formula del flusso termico su un corpo spesso, quindi è una stima. Non sono considerati punti caldi, velocità dell'aria e trasferimento di carico sull'asse."
  ]
 },
 "pump": {
  "short": "Pompa",
  "lines": [
   "Portata",
   "Media"
  ],
  "turn": "Angolo dell'ingranaggio motore",
  "name": "Pompa a ingranaggi",
  "title": "Come funziona una pompa a ingranaggi: modello 3D interattivo",
  "description": "Segui il percorso dell'olio attorno agli ingranaggi e scopri perché non torna indietro. Cambia pressione, velocità, gioco e viscosità dell'olio per leggere portata ed efficienza.",
  "lead": "Due ingranaggi trasportano l'olio lungo la periferia e chiudono il ritorno nel punto in cui si incontrano. Pompe come queste alimentano motori, escavatori e presse.",
  "strokes": [
   [
    "Spinta",
    "Un dente entra nello spazio e spinge l'olio verso l'uscita."
   ],
   [
    "Riempimento",
    "I denti si separano, lo spazio aumenta e l'olio fluisce dall'ingresso."
   ],
   [
    "Trasporto",
    "La parete chiude il gioco. L'olio viaggia con l'ingranaggio."
   ],
   [
    "Verso l'uscita",
    "Il gioco raggiunge l'uscita e incontra l'alta pressione."
   ]
  ],
  "groups": [
   [
    "Ingranaggi",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Alloggiamento",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Supporti",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Denti",
  "dia": "Diametro esterno",
  "load": "Carico su un ingranaggio",
  "module": "Modulo del dente",
  "k": {
   "bar": "Pressione",
   "rpm": "Velocità",
   "gap": "Gioco di testa",
   "oil": "Viscosità dell'olio",
   "z": "Denti",
   "width": "Larghezza ingranaggio"
  },
  "r": {
   "real": "Portata, l/min",
   "eff": "Efficienza, %",
   "V": "Cilindrata, cm³ per giro",
   "leak": "Trafilamento, l/min",
   "ev": "Efficienza volumetrica, %",
   "torque": "Coppia sull'albero, N·m",
   "pin": "Potenza in ingresso, kW",
   "out": "Potenza idraulica, kW",
   "ripple": "Pulsazione della portata, %",
   "speed": "Velocità in punta ai denti, m/s",
   "force": "Carico laterale su un ingranaggio, kN"
  },
  "shareH": "Dove va la potenza",
  "energy": {
   "oil": "Nell'olio",
   "leak": "Perdite",
   "drag": "Attrito"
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
   "dry": "Nessuna uscita: tutto l'olio torna indietro attraverso i giochi.",
   "fill": "Troppo veloce: le cavità potrebbero non riempirsi in tempo e la pompa inizia a cavitare.",
   "worn": "Torna indietro un terzo dell'olio o più. Questo è il comportamento di una pompa usurata."
  },
  "strokesH": "Il percorso di una cavità",
  "parts": {
   "drive": [
    "Ingranaggio motore",
    "Il motore lo fa girare, e lui fa girare il secondo ingranaggio.",
    "In caso di guasto: i denti graffiati dallo sporco lasciano sfuggire l'olio."
   ],
   "driven": [
    "Ingranaggio condotto",
    "Gira in direzione opposta e trasporta la sua metà di olio.",
    "In caso di grippaggio: l'albero si rompe o il motore si arresta."
   ],
   "body": [
    "Corpo",
    "La parete quasi tocca i denti e chiude l'olio nelle cavità.",
    "In caso di usura: la pressione spinge gli ingranaggi verso l'aspirazione e graffiano la parete."
   ],
   "cover": [
    "Coperchio",
    "Chiude le estremità degli ingranaggi. Il gioco qui è importante quanto quello in punta.",
    "In caso di deformazione: l'olio fuoriesce dalle facce degli ingranaggi."
   ],
   "bushes": [
    "Cuscinetti",
    "Sostengono il carico laterale, poiché la pressione spinge entrambi gli ingranaggi verso l'aspirazione.",
    "In caso di usura: gli ingranaggi si spostano dal centro e danneggiano il corpo."
   ],
   "seal": [
    "Paraolio",
    "Mantiene l'olio all'interno dove l'albero esce dal coperchio.",
    "In caso di guasto: la pompa gocciola o aspira aria."
   ],
   "ports": [
    "Aspirazione e mandata",
    "Il blu è l'olio dal serbatoio, l'arancione è l'olio in pressione.",
    "Se l'aspirazione è troppo stretta: la pompa urla e il metallo si scaglia."
   ]
  },
  "tries": [
   [
    "Usurate la pompa",
    "Aumentate il gioco in punta da 25 a 80 µm. La perdita cresce con il cubo del gioco: 33 volte."
   ],
   [
    "Scaldate l'olio",
    "L'olio caldo è fluido. Con 10 mPa·s e 50 µm la pompa perde quasi un terzo della portata."
   ],
   [
    "Usate meno denti",
    "Nove denti invece di dodici: la portata pulsa di più, 23 % invece di 18 %."
   ],
   [
    "Girate lentamente",
    "A 200 rpm con un gioco di 60 µm tutto torna indietro e non esce nulla."
   ]
  ],
  "modelText": [
   "Geometria e cilindrata sono esatte per denti evolventi veri: modulo 3 mm, angolo di pressione 20°. La pulsazione deriva dal movimento del punto di contatto dei denti.",
   "La perdita è un flusso laminare attraverso una stretta fessura in punta ai denti e sulle facce degli ingranaggi. Cresce con il cubo del gioco e diminuisce con la viscosità.",
   "L'attrito conta lo sforzo di taglio dell'olio nei giochi più il 3,5% della coppia di pressione. Le pompe reali perdono di più, nei cuscinetti e nelle guarnizioni.",
   "Il traferro giallo è evidenziato solo per facilitare l'osservazione. Il limite di velocità di 9 m/s è una regola empirica."
  ]
 },
 "motor": {
  "short": "Motore elettrico",
  "best": "Picco {v} a {n} rpm",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Angolo rotore",
  "name": "Motore elettrico",
  "title": "Come funziona un motore elettrico brushless: modello 3D interattivo",
  "description": "Osserva la corrente che scorre negli avvolgimenti e trascina i magneti. Cambia tensione, corrente, spire e poli per vedere coppia, velocità e calore.",
  "lead": "Tre gruppi di bobine si alternano e i magneti li seguono. Motori come questo azionano auto elettriche, scooter, droni e utensili.",
  "strokes": [
   [
    "Fase A in testa",
    "Le bobine A portano la corrente più forte e tirano di più."
   ],
   [
    "Fase B in testa",
    "La corrente si è spostata alle bobine B e il campo ha ruotato con essa."
   ],
   [
    "Fase C in testa",
    "Subentrano le bobine C. Poi tocca di nuovo alla fase A."
   ]
  ],
  "groups": [
   [
    "Fermo",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Ruota",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Tra di essi",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magneti",
  "field": "Campo nel traferro",
  "heat": "Calore",
  "temp": "Temperatura",
  "slots": "Denti dello statore",
  "kt": "Coppia per ampere",
  "length": "Lunghezza nucleo",
  "k": {
   "rpm": "Velocità",
   "amp": "Corrente",
   "volt": "Tensione di alimentazione",
   "turns": "Spire per bobina",
   "poles": "Magneti"
  },
  "r": {
   "torque": "Coppia, N·m",
   "out": "Potenza, kW",
   "eff": "Efficienza, %",
   "i": "Corrente effettiva, A",
   "emf": "Tensione di controreazione, V",
   "room": "Tensione disponibile, V",
   "free": "Velocità massima, rpm",
   "copper": "Calore nel rame, W",
   "iron": "Calore nel ferro, W",
   "temp": "Temperatura avvolgimento, °C",
   "freq": "Frequenza corrente, Hz"
  },
  "shareH": "Dove va la potenza",
  "energy": {
   "work": "All'albero",
   "copper": "Rame",
   "iron": "Ferro e cuscinetti"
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
   "hot": "Surriscaldamento: l'avvolgimento supererebbe i 155 °C se funzionasse così a lungo. L'isolamento brucia.",
   "fast": "Nessuna coppia: a questa velocità i magneti generano una tensione pari a quella di alimentazione, quindi non scorre corrente.",
   "weak": "La tensione non è sufficiente per la corrente massima a questa velocità."
  },
  "strokesH": "La corrente scorre",
  "parts": {
   "stator": [
    "Nucleo dello statore",
    "Fogli sottili di acciaio con dodici denti. Guidano il campo magnetico verso il rotore.",
    "Se i fogli si toccano: le correnti parassite scaldano l'acciaio."
   ],
   "coils": [
    "Bobine",
    "La corrente trasforma ogni dente in un magnete. L'arancione e il blu mostrano le due direzioni.",
    "Se l'isolamento brucia: gli avvolgimenti vanno in cortocircuito e il motore si ferma."
   ],
   "magnets": [
    "Magneti",
    "I poli nord e sud si alternano. Le bobine attraggono alcuni poli e respingono altri.",
    "Se si surriscaldano: perdono forza permanentemente."
   ],
   "rotor": [
    "Nucleo del rotore",
    "Tiene i magneti e chiude il percorso del campo. I fori lo rendono più leggero.",
    "Se un magnete si stacca: sfrega contro lo statore."
   ],
   "shaft": [
    "Albero",
    "Trasmette la coppia all'esterno. La chiavetta impedisce alla puleggia di slittare.",
    "Se si piega: il traferro si chiude da un lato."
   ],
   "bearings": [
    "Cuscinetti",
    "Mantengono il rotore al centro, a un millimetro dai denti.",
    "Se si usurano: il motore ronza e poi il rotore tocca lo statore."
   ],
   "housing": [
    "Alloggiamento",
    "Le alette dissipano il calore all'aria.",
    "Se è coperto di sporco: il motore si surriscalda a carico normale."
   ],
   "cover": [
    "Copertura anteriore",
    "Contiene il cuscinetto anteriore e chiude le bobine.",
    "Se è allentata: il rotore gira fuori asse."
   ]
  },
  "tries": [
   [
    "Trova la velocità massima",
    "Imposta 3.500 rpm. I magneti in rotazione generano una tensione superiore a quella di alimentazione e la coppia scompare."
   ],
   [
    "Diminuisci gli avvolgimenti",
    "Sei spire invece di dodici: il motore supera i 5.000 rpm, ma fornisce metà della coppia per ampere."
   ],
   [
    "Sovraccaricalo",
    "Una corrente tripla fornisce una coppia tripla e quasi nove volte il calore nel rame."
   ],
   [
    "Dimezza la tensione",
    "A 24 V il motore ha la stessa forza, ma la velocità massima è dimezzata."
   ]
  ],
  "modelText": [
   "Corrente, frequenza e ordine delle bobine sono precisi per un azionamento ideale che mantiene la corrente in fase con il rotore.",
   "La coppia deriva dal campo nel traferro (0,85 T), dalla lunghezza del filo e dal fattore di avvolgimento: 0,866 con 8 magneti, 0,933 con 10 e 14.",
   "La perdita nel rame deriva dalla resistenza del filo quando è caldo. Le perdite nel ferro e la temperatura sono stime: 0,9 °C per watt, dopo un lungo funzionamento.",
   "Non sono considerate le pulsazioni di coppia, l'indebolimento dei magneti per il calore e il funzionamento sopra la velocità massima con indebolimento del campo."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Meccanismi",
  "practice": "Esercitati",
  "workshop": "Officina degli ingranaggi",
  "sheets": "Schede di lavoro",
  "experiments": "Esperimenti",
  "saved": "I miei esperimenti",
  "glossary": "Glossario",
  "method": "Come calcoliamo",
  "pricing": "Piani"
 },
 "cat": {
  "title": "Meccanismi in 3D: motore, ingranaggi, freno, pompa, motore elettrico",
  "description": "Modelli 3D funzionanti di sei meccanismi e un elenco di tutte le loro parti. Apri uno qualsiasi nel laboratorio, smontalo e cambiane le dimensioni.",
  "lead": "Ognuno è funzionante, smontabile e modificabile.",
  "find": "Trova un meccanismo o una parte",
  "parts": "Tutte le parti",
  "none": "Nessun risultato trovato. Prova con un'altra parola.",
  "more": "Descrizione"
 },
 "exp": {
  "title": "Esperimenti con i meccanismi",
  "description": "Esperimenti pronti all'uso: metti una ruota sul ghiaccio, surriscalda un freno, usura una pompa, rompi un motore. Ognuno si apre nel laboratorio già configurato.",
  "lead": "Un clic configura tutto. Poi cambia ciò che preferisci."
 },
 "prac": {
  "title": "Pratica: conosci i componenti?",
  "description": "Dieci domande rapide sui componenti di motore, cambio, differenziale, freno, pompa e motore elettrico. Le risposte vengono controllate subito.",
  "lead": "Dieci domande. Identifica un componente dalla sua immagine o dalla sua funzione.",
  "start": "Inizia",
  "which": "Cos'è questo componente?",
  "does": "Quale componente svolge questa funzione?",
  "right": "Corretto",
  "wrong": "No, questo è: {x}",
  "next": "Avanti",
  "of": "Domanda {a} di {b}",
  "score": "{a} di {b}",
  "again": "Riprova",
  "best": "Miglior risultato: {a} di {b}",
  "review": "Da rivedere",
  "all": "Tutti i meccanismi"
 },
 "saved": {
  "title": "I miei esperimenti",
  "description": "Esperimenti salvati nel laboratorio.",
  "lead": "Sono salvati solo in questo browser. Per aprirli altrove, copia il link.",
  "empty": "Ancora vuoto. Modifica qualcosa nel laboratorio e premi Salva.",
  "open": "Apri",
  "copy": "Copia link"
 },
 "gl": {
  "title": "Glossario dei meccanismi",
  "description": "Brevi spiegazioni dei termini usati nei modelli: coppia, rapporto di trasmissione, modulo, rapporto di compressione, fading dei freni, cilindrata e altri.",
  "lead": "Ogni termine è spiegato in una o due frasi.",
  "terms": [
   [
    "Gioco tra i denti",
    "Il piccolo spazio tra i denti in presa. Senza di esso, gli ingranaggi si bloccano con il calore."
   ],
   [
    "Fading dei freni",
    "Perdita della forza frenante quando le pastiglie diventano troppo calde."
   ],
   [
    "Cavitazione",
    "Bolle che si formano dove la pressione del liquido scende troppo. Quando implodono, scavano il metallo."
   ],
   [
    "Rapporto di compressione",
    "Quante volte il volume sopra il pistone si riduce dal punto più basso a quello più alto."
   ],
   [
    "Rapporto di contatto",
    "Quante coppie di denti lavorano mediamente insieme. Deve essere superiore a uno, altrimenti la trasmissione è a scatti."
   ],
   [
    "Cilindrata",
    "Il volume che una pompa o un motore spostano in un ciclo completo."
   ],
   [
    "Efficienza",
    "La quota di energia immessa che diventa lavoro utile."
   ],
   [
    "Coefficiente di attrito",
    "Quanto è grande l'attrito rispetto alla forza che preme due superfici l'una contro l'altra."
   ],
   [
    "Rapporto di trasmissione",
    "Quante volte l'ingresso ruota per una rotazione dell'uscita."
   ],
   [
    "Evolvente",
    "La curva del dente di un ingranaggio. Gli ingranaggi con questo profilo ruotano regolarmente anche se i centri sono leggermente distanti."
   ],
   [
    "Modulo",
    "La dimensione del dente: diametro primitivo diviso per il numero di denti. Gli ingranaggi si accoppiano solo se i moduli sono uguali."
   ],
   [
    "Cerchio primitivo",
    "Il cerchio immaginario su cui due ingranaggi rotolano senza slittare."
   ],
   [
    "Potenza",
    "Lavoro svolto al secondo. In rotazione è la coppia moltiplicata per la velocità."
   ],
   [
    "Angolo di pressione",
    "L'angolo con cui un dente spinge l'altro. Solitamente 20 gradi."
   ],
   [
    "Corsa",
    "Il percorso del pistone da un'estremità all'altra."
   ],
   [
    "Coppia",
    "Forza di rotazione: la forza moltiplicata per la lunghezza della leva."
   ],
   [
    "Sottosquadro",
    "Un assottigliamento della radice del dente su ingranaggi con pochi denti. L'utensile da taglio lo rimuove."
   ],
   [
    "Viscosità",
    "Quanto è denso un liquido. L'olio caldo è più fluido dell'olio freddo."
   ]
  ]
 },
 "meth": {
  "title": "Come calcola Mechanica",
  "description": "Cosa è esatto nei nostri modelli, cosa è semplificato e cosa viene escluso, per ogni meccanismo.",
  "lead": "Ogni numero ha una delle tre etichette. Di seguito è spiegato cosa rappresentano."
 },
 "ws": {
  "title": "Generatore di ingranaggi: file STL, DXF e SVG",
  "description": "Progetta una coppia di ingranaggi, una corona o un gruppo planetario, osservane l'ingranamento e scarica i file per stampa 3D, taglio laser o CAD.",
  "h1": "Officina ingranaggi",
  "lead": "Imposta le dimensioni, osserva l'ingranamento e scarica i file per stampante 3D, laser o CAD.",
  "kinds": [
   "Due ingranaggi",
   "Ingranaggio in una corona",
   "Gruppo planetario"
  ],
  "k": {
   "m": "Modulo, mm",
   "z1": "Denti, primo ingranaggio",
   "z2": "Denti, secondo ingranaggio",
   "zs": "Denti, ruota solare",
   "zp": "Denti, satellite",
   "zr": "Denti, corona",
   "n": "Numero di satelliti",
   "angle": "Angolo di pressione",
   "width": "Spessore, mm",
   "shape": "Foro per l'albero",
   "hole": "Dimensione foro, mm",
   "play": "Gioco denti per stampa, mm"
  },
  "shapes": [
   "Tondo",
   "A forma di D",
   "Esagono"
  ],
  "r": {
   "ratio": "Rapporto di trasmissione",
   "a": "Distanza tra gli alberi, mm",
   "d1": "Diametro esterno, primo, mm",
   "d2": "Diametro esterno, secondo, mm",
   "rim": "Diametro esterno della corona, mm",
   "contact": "Denti in contatto",
   "zr": "Denti sulla corona"
  },
  "bad": {
   "hole": "Il foro è troppo grande: raggiunge i denti.",
   "clash": "La corona deve avere almeno dieci denti in più rispetto all'ingranaggio interno.",
   "fit": "Questo set non può essere assemblato: la somma dei denti della ruota solare e della corona deve essere divisibile per il numero di satelliti.",
   "touch": "I satelliti si toccano tra loro. Usane meno o usa una ruota solare più grande.",
   "thin": "Pochi denti: la radice è assottigliata come con un utensile reale. L'ingranaggio funziona, ma è più debole.",
   "point": "I denti diventerebbero appuntiti, quindi sono fatti un po' più corti."
  },
  "files": "File",
  "svgT": "contorno per disegno e laser",
  "dxfT": "contorno per CAD e laser",
  "stlT": "solido per stampa 3D",
  "run": "Ruota",
  "stop": "Stop",
  "link": "Copia link",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Stampa",
    "Lasciare un gioco tra i denti di 0,1–0,2 mm. Se gli ingranaggi si bloccano, aumentare leggermente il gioco."
   ],
   [
    "Forma esatta",
    "I denti sono vere evolventi con il fondo lasciato da una fresa a profilo rettilineo. Le unità sono in millimetri."
   ],
   [
    "Resistenza",
    "Questo strumento non verifica se un ingranaggio può sopportare il carico."
   ]
  ]
 },
 "sh": {
  "title": "Esercizi di fisica sulle macchine con soluzioni",
  "description": "Crea fogli di esercizi su motori, ingranaggi, freni, pompe e motori elettrici. Ogni studente riceve numeri diversi e le soluzioni sono già pronte.",
  "h1": "Esercizi",
  "lead": "Stessi problemi, numeri diversi per ogni studente. Le risposte sono su una pagina separata.",
  "topics": "Argomenti",
  "count": "Problemi",
  "variants": "Varianti",
  "make": "Nuovi numeri",
  "print": "Stampa o salva in PDF",
  "answers": "Risposte",
  "variant": "Variante {n}",
  "name": "Nome",
  "cls": "Classe",
  "key": "Con soluzioni",
  "link": "Copia link",
  "pick": "Scegli almeno un argomento.",
  "q": {
   "swept": [
    "Un cilindro ha un alesaggio di {b} mm e una corsa di {s} mm. Qual è il volume spostato dal pistone?",
    "cm³"
   ],
   "ratio": [
    "Il pistone sposta {v} cm³, mentre sopra di esso rimangono {c} cm³ al punto morto superiore. Calcola il rapporto di compressione.",
    ""
   ],
   "piston": [
    "La corsa è di {s} mm e l'albero ruota a {n} rpm. Calcola la velocità media del pistone.",
    "m/s"
   ],
   "sun": [
    "Un ingranaggio planetario ha {s} denti sulla ruota solare e {r} sulla corona. La corona è bloccata e la ruota solare è l'elemento motore. Di quanto è inferiore la velocità del portasatelliti?",
    ""
   ],
   "planet": [
    "La ruota solare ha {s} denti e la corona {r}. Quanti denti ha ogni satellite?",
    ""
   ],
   "outer": [
    "Un'auto curva con un raggio di {r} m. La carreggiata è di 1,5 m e le ruote girano a una media di {n} rpm. A quale velocità gira la ruota esterna?",
    "rpm"
   ],
   "clamp": [
    "La pressione del freno è di {p} bar e il pistone ha un diametro di {d} mm. Con quale forza preme la pastiglia?",
    "kN"
   ],
   "heat": [
    "Un'auto di {m} kg si ferma da {v} km/h. Quanto calore assorbono i freni?",
    "kJ"
   ],
   "stop": [
    "Un'auto viaggia a {v} km/h e decelera di {a} m/s². Calcola la distanza di arresto.",
    "m"
   ],
   "flow": [
    "Una pompa sposta {v} cm³ per giro a {n} rpm. Il suo rendimento volumetrico è del {e} %. Calcola la portata.",
    "l/min"
   ],
   "hydro": [
    "Una pompa eroga {q} l/min a {p} bar. Calcola la potenza del flusso.",
    "kW"
   ],
   "hertz": [
    "Un motore ha {m} magneti e ruota a {n} rpm. Calcola la frequenza della corrente.",
    "Hz"
   ],
   "shaft": [
    "Un motore eroga {t} N·m a {n} rpm. Calcola la sua potenza.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Acquisti e rimborsi",
  "seller": "Venditore",
  "title": "Piani",
  "description": "Il laboratorio è gratuito. Un piano a pagamento aggiunge file di ingranaggi per la stampa 3D e CAD, schede didattiche per l'intera classe e immagini e video ad alta risoluzione dei modelli.",
  "lead": "Il laboratorio, la pratica e il glossario sono gratuiti per tutti e lo rimarranno.",
  "free": "Gratis",
  "pro": "Workshop",
  "now": "I pagamenti non sono ancora attivi. Fino ad allora, tutti gli strumenti qui sotto sono gratuiti.",
  "rows": [
   [
    "Tutti i meccanismi e gli esperimenti",
    1,
    1
   ],
   [
    "Progettazione ingranaggi e contorno SVG",
    1,
    1
   ],
   [
    "File STL e DXF",
    0,
    1
   ],
   [
    "Schede didattiche, una variante",
    1,
    1
   ],
   [
    "Schede didattiche, fino a 30 varianti con soluzioni",
    0,
    1
   ],
   [
    "Immagini fino a 1600 px",
    1,
    1
   ],
   [
    "Immagini 4K senza sfondo e video",
    0,
    1
   ],
   [
    "Uso di immagini e file in lavori a pagamento",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Un mese",
   "year": "Un anno",
   "school": "Scuola, un anno"
  },
  "planT": {
   "month": "una persona",
   "year": "una persona",
   "school": "tutti i docenti di una scuola"
  },
  "ways": {
   "card": "Carta, PayPal, Apple Pay",
   "kz": "Carta emessa in Kazakistan",
   "crypto": "Criptovaluta"
  },
  "pay": "Come pagare",
  "have": "Ho una chiave",
  "keyL": "Chiave di accesso",
  "use": "Applica chiave",
  "bad": "Questa chiave non funziona. Controlla di averla copiata interamente.",
  "ok": "Il Workshop è aperto fino al {d}.",
  "wait": "In attesa della conferma del pagamento. Questa pagina si aggiornerà automaticamente.",
  "save": "Salva questa chiave. Ti permetterà di usare gli strumenti sui tuoi altri dispositivi.",
  "once": "Pagamento unico, senza rinnovo automatico.",
  "back": "Se uno strumento non è di tuo gradimento, scrivici entro 14 giorni e ti rimborseremo il denaro.",
  "need": "Questo richiede il piano Workshop.",
  "yes": "sì",
  "no": "no"
 },
 "media": {
  "pic": "Immagine",
  "pic4": "Immagine 4K",
  "vid": "Video",
  "rec": "Registrazione in corso…",
  "no3d": "Avvia prima il 3D",
  "noVid": "Questo browser non può registrare video"
 },
 "site": {
  "tagline": "Vista trasparente della macchina",
  "skip": "Salta al contenuto",
  "home": "Laboratorio",
  "lang": "Lingua",
  "foot": "Modelli funzionanti di meccanismi reali. Cambia una dimensione e osserva come reagisce la macchina.",
  "pages": {
   "about": "Informazioni",
   "privacy": "Privacy",
   "terms": "Termini",
   "contact": "Contatti"
  }
 },
 "home": {
  "title": "Mechanica: un motore in funzione che puoi vedere in trasparenza e modificare",
  "description": "Guarda l'interno di un motore in funzione in 3D. Nascondi o isola i componenti, cambia compressione, corsa o tempi di distribuzione e osserva la risposta di pressione, potenza e giochi.",
  "open": "Tutto su questo motore",
  "next": "Un altro meccanismo"
 },
 "ui": {
  "play": "Avvia",
  "pause": "Pausa",
  "step": "Passo 1°",
  "speedL": "Velocità",
  "casing": "Involucro",
  "solid": "Intero",
  "glass": "Trasparente",
  "cutaway": "Sezione",
  "open": "Smonta",
  "spread": "Distanza tra le parti",
  "reset": "Reset",
  "zin": "Ingrandisci",
  "zout": "Rimpicciolisci",
  "full": "Schermo intero",
  "names": "Etichette",
  "close": "Chiudi",
  "find": "Trova un componente",
  "none": "Componente non trovato",
  "only": "Solo questo",
  "all": "Tutti i componenti",
  "hide": "Nascondi",
  "show": "Mostra",
  "part": "Componente",
  "list": "Componenti",
  "exp": "Cosa succede se…",
  "pick": "Scegli un componente dall'elenco o cliccalo sul modello.",
  "save": "Salva",
  "share": "Copia link",
  "csv": "Scarica CSV",
  "saved": "Salvato in questo browser",
  "noStore": "Il browser non consente il salvataggio",
  "copied": "Link copiato",
  "copy": "Copia il link",
  "del": "Elimina",
  "mine": "Esperimenti salvati",
  "base": "Versione originale",
  "was": "era",
  "tick": "Le marcature blu indicano la versione originale.",
  "start3d": "Avvia 3D",
  "load3d": "Caricamento del modello",
  "fail3d": "Il modello non è stato caricato. Controlla la connessione e riprova.",
  "retry": "Riprova",
  "marks": [
   "esatto",
   "semplificato",
   "per scopo illustrativo"
  ],
  "marksH": "Origine dei dati",
  "marksT": [
   "geometria del meccanismo",
   "modello didattico con formule pubblicate",
   "colore e bagliore, non calcolati"
  ],
  "res": "Risultato",
  "lab": "Apri nel laboratorio",
  "partsH": "Composizione",
  "how": "Cosa provare",
  "model": "Precisione del modello",
  "noGl": "Il browser non può visualizzare il 3D qui. I calcoli e la descrizione di ogni parte funzionano comunque."
 },
 "eng": {
  "short": "Motore",
  "lines": [
   "Pressione",
   "Valvola di aspirazione",
   "Valvola di scarico"
  ],
  "turn": "Angolo albero motore",
  "name": "Motore a benzina a quattro tempi",
  "title": "Come funziona un motore a quattro tempi: modello 3D interattivo",
  "description": "Avvia, seziona e smonta un motore a benzina a quattro tempi in 3D. Modifica corsa, compressione, farfalla e tempi di distribuzione per vedere potenza, pressione e gioco valvole.",
  "lead": "Un cilindro, due valvole, 720 gradi di rotazione dell'albero motore. Tutto ciò che appare sullo schermo si muove secondo lo stesso calcolo.",
  "strokes": [
   [
    "Aspirazione",
    "Il pistone scende e la valvola di aspirazione aperta permette l'ingresso della miscela aria-carburante."
   ],
   [
    "Compressione",
    "Entrambe le valvole sono chiuse. Il pistone comprime la miscela, che si riscalda."
   ],
   [
    "Espansione",
    "La candela accende la miscela. La pressione spinge il pistone verso il basso: l'unico tempo che produce lavoro."
   ],
   [
    "Scarico",
    "La valvola di scarico si apre e il pistone che sale espelle i gas combusti."
   ]
  ],
  "groups": [
   [
    "Gruppo pistone",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Distribuzione",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Basamento e accensione",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diametro",
  "strokeN": "Corsa",
  "pNow": "Pressione",
  "mps": "Velocità media",
  "k": {
   "stroke": "Corsa del pistone",
   "cr": "Rapporto di compressione",
   "throttle": "Carico (farfalla)",
   "rpm": "Regime motore",
   "timing": "Errore anticipo/ritardo distribuzione"
  },
  "r": {
   "power": "Potenza, kW",
   "torque": "Coppia, N·m",
   "eff": "Efficienza, %",
   "ve": "Riempimento aria, %",
   "peak": "Picco di pressione, bar",
   "piston": "Corona del pistone, °C",
   "exhaust": "Scarico, °C",
   "retard": "Ritardo accensione, °",
   "clear": "Distanza valvola-pistone, mm",
   "cc": "Cilindrata, cm³"
  },
  "shareH": "Dove va l'energia del carburante",
  "energy": {
   "work": "Lavoro",
   "friction": "Attrito",
   "heat": "Raffreddamento",
   "exhaust": "Scarico"
  },
  "best": "fino a {v} a {n}",
  "tPis": "Temperatura della corona",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "La valvola colpisce il pistone. Con questa distribuzione, un motore reale verrebbe distrutto.",
   "stall": "Il motore si spegne: il lavoro dei gas è inferiore a quello richiesto da attrito e pompaggio.",
   "knock": "Detonazione: l'accensione è già ritardata al limite, ma la benzina a 95 ottani esplode comunque spontaneamente.",
   "speed": "La velocità media del pistone è superiore a 20 m/s, tipica dei motori da corsa."
  },
  "strokesH": "Quattro tempi",
  "parts": {
   "piston": [
    "Pistone",
    "Riceve la pressione dei gas e la trasmette alla biella. I segmenti la sigillano contro la parete del cilindro.",
    "Se si guasta: segmenti usurati lasciano passare gas e olio, la potenza cala e lo scarico fuma."
   ],
   "rod": [
    "Biella",
    "Collega il pistone all'albero motore e trasforma il moto rettilineo in rotatorio.",
    "Se si guasta: una biella rotta solitamente fora il basamento."
   ],
   "crankshaft": [
    "Albero motore",
    "Trasforma le spinte del pistone in coppia. I contrappesi bilanciano le masse in movimento.",
    "Se si guasta: cuscinetti usurati battono, poi l'albero si grippa."
   ],
   "flywheel": [
    "Volano",
    "Accumula l'energia della fase utile e sostiene il motore durante gli altri tre tempi.",
    "Senza di esso: un motore monocilindrico si spegnerebbe a bassi giri."
   ],
   "camshafts": [
    "Alberi a camme",
    "I lobi aprono le valvole. Ruotano alla metà della velocità dell'albero motore, quindi ogni valvola si apre una volta ogni due giri.",
    "Se si guasta: un lobo usurato apre meno la valvola e il cilindro respira male."
   ],
   "valves": [
    "Valvole e molle",
    "Fanno entrare la miscela e uscire i gas combusti. Le molle le chiudono e le tengono in sede sulla camma.",
    "Se si guasta: una valvola che perde compromette la compressione; una bruciata va sostituita."
   ],
   "timing": [
    "Cinghia di distribuzione",
    "Sincronizza gli alberi a camme con l'albero motore con un rapporto di due a uno.",
    "Se si guasta: le valvole si fermano mentre il pistone continua a muoversi, e in molti motori collidono."
   ],
   "plug": [
    "Candela",
    "Accende la miscela poco prima che il pistone raggiunga il punto morto superiore.",
    "Se si guasta: il cilindro ha mancate accensioni e il carburante incombusto finisce nello scarico."
   ],
   "head": [
    "Testata",
    "Chiude il cilindro dall'alto e ospita condotti, valvole e candela.",
    "Se si guasta: una testata deformata fa perdere gas o liquido di raffreddamento attraverso la guarnizione."
   ],
   "block": [
    "Blocco cilindri",
    "Guida il pistone. Il liquido di raffreddamento scorre nella camicia blu attorno al cilindro.",
    "Se fallisce: senza liquido di raffreddamento il pistone si espande e graffia la parete."
   ],
   "crankcase": [
    "Basamento",
    "Contiene le bronzine dell'albero motore e l'olio.",
    "Se fallisce: con poco olio le bronzine si distruggono per prime."
   ]
  },
  "tries": [
   [
    "Fai urtare la valvola contro il pistone",
    "Aumenta la compressione a 13 e sposta l'errore di fase della camma a −60°. Il gioco scende a zero, come accade quando salta la cinghia di distribuzione. Il motore fatica molto a tirare."
   ],
   [
    "Scambia la corsa con la velocità",
    "Una corsa più lunga aumenta la coppia ai bassi giri. A 7000 rpm il cilindro non ha tempo di riempirsi, l'attrito aumenta e la potenza cala."
   ],
   [
    "Chiudi la farfalla",
    "Osserva il calo dell'efficienza. Il motore consuma lavoro solo per aspirare aria attraverso la farfalla chiusa; ecco perché i motori a benzina sono assetati a basso carico."
   ],
   [
    "Provoca la detonazione",
    "Compressione 13, farfalla completamente aperta, bassi giri. L'accensione viene ritardata sempre di più per salvare il motore, ma con benzina a 95 ottani non è più sufficiente."
   ]
  ],
  "modelText": [
   "Il movimento è esatto: pistone, biella, valvole e camme seguono la geometria reale di un meccanismo biella-manovella e di seguaci piatti.",
   "Pressione e temperatura sono calcolate passo dopo passo rispetto all'angolo di manovella. L'aria passa attraverso la farfalla e le valvole aperte, la miscela impiega tempo a bruciare, parte del calore va sulle pareti e l'attrito sottrae parte del lavoro. Le formule sono note: scambio termico secondo Woschni (1967), attrito secondo Chen e Flynn (1965), detonazione secondo Douaud e Eyzat (1978) per benzina a 95 ottani.",
   "Abbiamo verificato il modello rispetto all'Opel C20NE: stessi 86 × 86 mm, compressione 9.2, potenza nominale 170 N·m e 85 kW, ovvero 42.5 N·m e 21 kW per cilindro. Il modello con queste dimensioni eroga fino a 39 N·m e 14 kW. La coppia è simile. Ad alti giri il modello è meno potente perché le valvole sono più piccole e non tiene conto delle onde d'aria nel condotto di aspirazione.",
   "L'arricchimento della miscela, l'avviamento a freddo e l'usura sono esclusi. Temperature e potenza sono approssimative. Non usare questi dati per progettare o riparare un motore."
  ]
 },
 "planetary": {
  "short": "Riduttore",
  "lines": [
   "Ingresso",
   "Uscita"
  ],
  "turn": "Angolo dell'albero di ingresso",
  "name": "Riduttore epicicloidale",
  "title": "Come funziona un riduttore epicicloidale: modello 3D interattivo",
  "description": "Blocca la corona, il portasatelliti o la ruota solare e osserva come lo stesso ingranaggio rallenta o gira al contrario. Cambia il numero di denti e di satelliti e leggi coppia e carico sui denti.",
  "lead": "Gli stessi ingranaggi offrono tre rapporti diversi. Tutto dipende da quale parte blocchi: cambi automatici, avvitatori a batteria e turbine eoliche funzionano tutti così.",
  "strokes": [
   [
    "Corona bloccata",
    "Ingresso sulla ruota solare, uscita sul portasatelliti. Riduzione massima, rotazione nello stesso verso."
   ],
   [
    "Portasatelliti bloccato",
    "Ingresso sulla ruota solare, uscita sulla corona. I satelliti ruotano sul posto e la corona gira in senso inverso: questa è la retromarcia."
   ],
   [
    "Ruota solare bloccata",
    "Ingresso sulla corona, uscita sul portasatelliti. Una leggera riduzione, rotazione nello stesso verso."
   ]
  ],
  "groups": [
   [
    "Ingranaggi",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Portasatelliti",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Involucro",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Denti",
  "dia": "Diametro primitivo",
  "spin": "Rotazione sull'asse",
  "force": "Forza sui denti",
  "k": {
   "zs": "Denti della ruota solare",
   "n": "Satelliti",
   "torque": "Coppia in ingresso",
   "rpm": "Velocità in ingresso"
  },
  "r": {
   "out": "Coppia in uscita, N·m",
   "stress": "Pressione sul dente, MPa",
   "ratio": "Rapporto di trasmissione",
   "rpmOut": "Velocità in uscita, rpm",
   "eff": "Efficienza denti, %",
   "loss": "Calore da attrito, W",
   "safety": "Coefficiente di sicurezza del dente",
   "hold": "Blocco tiene, N·m",
   "top": "Forza sul satellite più sollecitato, N",
   "planet": "Velocità satellite, rpm",
   "zp": "Denti del satellite",
   "gap": "Spazio tra i satelliti, mm"
  },
  "shareH": "Flusso di potenza",
  "energy": {
   "useful": "Verso l'uscita",
   "sun": "Attrito sulla ruota solare",
   "ring": "Attrito sulla corona"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Impossibile assemblare: la somma dei denti di ruota solare e corona deve essere divisibile per il numero di satelliti. I satelliti rossi non ingranano con la corona.",
   "touch": "Impossibile assemblare: i satelliti si toccano tra loro. Usare meno satelliti o una ruota solare più grande.",
   "over": "Sovraccarico: la pressione è superiore al limite per l'acciaio temprato. I denti inizieranno a subire pitting.",
   "near": "Vicino al limite: meno del 20 % di riserva."
  },
  "locked": "Gli ingranaggi sono bloccati e non ruotano",
  "strokesH": "Tre trasmissioni in una",
  "ringT": "Denti della corona",
  "module": "Modulo del dente",
  "range": "Riduzione",
  "parts": {
   "sun": [
    "Ruota solare",
    "Si trova al centro e tocca tutti i satelliti contemporaneamente, così la forza si divide tra essi.",
    "In caso di guasto: i suoi denti lavorano più degli altri e solitamente subiscono pitting per primi."
   ],
   "planets": [
    "Satelliti",
    "Ruotano tra la ruota solare e la corona. Ogni satellite ruota sul proprio perno e percorre la ruota solare insieme al portasatelliti.",
    "In caso di guasto: un dente rotto cade nel prossimo ingranamento e blocca il riduttore."
   ],
   "ring": [
    "Corona",
    "I suoi denti sono interni. I satelliti spingono contro di essa quando azionano il portasatelliti.",
    "Se il blocco slitta: la corona gira liberamente e la coppia in uscita scompare."
   ],
   "carrier": [
    "Portasatelliti",
    "Mantiene i perni dei satelliti equidistanti e trasmette il loro moto a un unico albero.",
    "In caso di guasto: un perno piegato inclina il satellite e tutto il carico grava sul bordo del dente."
   ],
   "bearings": [
    "Cuscinetti a rullini",
    "Ogni satellite ruota su sottili rulli attorno al proprio perno. Due ingranamenti premono sul cuscinetto contemporaneamente.",
    "Se uno fallisce: senza olio i rulli si surriscaldano, il satellite sibila e si grippa."
   ],
   "housing": [
    "Alloggiamento",
    "Mantiene gli alberi sullo stesso asse, contiene l'olio e riceve l'azione dello stop.",
    "Se fallisce: con i bulloni allentati l'intero alloggiamento ruota insieme alla coppia."
   ],
   "cover": [
    "Coperchio anteriore",
    "Chiude gli ingranaggi e sostiene il cuscinetto dell'albero di ingresso.",
    "Se fallisce: l'olio fuoriesce attraverso la tenuta usurata."
   ],
   "lock": [
    "Stop",
    "Blocca uno dei tre componenti. In un cambio automatico questo compito è svolto da freni e frizioni.",
    "Senza di esso: tutto gira a vuoto e l'uscita non trasmette moto."
   ]
  },
  "tries": [
   [
    "Assembla l'impossibile",
    "Prendi una ruota solare con 26 denti e tre satelliti. 26 + 84 = 110 non è divisibile per tre, e i satelliti non si adattano alla corona."
   ],
   [
    "Inserisci la retromarcia",
    "Blocca il portasatelliti. Gli ingranaggi sono gli stessi, eppure l'uscita gira in direzione opposta, 3,5 volte più lentamente dell'ingresso."
   ],
   [
    "Raddoppia i satelliti",
    "Sei satelliti invece di tre non raddoppiano la resistenza: gli ingranaggi non sono mai perfetti e quello più sollecitato sopporta il 44 % in più rispetto alla media. Confronta con tre satelliti sulla stessa ruota solare."
   ],
   [
    "Sovraccarica i denti",
    "Aumenta la coppia in ingresso a 170 N·m. Il coefficiente di sicurezza scende sotto l'unità. Una ruota solare più grande lo riporta sopra, ma il rapporto di riduzione diminuisce."
   ]
  ],
  "modelText": [
   "Moto e geometria sono esatti: i denti sono evolventi puri, modulo 1,5 mm, angolo di pressione 20°. Tutte le velocità derivano dal numero di denti. Anche il controllo dell'assemblaggio è esatto.",
   "L'attrito dei denti usa il fattore di perdita di Ohlendorf (1958) e la formula di attrito di Schlenk (1994). La pressione sul dente segue Hertz, e il limite di 1240 MPa è il valore AGMA per l'acciaio cementato e temprato. La ripartizione non uniforme tra i satelliti è 1,10 per tre, 1,25 per quattro, 1,35 per cinque e 1,44 per sei, come in IEC 61400-4.",
   "Per confronto, Neugart indica un'efficienza del 97–98 % per i suoi riduttori epicicloidali a singolo stadio. Questo modello fornisce circa il 99 % perché calcola solo l'attrito dei denti. Tenute, cuscinetti e l'agitazione dell'olio assorbono il resto.",
   "Rottura dei denti alla base, urti, usura e riscaldamento dell'olio sono esclusi. Non usare questi numeri per progettare un riduttore."
  ]
 },
 "pagesText": {
  "about": [
   "Informazioni su Mechanica",
   "Mechanica è una collezione di meccanismi che funzionano nel browser. Ogni modello è costruito sulle proprie dimensioni: se ne cambi una, la forma, il moto e i numeri cambiano insieme.",
   "Ogni modello specifica cosa calcola esattamente e cosa semplifica.",
   "Mechanica fa parte di Disserio."
  ],
  "privacy": [
   "Privacy",
   "I modelli girano nel tuo browser. Le impostazioni scelte e gli esperimenti salvati rimangono sul tuo dispositivo e non ci vengono inviati.",
   "Non è richiesto alcun account.",
   "Alcune pagine di riferimento mostrano annunci di Google. Google può utilizzare i cookie per mostrare, misurare e personalizzare gli annunci. È possibile bloccare o eliminare i cookie nel browser e disattivare la personalizzazione degli annunci su adssettings.google.com."
  ],
  "terms": [
   "Termini",
   "I modelli sono a scopo didattico. Non utilizzarli per progettare, riparare o certificare macchinari.",
   "È possibile linkare qualsiasi pagina e mostrare i modelli in classe."
  ],
  "contact": [
   "Contatti",
   "Hai trovato un errore in un meccanismo o vuoi suggerirne uno nuovo? Scrivi a info@soavtor.org."
  ]
 },
 "nf": [
  "Manca questo componente",
  "Pagina non trovata. In questo motore manca il pistone, quindi non andrà da nessuna parte.",
  "Al laboratorio"
 ]
};
