// Croatian. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferencijal",
  "lines": [
   "Lijeći kotač",
   "Desni kotač"
  ],
  "turn": "Kut kardanskog vratila",
  "name": "Diferencijal",
  "title": "Kako radi diferencijal: interaktivni 3D model",
  "description": "Prođite kroz zavoj, postavite jedan kotač na led i zaključajte diferencijal. Pratite kako se mijenjaju brzina, zakretni moment i vuča svakog kotača.",
  "lead": "U zavoju vanjski kotač prelazi duži put od unutarnjeg. Diferencijal im omogućuje okretanje različitim brzinama, a da pritom i dalje pokreće oba.",
  "strokes": [
   [
    "Slobodan",
    "Kotači se mogu okretati različitim brzinama, ali oba uvijek primaju isti zakretni moment."
   ],
   [
    "Zaključan",
    "Oba kotača se okretaju kao jedan. Kotač s trenjem može preuzeti gotovo sav zakretni moment."
   ]
  ],
  "groups": [
   [
    "Glavni prijenos",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Diferencijal",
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
  "zc": "Zubi",
  "spin": "Okretaji",
  "leftW": "Lijeći kotač",
  "rightW": "Desni kotač",
  "final": "Prijenosni omjer glavnog prijenosa",
  "track": "Razmak između kotača",
  "k": {
   "turn": "Radijus okretanja",
   "left": "Trenje, lijevi kotač",
   "right": "Trenje, desni kotač",
   "torque": "Zakretni moment na vratilu",
   "speed": "Brzina automobila",
   "lock": "Diferencijal"
  },
  "r": {
   "pull": "Vuča mosta, N",
   "tr": "Zakretni moment, desni kotač, N·m",
   "tl": "Zakretni moment, lijevi kotač, N·m",
   "nl": "Lijeći kotač, ob/min",
   "nr": "Desni kotač, ob/min",
   "cage": "Nosač planeta, ob/min",
   "spider": "Sateliti na osi, ob/min",
   "hill": "Nagib koji auto od 1600 kg može savladati, %",
   "used": "Zakretni moment koji dolazi do ceste, %",
   "scrub": "Zazor između kotača, N·m"
  },
  "shareH": "Koji kotač prima snagu",
  "energy": {
   "left": "Lijevi",
   "right": "Desni"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "ob/min",
   "turns": "okr.",
   "straight": "ravno"
  },
  "warn": {
   "spin": "Jedan kotač proklizava. Drugi ne dobiva više zakretnog momenta od onog koji proklizava, pa auto jedva vuče.",
   "both": "Oba kotača proklizavaju: postoji veći zakretni moment nego što cesta može izdržati.",
   "wind": "Zaključano u zavoju: kotači se ne mogu okretati različitim brzinama, pa gume proklizavaju, a most se uvija."
  },
  "strokesH": "Slobodan i zaključan",
  "parts": {
   "pinion": [
    "Pogonna zupčanica",
    "Prenosi okretanje kardanskog vratila u most i okreće ga za 90°.",
    "Ako otkaže: istrošena zupčanica cvili pod opterećenjem, a zatim gubi zube."
   ],
   "crown": [
    "Pogonna zupčanica",
    "Ima gotovo četiri puta više zubi od pogonne zupčanice, pa se okreće sporije i s većim momentom.",
    "Ako otkaže: most kuca jednom u krugu i dolazi do gubitka pogona."
   ],
   "cage": [
    "Nosač",
    "Vijčano je pričvršćen za pogonnu zupčanicu i pokreće satelite zajedno s njom.",
    "Ako otkaže: zupčanici gube koaksijalnost i lomljaju se."
   ],
   "spiders": [
    "Sateliti",
    "Na ravnoj cesti se ne okreću na svojoj osi. U zavoju se kotrljaju, usporavajući jedan kotač i ubrzavajući drugi.",
    "Ako otkažu: nakon dugog proklizavanja bez dovoljno ulja, zaglave na osi."
   ],
   "sides": [
    "Bočna zupčasta ulječka",
    "Jedna za svaki kotač. Oba dodiruju iste male satelitske zupčanike, pa oba primaju isti zakretni moment.",
    "Ako jedan otkaže: nijedan kotač nije pokretan."
   ],
   "shafts": [
    "Poluosovine",
    "Prenose zakretni moment od bočnih zupčastih uljaka do kotača.",
    "Ako se jedan slomi: otvorni diferencijal prestaje pokretati oba kotača."
   ],
   "wheels": [
    "Kotači",
    "Bijele točke pokazuju koliko se svaki kotač okrenuo.",
    "Ako su gume različitih dimenzija: mali zupčanici se stalno okreću i troše se."
   ],
   "housing": [
    "Kućište mosta",
    "Drži zupčanike na mjestu, zadržava ulje i nosi težinu automobila.",
    "Ako otkaže: ulje curi kroz brtve i zupčanici rade na suho."
   ]
  },
  "tries": [
   [
    "Uđite u oštru krivinu",
    "Postavite polumjer na 5 m. Vanjski kotač okreće se 35 % brže od unutarnjeg, a zakretni moment ostaje jednak."
   ],
   [
    "Postavite kotač na led",
    "Smanjite trenje lijevog kotača na 0,05. Desni kotač stoji na suhom cestu, ali sila vuče pada na 400 N."
   ],
   [
    "Zaključajte",
    "Isti led na ravnoj cesti, ali s blokadom. Suhi kotač preuzima zakretni moment i sila se vraća na 1804 N."
   ],
   [
    "Zaključajte u krivini",
    "Sada je blokada štetna: gume moraju proklizavati, a kotači rade jedan protiv drugoga."
   ]
  ],
  "modelText": [
   "Okretaji su točni: proizlaze iz broja zuba, polumjera okretanja i 1,5 m između kotača. Zupčanici su pravi konični zupčanici.",
   "Zakretni moment je pojednostavljen. Otvorni diferencijal ga dijeli ravnomjerno, a limit postavlja kotač s manjim trenjem. Svaki kotač nosi 4000 N i ima polumjer od 0,31 m.",
   "Brzina okretanja proklizavajući kotač prikazana je samo ilustrativno. Trenje u zupčanicima, proklizavanje guma i pomicanje težine u krivini nisu uzeti u obzir. Zakretanje pri blokadi procijenjeno je prema trenju slabijeg guma.",
   "Stvarni diferencijali s ograničenim proklizavanjem rade između ova dva stanja."
  ]
 },
 "brake": {
  "short": "Kočnica",
  "step": "Korak",
  "lines": [
   "Brzina",
   "Temperatura diska"
  ],
  "turn": "Trenutak kočenja",
  "name": "Kočni disk",
  "title": "Kako radi kočni disk: interaktivni 3D model",
  "description": "Zaustavite automobil bilo kojom brzinom i vidite kamo odlazi energija. Mijenjajte tlak, veličinu diska i klipa, ponovite kočenje i promatrajte gubitak snage kočnice zbog topline.",
  "lead": "Kočnica pretvara kretanje u toplinu. Pritisnite papučicu i u nekoliko sekundi disk apsorbira svu energiju koju je motor dao automobilu.",
  "strokes": [
   [
    "Prva trećina",
    "Sada odlazi više od polovice energije, jer energija raste s kvadratom brzine."
   ],
   [
    "Druga trećina",
    "Automobil je sporiji, pa se disk manje grije."
   ],
   [
    "Posljednja trećina",
    "Preostalo je samo oko jedne desetine energije."
   ]
  ],
  "groups": [
   [
    "Okreće se s kotačem",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Steže",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Drži",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Temperatura površine",
  "thick": "Debljina",
  "muN": "Najniže trenje",
  "clampN": "Sila stezanja",
  "press": "Pritisak",
  "mass": "Nalaganje na ovaj kotač",
  "k": {
   "speed": "Brzina",
   "bar": "Pritisak kočnice",
   "disc": "Promjer diska",
   "bore": "Promjer klipa",
   "stops": "Kočenja u nizu"
  },
  "r": {
   "dist": "Zaustavni put, m",
   "peak": "Najtoplija površina, °C",
   "time": "Vrijeme, s",
   "decel": "Prosrednje usporavanje, g",
   "clamp": "Sila stezanja, kN",
   "torque": "Kočni moment, N·m",
   "power": "Snaga na početku, kW",
   "heat": "Toplina po jednom kočenju, kJ",
   "bulk": "Disk nakon kočenja, °C",
   "mu": "Najniže trenje kočnica"
  },
  "shareH": "Kada se energija odvodi",
  "energy": {
   "first": "Prva trećina",
   "second": "Druga trećina",
   "third": "Posljednja trećina"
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
   "never": "Automobil se ne zaustavlja u roku od 90 sekundi.",
   "fade": "Fading: kočnice su previše vruće i imaju slabiji zahvat. Pedala je pritisnuta isto kao prije, ali se zaustavni put povećava.",
   "slip": "Guma je na granici. Veći pritisak neće skratiti zaustavljanje; ovdje bi intervenirao ABS."
  },
  "strokesH": "Jedno kočenje u tri dijela",
  "parts": {
   "disc": [
    "Kočni disk",
    "Okreće se s kotačem i odvodi toplinu. Kanali između dvije polovice diska pumpaju zrak kroz njega.",
    "Ako otkaže: pregrijani disk se iskrivljuje i pedala vibrira."
   ],
   "pads": [
    "Kočnice",
    "Dvije ploče stežu disk s obje strane. Njihovo trenje stvara kočni moment.",
    "Ako se istroše: metal trlja o metal i grize disk."
   ],
   "piston": [
    "Klip",
    "Tekućina ga potiskuje i on pritiska unutarnju kočnu pločicu uz disk.",
    "Ako se zaglavi: pločica stalno trlja i disk se pregrijava."
   ],
   "caliper": [
    "Plivajući kočni sustav",
    "Kada klip pritisne na jedan način, kočnica klizi u drugom smjeru i povlači vanjsku pločicu.",
    "Ako se zaglavi: samo jedna pločica radi i brzo se troši."
   ],
   "bracket": [
    "Nosač i čepovi",
    "Drži kočnicu za poluosovinu i omogućuje joj klizanje na dva čepa.",
    "Ako su čepovi zahrđali: kočnica se ne može centrirati na disku."
   ],
   "line": [
    "Kočnici crijevo",
    "Prenosi pritisak od pedale. Tekućina se gotovo ne stišće, pa sila dolazi odmah.",
    "Ako uđe zrak ili para: pedala propada i kočnica ne grize."
   ],
   "hub": [
    "Glavina",
    "Spaja disk, kotač i ležaj.",
    "Ako se ležaj istroši: kotač bruji, a disk vibrira."
   ]
  },
  "tries": [
   [
    "Udvostručite brzinu",
    "Kočite sa 200 km/h umjesto 100. Zaustavni put je otprilike četiri puta duži: 268 m umjesto 64 m."
   ],
   [
    "Pregrijte kočnice",
    "Deset kočenja u nizu. Disk dostiže 550 °C, a posljednje kočenje je gotovo 50 % duže od prvog."
   ],
   [
    "Pritisnite jače",
    "Pri 120 bar guma dostiže svoj limit. Udaljenost je 41 m, a pri 100 bar je ista."
   ],
   [
    "Postavite veći disk",
    "Istih deset kočenja s diskom od 360 mm. Ima veću masu i duži polimjer: 54 m umjesto 95 m."
   ]
  ],
  "modelText": [
   "Sila stezanja je točna: tlak pomnožen s poljupovršinom klipa. Vanjska kočna pločica pritisnuta je istom silom.",
   "Kočenje se izračunava u malim koracima: brzina, udaljenost i toplina koja odlazi u disk. Jedan kotač nosi 400 kg, košenje gume je 0,95 i sva toplina odlazi u disk.",
   "Košenje pločica je 0,40 do 350 °C, a zatim pada na pola pri 650 °C. Ovo je tipičan oblik, a ne konkretan proizvod. Stvarni materijali se znatno razlikuju.",
   "Disk je od sivog lijevanog kova. Temperatura površine izračunata je po formuli za toplinski tok u tijelu velike debljine, pa je to procjena. Topline točke, brzina zraka i prebacivanje težine prema naprijed nisu uzeti u obzir."
  ]
 },
 "pump": {
  "short": "Pumpa",
  "lines": [
   "Protok",
   "Prosjek"
  ],
  "turn": "Kut zupčanika pogona",
  "name": "Zupčasta pumpa",
  "title": "Kako radi zupčasta pumpa: interaktivni 3D model",
  "description": "Pratite ulje oko zupčanika i saznajte zašto ne teče natrag. Mijenjajte tlak, brzinu, zazor i viskoznost ulja te čitajte protok i učinkovitost.",
  "lead": "Dva zupčanika prenose ulje vanjskom stranom i zatvaraju put natrag tamo gdje se spajaju. Takve pumpe napajaju ulje u motorima, ekskavatorima i presama.",
  "strokes": [
   [
    "Istisnuto",
    "Zub ulazi u zazor i potiskuje ulje na izlaz."
   ],
   [
    "Napunjeno",
    "Zupci se razmaknu, prostor se povećava i ulje ulazi kroz ulaz."
   ],
   [
    "Pomičanje prema gore",
    "Zid zatvara zazor. Ulje putuje zajedno sa zupčanikom."
   ],
   [
    "Dolazak na izlaz",
    "Zazor dostiže izlaz i susreće visoki tlak."
   ]
  ],
  "groups": [
   [
    "Zupčanici",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Kućište",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Nosači",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Zubci",
  "dia": "Vanjski promjer",
  "load": "Opterećenje na zupčaniku",
  "module": "Modul zupca",
  "k": {
   "bar": "Tlak",
   "rpm": "Brzina",
   "gap": "Zazor na vrhu zuba",
   "oil": "Viskoznost ulja",
   "z": "Zubci",
   "width": "Širina zupčanika"
  },
  "r": {
   "real": "Protok, l/min",
   "eff": "Učinkovitost, %",
   "V": "Radni pomak, cm³ po okretaju",
   "leak": "Povratni protok, l/min",
   "ev": "Volumetska učinkovitost, %",
   "torque": "Zakretni moment na vratilu, N·m",
   "pin": "Ulazna snaga, kW",
   "out": "Hidraulička snaga, kW",
   "ripple": "Pulsacija protoka, %",
   "speed": "Brzina vrha zuba, m/s",
   "force": "Bočni teret na zupčaniku, kN"
  },
  "shareH": "Gdje odlazi snaga",
  "energy": {
   "oil": "U ulje",
   "leak": "Curenje",
   "drag": "Trenje"
  },
  "u": {
   "bar": "bar",
   "rpm": "ob/min",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Ništa ne izlazi: svo ulje vraća kroz zazore.",
   "fill": "Prebrzo: utorci se možda ne mogu nadopuniti na vrijeme i dolazi do kavitacije u pumpi.",
   "worn": "Trećina ulja ili više vraća natrag. Tako se ponaša istrošena pumpa."
  },
  "strokesH": "Put jednog utorca",
  "parts": {
   "drive": [
    "Pogonni zupčanik",
    "Pokreće ga motor, a on okreće drugi zupčanik.",
    "Ako otkaže: zabranjene zube prljavština dopušta ulju da se vrati natrag."
   ],
   "driven": [
    "Pogonni zupčanik",
    "Okreće se u suprotnom smjeru i nosi svoju polovicu ulja.",
    "Ako se zaglavi: vrat se lomi ili pogon staje."
   ],
   "body": [
    "Kućište",
    "Zid gotovo dodiruje zube i zatvara ulje u utorcima.",
    "Ako se istroši: tlak gura zupčanike prema ulazu pa oni stružu po zidu."
   ],
   "cover": [
    "Poklopac",
    "Zatvara rubove zupčanika. Zazor ovdje je važan jednako kao i na vrhovima.",
    "Ako se savije: ulje curi niz bočne površine zupčanika."
   ],
   "bushes": [
    "Ležajevi",
    "Preuzimaju bočni yük jer tlak gura oba zupčanika prema ulazu.",
    "Ako se istroše: zupčanici izlaze iz središta i oštećuju kućište."
   ],
   "seal": [
    "Brtva vratila",
    "Sprječava curenje ulja tamo gdje vratilo izlazi iz poklopca.",
    "Ako otkaže: pumpa kapa ili uvlači zrak."
   ],
   "ports": [
    "Ulaz i izlaz",
    "Plava je ulje iz spremnika, narančasta je ulje pod tlakom.",
    "Ako je ulaz preuzak: pumpa zavijati i dolazi do kavitacije na metalu."
   ]
  },
  "tries": [
   [
    "Istrošite pumpu",
    "Povećajte zazor na vrhovima od 25 na 80 µm. Curenje raste s kubom zazora: 33 puta više."
   ],
   [
    "Zagrijte ulje",
    "Vruće ulje je rjeđe. Pri 10 mPa·s i zazoru od 50 µm pumpa gubi gotovo trećinu kapaciteta."
   ],
   [
    "Uzmite manje zubi",
    "Devet zubi umjesto dvanaest: protok je više pulsirajući, 23 % umjesto 18 %."
   ],
   [
    "Okrećite polako",
    "Pri 200 ob/min i zazoru od 60 µm sve curi natrag i ništa ne izlazi."
   ]
  ],
  "modelText": [
   "Geometrija i radni pomak su točni za prave evolventne zube: modul 3 mm, kut zahvaćanja 20°. Pulsacija dolazi od pomicanja točke dodira zuba.",
   "Curenje je laminarno strujanje kroz uski prorez na vrhovima zuba i na bočnim površinama zupčanika. Raste s kubom zazora i opada s viskoznošću.",
   "Trenje uključuje smicanje ulja u zazorima plus 3,5 % tlakom uzrokovanog zakretnog momenta. Stvarni pumpe gube više: u ležajevima i brtvama.",
   "Žuti utorac je označen samo kako bi se lakše pratio. Limit brzine od 9 m/s je okvirno pravilo."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Vrhunac {v} pri {n} ob/min",
  "lines": [
   "Faza A",
   "Faza B",
   "Faza C"
  ],
  "turn": "Kut rotora",
  "name": "Elektromotor",
  "title": "Kako radi bezčetični elektromotor: interaktivni 3D model",
  "description": "Promatrite struju kroz namote i povuci magnete. Promjenjujte napon, struju, broj navoja i polove te promatrajte zakretni moment, brzinu i zagrijavanje.",
  "lead": "Tri grupe namota se izmjenjuju, a magneti ih prate. Ovakbi motori pokreću električne automobile, skutere, dronove i alate.",
  "strokes": [
   [
    "Faza A vodi",
    "Kroz namote A teče najjača struja i oni najsnažnije vuku."
   ],
   [
    "Faza B vodi",
    "Struja je prešla u namote B, a polje se okrenulo s njom."
   ],
   [
    "Faza C vodi",
    "Preuzimaju namoti C. Zatim je opet red na A."
   ]
  ],
  "groups": [
   [
    "Stoji",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Okreće se",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Između njih",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magneti",
  "field": "Polje u zrcalnom razmaku",
  "heat": "Zagrijavanje",
  "temp": "Temperatura",
  "slots": "Zubi statora",
  "kt": "Zakretni moment po amperu",
  "length": "Duljina jedra",
  "k": {
   "rpm": "Brzina",
   "amp": "Struja",
   "volt": "Napon napajanja",
   "turns": "Navoja po namotu",
   "poles": "Magneti"
  },
  "r": {
   "torque": "Zakretni moment, N·m",
   "out": "Snaga, kW",
   "eff": "Učinkovitost, %",
   "i": "Stručja koja teče, A",
   "emf": "Kontra-napon, V",
   "room": "Dostupni napon, V",
   "free": "Maksimalna brzina, rpm",
   "copper": "Zagrijavanje u bakru, W",
   "iron": "Zagrijavanje u željezu, W",
   "temp": "Temperatura namota, °C",
   "freq": "Frekvencija struje, Hz"
  },
  "shareH": "Gdje odlazi snaga",
  "energy": {
   "work": "Na vratilo",
   "copper": "Bakar",
   "iron": "Željezo i ležajevi"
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
   "hot": "Pregrijavanje: ako bi ovako radilo dugo, namot bi prešao 155 °C. Izolacija izgori.",
   "fast": "Nema zakretnog momenta: pri ovoj brzini magneti generiraju onoliko napona koliko daje napajanje, pa struja ne teče.",
   "weak": "Napon nije dovoljan za punu struju pri ovoj brzini."
  },
  "strokesH": "Struja kruži",
  "parts": {
   "stator": [
    "Jadro statora",
    "Tanke čelične ploče s dvanaest zuba. One vode magnetsko polje prema rotoru.",
    "Ako se ploče dodirnu: stray struje griju čelik."
   ],
   "coils": [
    "Namoti",
    "Struja pretvara svaki zub u magnet. Narandžasta i plava boja pokazuju dva smjera.",
    "Ako izgori izolacija: navoji se kratko spoje i motor staje."
   ],
   "magnets": [
    "Magneti",
    "Sjeverni i južni polovi se izmjenjuju. Jedni namoti vuku, drugi potiskuju.",
    "Ako se pregriju: trajno gube snagu."
   ],
   "rotor": [
    "Jadro rotora",
    "Drži magnete i zatvara put polja. Otvori ga čine lakšim.",
    "Ako se magnet oljušti: struže o stator."
   ],
   "shaft": [
    "Vratilo",
    "Prenosi zakretni moment. Čop u sprženu polugu sprječava klizanje.",
    "Ako se savije: uski zazor se zatvara s jedne strane."
   ],
   "bearings": [
    "Ležajevi",
    "Držite rotor točno na sredini, milimetar od zuba.",
    "Ako se istroše: motor bruji, a zatim rotor dodiruje stator."
   ],
   "housing": [
    "Kućište",
    "Njegova rebra predaju toplinu zraku.",
    "Ako je prekriveno prljavštinom: motor se pregrijava pri normalnom opterećenju."
   ],
   "cover": [
    "Prednji poklopac",
    "Drži prednji ležaj i zatvara namot.",
    "Ako se olabavi: rotor izlazi iz centra."
   ]
  },
  "tries": [
   [
    "Pronađite maksimalne broj obrtaja",
    "Postavite 3500 ob/min. Magneti stvaraju veći napon od napajanja, pa se gubi zakretni moment."
   ],
   [
    "Namotajte manje navoja",
    "Šest navoja umjesto dvanaest: motor doseže 5000 ob/min, ali daje polovicu zakretnog momenta po amperu."
   ],
   [
    "Preopteretite ga",
    "Tri puta veći strujni napon daje tri puta veći zakretni moment i gotovo devet puta veći gubitak toplote u bakru."
   ],
   [
    "Smanjite napon na pola",
    "Pri 24 V motor vuče jednako jako, ali je maksimalni broj obrtaja polovina."
   ]
  ],
  "modelText": [
   "Struja, frekvencija i redoslijed namota točni su za idealni pogon koji prati rotor.",
   "Zakretni moment dolazi iz polja u zraksorskom lučniku (0,85 T), duljine žice i faktora namota: 0,866 s 8 magneta, 0,933 s 10 i 14.",
   "Gubitak u bakru proizlazi iz otpora žice dok je vruća. Gubitak u željezu i temperatura su procjene: 0,9 °C po watu nakon dugog rada.",
   "Nisu uzeti u obzir oscilacije zakretnog momenta, slabljenje magneta zbog topline i rad iznad maksimalnih obrtaja slabljenjem polja."
  ]
 },
 "nav": {
  "menu": "Izbornik",
  "mechs": "Mehanizmi",
  "practice": "Provjeri znanje",
  "workshop": "Radionica zupčanika",
  "sheets": "Radne listove",
  "experiments": "Eksperimenti",
  "saved": "Moji eksperimenti",
  "glossary": "Rječnik",
  "method": "Kako računamo",
  "pricing": "Tarife"
 },
 "cat": {
  "title": "Mehanizmi u 3D: motor, zupčanici, kočnica, pumpa, elektromotor",
  "description": "Funkcionalni 3D modeli šest mehanizama i popis svih njihovih dijelova. Otvorite bilo koji u laboratoriju, rastavite ga i promijenite dimenzije.",
  "lead": "Svaki radi, može se rastaviti i mijenjati.",
  "find": "Pronađite mehanizam ili dio",
  "parts": "Svi dijelovi",
  "none": "Ništa nije pronađeno. Pokušajte drugu riječ.",
  "more": "Opis"
 },
 "exp": {
  "title": "Eksperimenti s mehanizmima",
  "description": "Gotovi eksperimenti: postavite kotač na led, pregrijte kočnicu, istrošite pumpu, pokvarite motor. Svaki se otvara u laboratoriju već podešen.",
  "lead": "Jedan klik postavlja sve. Zatim mijenjajte što želite."
 },
 "prac": {
  "title": "Provjera: znate li dijelove?",
  "description": "Deset brzih pitanja o dijelovima motora, mjenjača, diferencijala, kočnice, pumpe i elektromotora. Odgovori se odmah provjeravaju.",
  "lead": "Deset pitanja. Prepoznajte dio prema slici ili prema njegovoj funkciji.",
  "start": "Pokreni",
  "which": "Koji je ovo dio?",
  "does": "Što ovaj dio radi?",
  "right": "Točno",
  "wrong": "Ne, ovo je: {x}",
  "next": "Sljedeće",
  "of": "Pitanje {a} od {b}",
  "score": "{a} od {b}",
  "again": "Pokušaj ponovno",
  "best": "Najbolji rezultat: {a} od {b}",
  "review": "Vrijedi pogledati ponovno",
  "all": "Svi mehanizmi"
 },
 "saved": {
  "title": "Moji eksperimenti",
  "description": "Eksperimenti koje ste spremili u laboratoriju.",
  "lead": "Spremljeni su samo u ovom pregledniku. Da biste otvorili eksperiment na drugom uređaju, kopirajte njegovu poveznicu.",
  "empty": "Ovdje još nema ničega. Promijenite nešto u laboratoriju i pritisnite Spremi.",
  "open": "Otvori",
  "copy": "Kopiraj poveznicu"
 },
 "gl": {
  "title": "Rječnik mehanizama",
  "description": "Kratka objašnjenja riječi korištenih u modelima: zakretni moment, prijenosni omjer, modul, stupanj kompresije, gubitak učinka kočenja, radni volumen i drugi.",
  "lead": "Svaka riječ u jednoj ili dvije rečenice.",
  "terms": [
   [
    "Zazor zubi",
    "Mali razmak između zahvaćenih zubaca. Bez njega zupčanici zaglave pri zagrijavanju."
   ],
   [
    "Gubitak učinka kočenja",
    "Gubitak kočhene sile kada se kočione pločice pregrije."
   ],
   [
    "Kavitacija",
    "Mjehurići koji se stvaraju tamo gdje je tlak tekućine prenisko nizak. Kada se urapi, udaraju u metal."
   ],
   [
    "Stupanj kompresije",
    "Koliko se puta smanjuje volumen iznad klipa od njegove najniže do najviše točke."
   ],
   [
    "Koeficijent preklapanja",
    "Koliko parova zuba u prosjeku radi istovremeno. Mora biti veći od jedne, inače prijenos trza."
   ],
   [
    "Radni volumen",
    "Volumen koji pumpa ili motor premjeste u jednom punom ciklusu."
   ],
   [
    "Učinkovitost",
    "Udio unesene energije koji se pretvara u korisni rad."
   ],
   [
    "Koeficijent trenja",
    "Koliko je veliko trenje u usporedbi sa silom koja pritiska dvije površine jedna o drugu."
   ],
   [
    "Prijenosni omjer",
    "Koliko se puta ulazni dio okrene za jedan okret izlaznog dijela."
   ],
   [
    "Evolventa",
    "Linija po kojoj je ocrtan zubac zupčanika. Zupčanici s takvim zubcima okreću se ravnomjerno čak i ako su osovine malo predaleko jedna od druge."
   ],
   [
    "Modul",
    "Veličina zubca zupčanika: podjeljena promjera zupčanika s brojem zubaca. Zupčanici se zahvaćaju samo ako im moduli odgovaraju."
   ],
   [
    "Zubčasta cirkularna linija",
    "Zamišljena kružnica po kojoj se dva zupčanika okreću bez proklizavanja."
   ],
   [
    "Snaga",
    "Rad izvršen u sekundi. Pri rotaciji to je zakretni moment pomnožen s brzinom."
   ],
   [
    "Kut zahvaćanja",
    "Kut pod kojim jedan zubac pritišće drugi. Obično je 20 stupnjeva."
   ],
   [
    "Hod klipa",
    "Put klipa od jednog kraja do drugog."
   ],
   [
    "Zakretni moment",
    "Rotacijska sila: sila pomnožena s duljinom poluge."
   ],
   [
    "Podrezivanje zuba",
    "Smanjenje korijena zuba kod zupčanika s malo zubaca. Rezni alat ga uklanja."
   ],
   [
    "Viskoznost",
    "Koliko je tekućina gusta. Toplo ulje je rjeđe od hladnog ulja."
   ]
  ]
 },
 "meth": {
  "title": "Kako Mechanica izračunava",
  "description": "Što je u našim modelima točno, što je pojednostavljeno i što je izostavljeno za svaki mehanizam.",
  "lead": "Svaki broj nosi jednu od tri oznake. Ispod je objašnjenje za njih."
 },
 "ws": {
  "title": "Generator zupčanika: STL, DXF i SVG datoteke",
  "description": "Dizajnirajte par zupčanika, prstenasti zupčanik ili planetarni set, pogledajte njihovo zahvaćanje i preuzmite datoteke za 3D tisak, lasersko rezanje ili CAD.",
  "h1": "Radionica zupčanika",
  "lead": "Postavite dimenzije, promatrajte zahvat zupčanika i preuzmite datoteke za 3D printer, laser ili CAD.",
  "kinds": [
   "Dva zupčanika",
   "Zupčanik u prstenastom zupčaniku",
   "Planetarni set"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Broj zuba, prvi zupčanik",
   "z2": "Broj zuba, drugi zupčanik",
   "zs": "Broj zuba, sunčani zupčanik",
   "zp": "Broj zuba, planetarni zupčanik",
   "zr": "Broj zuba, prstenasti zupčanik",
   "n": "Broj planeta",
   "angle": "Ugao zahvata",
   "width": "Debljina, mm",
   "shape": "Rupa za vratilo",
   "hole": "Veličina rupe, mm",
   "play": "Zazor zubi za tisak, mm"
  },
  "shapes": [
   "Okruglo",
   "D-oblika",
   "Šesterokut"
  ],
  "r": {
   "ratio": "Prijenosni omjer",
   "a": "Razmak između vratila, mm",
   "d1": "Vanjski promjer, prvi, mm",
   "d2": "Vanjski promjer, drugi, mm",
   "rim": "Vanjski promjer prstenastog zupčanika, mm",
   "contact": "Zubi u kontaktu",
   "zr": "Zubi na prstenastom zupčaniku"
  },
  "bad": {
   "hole": "Rupa je prevelika: doseže do zuba.",
   "clash": "Prstenasti zupčanik mora imati najmanje deset zuba više od zupčanika unutar njega.",
   "fit": "Set se ne može sastaviti: zubi sunčanog i prstenastog zupčanika zajedno moraju biti djeljivi brojem planeta.",
   "touch": "Planetarni zupčanici se dodiruju. Uzmite njih manje ili veći sunčani zupčanik.",
   "thin": "Malo zuba: korijen je tanji kao kod prave glodalice. Zupčanik radi, ali je slabiji.",
   "point": "Zubi bi bili šiljasti, pa su napravljeni malo kraći."
  },
  "files": "Datoteke",
  "svgT": "kontur za crtež i laser",
  "dxfT": "kontur za CAD i laser",
  "stlT": "tlo za 3D tisak",
  "run": "Okreni",
  "stop": "Stop",
  "link": "Kopiraj poveznicu",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Tisak",
    "Ostavite zazor zubi od 0,1–0,2 mm. Ako zupčanici zapinju, dodajte malo više."
   ],
   [
    "Točan oblik",
    "Zubi su pravi evolventni, a korijen je takav kakav ostavlja ravna glodalica. Jedinice su u milimetrima."
   ],
   [
    "Čvrstoća",
    "Ovaj alat ne provjerava može li zupčanik izdržati vaše opterećenje."
   ]
  ]
 },
 "sh": {
  "title": "Radni listovi fizike strojeva s odgovorima",
  "description": "Izradite radne listove o motorima, zupčanicima, kočnicama, pumpama i motorima. Svaki student dobiva različite brojeve, a odgovori su spremni.",
  "h1": "Radni listovi",
  "lead": "Iste zadanice, različiti brojevi za svakog studenta. Odgovori su na zasebnoj stranici.",
  "topics": "Teme",
  "count": "Zadaci",
  "variants": "Varijante",
  "make": "Drugi brojevi",
  "print": "Tisni ili spremi kao PDF",
  "answers": "Odgovori",
  "variant": "Varijanta {n}",
  "name": "Ime",
  "cls": "Razred",
  "key": "S odgovorima",
  "link": "Kopiraj poveznicu",
  "pick": "Odaberite barem jednu temu.",
  "q": {
   "swept": [
    "Cilindar ima bore {b} mm i hod {s} mm. Koliki je pomak klipa?",
    "cm³"
   ],
   "ratio": [
    "Klip pomiče {v} cm³, a u gornjoj položaju ostaje {c} cm³. Izračunajte stvarni omjer kompresije.",
    ""
   ],
   "piston": [
    "Hod je {s} mm, a vratilo se okreće brzinom od {n} ob/min. Izračunajte prosječnu brzinu klipa.",
    "m/s"
   ],
   "sun": [
    "Planetarni zupčanik ima {s} zuba na sunčanom i {r} na prstenastom. Prstenasti zupčanik je fiksiran, a sunčani se okreće. Koliko puta sporije okreće nosač planeta?",
    ""
   ],
   "planet": [
    "Sunčani zupčanik ima {s} zuba, a prstenasti {r}. Koliko zuba ima svaki planetarni zupčanik?",
    ""
   ],
   "outer": [
    "Automobil se okreće po radijusu od {r} m. Razmak između kotača je 1,5 m, a okretaju se prosječno sa {n} ob/min. Koliki je broj okretaja vanjskog kotača?",
    "ob/min"
   ],
   "clamp": [
    "Pritisak u kočnici je {p} bar, a promjer klipa je {d} mm. Silom kojom on pritiska kočnu pločicu?",
    "kN"
   ],
   "heat": [
    "Automobil mase {m} kg zaustavlja se sa brzine {v} km/h. Koliku toplinu apsorbiraju kočnice?",
    "kJ"
   ],
   "stop": [
    "Automobil se kreće brzinom {v} km/h i usporava ubrzanjem {a} m/s². Izračunajte zaustavnu putanju.",
    "m"
   ],
   "flow": [
    "Pumpa pomiče {v} cm³ po okretaju pri {n} ob/min. Volumetski učinak je {e} %. Izračunajte protok.",
    "l/min"
   ],
   "hydro": [
    "Pumpa daje {q} l/min pod tlakom od {p} bar. Izračunajte snagu protoka.",
    "kW"
   ],
   "hertz": [
    "Motor ima {m} magneta i okreće se brzinom od {n} ob/min. Izračunajte frekvenciju struje.",
    "Hz"
   ],
   "shaft": [
    "Motor daje {t} N·m pri {n} ob/min. Izračunajte njegovu snagu.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Kupnja i povrat novca",
  "seller": "Prodavač",
  "title": "Tarife",
  "description": "Laboratorij je besplatan. Plaćena tarifa dodaje datoteke zupčanika za 3D tisak i CAD, radne listove za cijeli razred te velike slike i video zapise modela.",
  "lead": "Laboratorij, provjera znanja i rječnik su besplatni za sve i ostat će tako.",
  "free": "Besplatno",
  "pro": "Radionica",
  "now": "Naplata još nije otvorena. Do tada je svaki alat ispod dostupan za besplatno korištenje.",
  "rows": [
   [
    "Svi mehanizmi i eksperimenti",
    1,
    1
   ],
   [
    "Izračun zupčanika i SVG kontura",
    1,
    1
   ],
   [
    "STL i DXF datoteke",
    0,
    1
   ],
   [
    "Radne listove, jedna varijanta",
    1,
    1
   ],
   [
    "Radne listove, do 30 varijanti s odgovorima",
    0,
    1
   ],
   [
    "Slike do 1600 px",
    1,
    1
   ],
   [
    "4K slike bez pozadine i video",
    0,
    1
   ],
   [
    "Korištenje slika i datoteka u plaćenom radu",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Jedan mjesec",
   "year": "Jedna godina",
   "school": "Škola, jedna godina"
  },
  "planT": {
   "month": "jedna osoba",
   "year": "jedna osoba",
   "school": "svi učitelji jedne škole"
  },
  "ways": {
   "card": "Kartica, PayPal, Apple Pay",
   "kz": "Kartica iz Kazahstanu",
   "crypto": "Kriptovaluta"
  },
  "pay": "Kako platiti",
  "have": "Imam ključ",
  "keyL": "Ključ pristupa",
  "use": "Primijeni",
  "bad": "Ovaj ključ ne radi. Provjerite jesu li kopirani svi podaci.",
  "ok": "Radionica je otvorena do {d}.",
  "wait": "Čekamo potvrdu uplate. Ova stranica će se sama osvježiti.",
  "save": "Spremite ovaj ključ. On otvara alate na vašim drugim uređajima.",
  "once": "Jednokratna uplata, bez automatskog obnavljanja.",
  "back": "Ako vam alat ne odgovara, pišite nam u roku od 14 dana i vratit ćemo vam novac.",
  "need": "Za ovo je potreban plan „Radionica“.",
  "yes": "da",
  "no": "ne"
 },
 "media": {
  "pic": "Slika",
  "pic4": "Slika 4K",
  "vid": "Video",
  "rec": "Snimanje…",
  "no3d": "Prvo pokrenite 3D",
  "noVid": "Ovaj preglednik ne može snimati video"
 },
 "site": {
  "tagline": "Pogledajte kroz stroj",
  "skip": "Pređi na sadržaj",
  "home": "Laboratorij",
  "lang": "Jezik",
  "foot": "Funkcionalni modeli stvarnih mehanizama. Promijenite dimenziju i vidite kako će stroj reagirati.",
  "pages": {
   "about": "O projektu",
   "privacy": "Privatnost",
   "terms": "Uvjeti",
   "contact": "Kontakt"
  }
 },
 "home": {
  "title": "Mechanica: radni motor koji možete vidjeti kroz nju i mijenjati",
  "description": "Pogledajte u unutrašnjost pokrenutog motora u 3D. Skrivajte dijelove, izolirajte ih, mijenjajte kompresiju, hod ili vrijeme otvaranja ventila te promatrajte kako reagiraju tlak, snaga i zazori.",
  "open": "Sve o ovom motoru",
  "next": "Drugi mehanizam"
 },
 "ui": {
  "play": "Pokreni",
  "pause": "Pauza",
  "step": "Korak 1°",
  "speedL": "Brzina",
  "casing": "Kućište",
  "solid": "Cijeli",
  "glass": "Prozirno",
  "cutaway": "Rez",
  "open": "Rastavi",
  "spread": "Razmak između dijelova",
  "reset": "Resetiraj",
  "zin": "Uvećaj",
  "zout": "Umanji",
  "full": "Puno preko cijelog ekrana",
  "names": "Oznake",
  "close": "Zatvori",
  "find": "Pronađi dio",
  "none": "Nema takvog dijela",
  "only": "Samo ovaj",
  "all": "Svi dijelovi",
  "hide": "Sakrij",
  "show": "Prikaži",
  "part": "Dio",
  "list": "Popis dijelova",
  "exp": "Što ako…",
  "pick": "Odaberite dio na popisu ili kliknite na njega na modelu.",
  "save": "Spremi",
  "share": "Poveznica",
  "csv": "Preuzmi CSV",
  "saved": "Spremljeno u ovom pregledniku",
  "noStore": "Preglednik ne dopušta spremanje",
  "copied": "Poveznica kopirana",
  "copy": "Kopirajte poveznicu",
  "del": "Obriši",
  "mine": "Spremljeni eksperimenti",
  "base": "Originalna verzija",
  "was": "je bilo",
  "tick": "Plava linija označava originalnu verziju.",
  "start3d": "Pokreni 3D",
  "load3d": "Učitavanje modela",
  "fail3d": "Model se nije učitao. Provjerite vezu i pokušajte ponovno.",
  "retry": "Pokušaj ponovno",
  "marks": [
   "točan",
   "pojednostavljen",
   "za prikaz"
  ],
  "marksH": "Odakle dolaze ovi brojevi",
  "marksT": [
   "geometrija mehanizma",
   "model za učenje s objavljenim formulama",
   "boja i sjaj, bez proračuna"
  ],
  "res": "Rezultat",
  "lab": "Otvori u laboratoriju",
  "partsH": "Od čega se sastoji",
  "how": "Što isprobati",
  "model": "Koliko je ovaj model točan",
  "noGl": "Vaš preglednik ne može prikazati 3D ovdje. Brojevi i opis svakog dijela i dalje rade."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Pritisak",
   "Ventil doljeća",
   "Ventil ispuha"
  ],
  "turn": "Kut koljenastog vratila",
  "name": "Četverotaktni benzinski motor",
  "title": "Kako radi četverotaktni motor: interaktivni 3D model",
  "description": "Pokrenite, prerežite i rastavite četverotaktni benzinski motor u 3D. Mijenjajte hod, kompresiju, prigušnik i faze i gledajte snagu, tlak i zazor ventila.",
  "lead": "Jedan cilindar, dva ventila, 720 stupnjeva rotacije koljenastog vratila. Sve na ekranu kreće se prema istom proračunu.",
  "strokes": [
   [
    "Doljev",
    "Klip ide dolje i otvoreni ventil doljeća pušta smjesu goriva i zraka u cilindar."
   ],
   [
    "Kompresija",
    "Oba ventila su zatvorena. Klip stiska smjesu i ona se zagrijava."
   ],
   [
    "Radni takt",
    "Iskra pali smjesu. Pritisak gura klip dolje: to je jedini takt koji daje rad."
   ],
   [
    "Izduv",
    "Ventil ispuha se otvara i klip koji se podiže izgurava sagorjełe plinove van."
   ]
  ],
  "groups": [
   [
    "Klipni sklop",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Ventilski mehanizam",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Kućište i paljenje",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Promjer",
  "strokeN": "Hod",
  "pNow": "Pritisak",
  "mps": "Srednja brzina",
  "k": {
   "stroke": "Hod klipa",
   "cr": "Stupanj kompresije",
   "throttle": "Opterećenje (prigušnik)",
   "rpm": "Broj obrtaja",
   "timing": "Pogreška faze bregaste osovine"
  },
  "r": {
   "power": "Snaga, kW",
   "torque": "Zakretni moment, N·m",
   "eff": "Učinkovitost, %",
   "ve": "Punjenje zrakom, %",
   "peak": "Vrhunski tlak, bar",
   "piston": "Dno klipa, °C",
   "exhaust": "Izduvni plinovi, °C",
   "retard": "Zakošnjenje paljenja, °",
   "clear": "Zazor ventil-klip, mm",
   "cc": "Radni volumen, cm³"
  },
  "shareH": "Gdje odlazi energija goriva",
  "energy": {
   "work": "Rad",
   "friction": "Trenje",
   "heat": "Hlađenje",
   "exhaust": "Izduv"
  },
  "best": "do {v} pri {n}",
  "tPis": "Temperatura dna klipa",
  "u": {
   "mm": "mm",
   "rpm": "ob/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Ventil udara u klip. S ovakvim fazama pravi motor bi bio uništen.",
   "stall": "Motor se gasi: rad plinova nije dovoljan čak ni za trenje i pumpanje.",
   "knock": "Detonacija: paljenje je već pomaknuto do granice, a benzin 95 oktana i dalje sam eksplodira.",
   "speed": "Srednja brzina klipa je iznad 20 m/s, to je područje trkačkih motora."
  },
  "strokesH": "Četiri takta",
  "parts": {
   "piston": [
    "Klip",
    "Prima tlak plinova i prenosi ga na klipnjaču. Prstenovi brtve prostor s rubom cilindra.",
    "Ako otkaže: istrošeni prstenovi puštaju plinove i ulje, snaga opada, a auspuh dimi."
   ],
   "rod": [
    "Klipnjača",
    "Povezuje klip s koljenastim vratilom i pretvara ravno gibanje u rotaciju.",
    "Ako otkaže: slomljena klipnjača obično probija kućište koljenastog vratila."
   ],
   "crankshaft": [
    "Koljenasto vratilo",
    "Prepliće potisak klipa u zakretni moment. Protuteževi uravnotežuju pokretne mase.",
    "Ako otkaže: istrošeni ležajevi lupaju, a zatim dolazi do karamboliranja vratila."
   ],
   "flywheel": [
    "Zamašnjak",
    "Pohranjuje energiju radnog takta i omogućuje motoru prolazak kroz preostala tri takta.",
    "Bez njega: jednocilindrični motor bi se ugasio pri malim okretajima."
   ],
   "camshafts": [
    "Bregaste osovine",
    "Kamice otvaraju ventile. Rotiraju se polovovinu brzine koljenastog vratila, pa se svaki ventil otvori jednom u dva okreta.",
    "Ako otkaže: istrošena kamica otvara ventil slabije, pa se cilindar loše puni."
   ],
   "valves": [
    "Ventili i opruge",
    "Puštaju smjesu u unutrašnjost i ispuštaju ispušne plinove. Opruge zatvaraju ventile i pritiskaju ih uz bregove.",
    "Ako otkaže: ventil koji ne dihtuje gubi kompresiju; progorjeli ventil treba zamijeniti."
   ],
   "timing": [
    "Zupčasti remen",
    "Održava bregaste osovine u sinkronizaciji s koljenastim vratilom u omjeru dva prema jedan.",
    "Ako otkaže: ventili se zaustave dok se klip nastavlja kretati, te se u mnogim motorima sudaraju."
   ],
   "plug": [
    "Svjećica",
    "Upali smjesu neposredno prije nego što klip dođe do gornjeg položaja.",
    "Ako otkaže: cilindar izostavlja paljenje i ne sagorjelo gorivo odlazi u auspuh."
   ],
   "head": [
    "Glava cilindra",
    "Zatvara cilindar odozgo i drži kanale, ventile i svjećicu.",
    "Ako otkaže: iskrivljena glava pušta plinove ili rashladnu tekućinu kroz brtvu."
   ],
   "block": [
    "Blok cilindra",
    "Vodi klip. Kroz plavu košnicu oko cilindra teče rashladna tekućina.",
    "Ako otkaže: bez hlađenja klip se širi i izgubi zidove cilindra."
   ],
   "crankcase": [
    "Kućište koljenastog vratila",
    "Drži ležajeve koljenastog vratila i ulje.",
    "Ako otkaže: nedostatak ulja prvo uništava ležajeve."
   ]
  },
  "tries": [
   [
    "Sudarite ventil s klipom",
    "Povećajte kompresiju na 13 i pomaknite faze za −60°. Zazor pada na nulu, što se događa kada preskoči zupčasti remen. Motor tada gotovo nema snage."
   ],
   [
    "Zamijenite hod za okretaje",
    "Duži hod daje veći zakretni moment pri malim okretajima. Pri 7000 o/min cilindar nema vremena za punjenje, trenje raste i snaga opada."
   ],
   [
    "Zatvorite papučicu gasa",
    "Pratite kako opada učinkovitost. Motor sada troši rad samo na povlačenje zraka kroz poluzatvorenu papučicu, zbog čega su benzinski motori trošivi pri malom opterećenju."
   ],
   [
    "Izazovajte detonaciju",
    "Kompresija 13, pun throttle, niski okretaji. Paljenje se pomiče sve kasnije kako bi se motor spasio, ali na benzinu od 95 oktana to više nije dovoljno."
   ]
  ],
  "modelText": [
   "Gibanje je točno: klip, klipnja, ventili i bregaste vratilo prate stvarnu geometriju klipno-radnog mehanizma i plosnih potisnika.",
   "Pritisak i temperatura izračunavaju se korak po korak preko kuta zakretanja koljenastog vratila. Zrak prolazi kroz trošilicu i otvorene ventile, smjesa treba vremena za sagorijevanje, dio topline odlazi u zidove, a trenje troši dio rada. Formule su poznate: prijenos topline prema Woschniju (1967), trenje prema Chenu i Flynnu (1965), detonacija prema Douadu i Eyzatu (1978) za benzin od 95 oktana.",
   "Provjerili smo prema Opel C20NE: isto 86 × 86 mm, kompresija 9,2, nominalno 170 N·m i 85 kW, odnosno 42,5 N·m i 21 kW po cilindru. Model s tim dimenzijama daje do 39 N·m i 14 kW. Moment je sličan. Pri visokim okretajima model je slabiji jer su mu ventili manji i ne uzima u obzir zvučne valove u usisnoj cijevi.",
   "Obogaćivanje smjese, hladni start i habanje nisu uzeti u obzir. Temperature i snaga su približne. Ne koristite ove brojke za projektiranje ili popravak motora."
  ]
 },
 "planetary": {
  "short": "Reduktor",
  "lines": [
   "Ulaz",
   "Izlaz"
  ],
  "turn": "Kut ulaznog vratila",
  "name": "Planetarni zupčasti prijenos",
  "title": "Kako radi planetarni zupčast prijenos: interaktivni 3D model",
  "description": "Držite prstenasti zupčanik, nosač planeta ili sunčani zupčanik i vidite kako se jedan set zupčanika usporava ili okreće unatrag. Mijenjajte broj zuba i planeta te čitajte moment i opterećenje zuba.",
  "lead": "Isti zupčanici daju tri različita prijenosna omjera. Bitno je koji dio držite nepomičnim: automatski mjenjači, akumulatorske odvijače i vjetroagregati svi rade na ovaj način.",
  "strokes": [
   [
    "Prstenasti zupčanik fiksiran",
    "Ulaz na sunčani zupčanik, izlaz na nosač planeta. Najveće usporavanje, okretanje u istom smjeru."
   ],
   [
    "Nosač planeta fiksiran",
    "Ulaz na sunčani zupčanik, izlaz na prstenasti zupčanik. Planetarni zupčanici se vrte u mjestu, a prstenasti zupčanik ide unatrag: to je hod unatrag."
   ],
   [
    "Sunčani zupčanik fiksiran",
    "Ulaz na prstenasti zupčanik, izlaz na nosač planeta. Blago usporavanje, okretanje u istom smjeru."
   ]
  ],
  "groups": [
   [
    "Zupčanici",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Nosač planeta",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Kućište",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Zubi",
  "dia": "Dijelovni diameter",
  "spin": "Rotacija na osi",
  "force": "Sila na zubima",
  "k": {
   "zs": "Zubi sunčani zupčanik",
   "n": "Planetarni zupčanici",
   "torque": "Ulazni moment",
   "rpm": "Ulazni okretaji"
  },
  "r": {
   "out": "Izlazni moment, N·m",
   "stress": "Pritisak na zub, MPa",
   "ratio": "Prijenosni omjer",
   "rpmOut": "Izlazni okretaji, rpm",
   "eff": "Efektivnost zupčanja, %",
   "loss": "Toplina od trenja, W",
   "safety": "Koeficijent sigurnosti zuba",
   "hold": "Drži kočnicu, N·m",
   "top": "Sila na najopterećeniji planetarni zupčanik, N",
   "planet": "Brzina planeta, rpm",
   "zp": "Broj zuba planeta",
   "gap": "Zazor između planeta, mm"
  },
  "shareH": "Gdje ide snaga",
  "energy": {
   "useful": "Na izlaz",
   "sun": "Trenje na suncu",
   "ring": "Trenje na prstenastom zupčaniku"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Nije moguće sastaviti: broj zuba sunca i prstenastog zupčanika zajedno mora biti djeljiv s brojem planeta. Crveni elementi ne odgovaraju zubima prstenastog zupčanika.",
   "touch": "Nije moguće sastaviti: planeti se dodiruju. Koristite manje planeta ili veći sunčani zupčanik.",
   "over": "Preopterećenje: tlak je iznad granice za kaljeno čelik. Doći će do oštećenja zuba (upaljivanja).",
   "near": "Blizu granice: rezerva je manja od 20 %."
  },
  "locked": "Zupčanici su zaglavljeni i ne rotiraju se",
  "strokesH": "Tri prijenosa u jednom",
  "ringT": "Zubi prstenastog zupčanika",
  "module": "Modul zuba",
  "range": "Prijenos",
  "parts": {
   "sun": [
    "Sunčani zupčanik",
    "Nalazi se u sredini i dodiruje sve planete odjednom, pa se sila dijeli na njih.",
    "Ako otkaže: njegovi zubi rade češće od ostalih i obično prvi stradaju."
   ],
   "planets": [
    "Planetarni zupčanici",
    "Kotrljaju se između sunca i prstenastog zupčanika. Svaki se okreće na svojoj osi i kreće oko sunca zajedno s nosačem.",
    "Ako jedan otkaže: polomljeni zub upada u sljedeći zahvat i blokira prijenosnik."
   ],
   "ring": [
    "Prstenasti zupčanik",
    "Zubi su mu na unutrašnjoj strani. Planeti ga potiskaju kada pokreću nosač.",
    "Ako kočnica ne drži: prstenasti zupčanik se slobodno okreće i izlazni moment nestaje."
   ],
   "carrier": [
    "Nosač",
    "Drži osi planeta u ravnomjernom razmaku i prenosi njihovo gibanje na jedno vratilo.",
    "Ako otkaže: zakrivljena os naginje planet, pa cijeli teret pada na rub zuba."
   ],
   "bearings": [
    "Iglasti ležajevi",
    "Svaki planet se okreće na tankim valjcima oko svoje osi. Dva zahvata istovremeno djeluju na ležaj.",
    "Ako jedan otkaže: bez ulja valjci se pregrijavaju, planet počinje zujati i zaglaviti."
   ],
   "housing": [
    "Kućište",
    "Drži vratila na istoj osi, zadržava ulje i preuzima silu kočnice.",
    "Ako otkaže: zbog labavih vijaka cijelo kućište se okreće zajedno s momentom."
   ],
   "cover": [
    "Prednje poklopac",
    "Zatvara zupčanike i drži ležaj ulaznog vratila.",
    "Ako otkaže: ulje curi kroz istrošenu brtvu."
   ],
   "lock": [
    "Kočnica",
    "Drži jedan od tri dijela. U automatskom mjenjaču to čine kočnice i spojnice.",
    "Bez nje: sve se slobodno okreće i izlaz nema snage."
   ]
  },
  "tries": [
   [
    "Sastavite nemoguće",
    "Postavite sunce sa 26 zuba i tri planeta. 26 + 84 = 110 nije djeljivo s tri, i planeti ne odgovaraju prstenastom zupčaniku."
   ],
   [
    "Uključite hod unatrag",
    "Zaustavite nosač. Zupčanici su isti, ali se izlaz okreće u suprotnom smjeru, 3,5 puta sporije od ulaza."
   ],
   [
    "Udvojite planetarne zupčanike",
    "Šest planetarnih zupčanika umjesto tri ne udvostručuje snagu: zbog nepreciznosti najopterećeniji zupčanik nosi 44 % više od prosjeka. Usporedite s tri zupčanika na istom sunčanom zupčaniku."
   ],
   [
    "Preopteretite zube",
    "Povećajte ulazni zakretni moment na 170 N·m. Faktor sigurnosti pada ispod jedne. Veći sunčani zupčanik to vraća, ali je prijenosni omjer manji."
   ]
  ],
  "modelText": [
   "Gibanje i geometrija su točni: zubi su pravi evolventni, modul 1,5 mm, kut zasjekivanja 20°. Sve brzine proizlaze iz broja zuba. Provjera sastavljanja je također točna.",
   "Trenje zuba računa se pomoću Ohlendorfovog koeficijenta gubitka (1958) i Schlenkove formule trenja (1994). Pritisak na zub se računa po Hertzu, a granica od 1240 MPa je AGMA vrijednost za kaljeno i brušeno čelik. Nepravnomjerna podjela između planetarnih zupčanika je 1,10 za tri, 1,25 za četiri, 1,35 za pet i 1,44 za šest, kao u IEC 61400-4.",
   "Za usporedbu, Neugart navodi učinkovitost od 97–98 % za svoje jednostupanjske planetarne reduktore. Ovaj model daje oko 99 % jer računa samo trenje zuba. Brtve, ležajevi i miješanje ulja uzrokuju ostatak gubitaka.",
   "Lom zuba u korijenu, udari, habanje i zagrijavanje ulja nisu uzeti u obzir. Ne koristite ove brojke za projektiranje reduktora."
  ]
 },
 "pagesText": {
  "about": [
   "O projektu Mechanica",
   "Mechanica je kolekcija mehanizama koji rade u pregledniku. Svaki model je izgrađen prema vlastitim dimenzijama, pa kada promijenite jednu, oblik, gibanje i brojke mijenjaju se zajedno.",
   "Svaki model navodi što točno izračunava, a što pojednostavljuje.",
   "Mechanica je dio Disserio projekta."
  ],
  "privacy": [
   "Privatnost",
   "Modeli rade u vašem pregledniku. Postavke koje odaberete i eksperimente koje spremite ostaju na vašem uređaju i ne šalju nam se.",
   "Ne tražimo korisnički račun.",
   "Na nekim informativnim stranicama pojavljuju se Google oglasi. Google može koristiti kolačiće za prikazivanje, mjerenje i prilagođavanje oglasa. Kolačiće možete blokirati ili obrisati u pregledniku i isključiti personalizaciju oglasa na adssettings.google.com."
  ],
  "terms": [
   "Uvjeti",
   "Modeli su namijenjeni za učenje. Ne koristite ih za projektiranje, popravak ili certifikaciju strojeva.",
   "Možete povezati bilo koju stranicu i prikazivati modele na nastavi."
  ],
  "contact": [
   "Kontakt",
   "Našli ste pogrešku u mehanizmu ili želite predložiti sljedeći? Pišite na info@soavtor.org."
  ]
 },
 "nf": [
  "Nedostaje ovaj dio",
  "Na ovoj adresi nema stranice. U ovom motoru nedostaje klip, pa on također neće nigdje otići.",
  "U laboratorij"
 ]
};
