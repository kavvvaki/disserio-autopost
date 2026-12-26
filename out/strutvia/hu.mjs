// Hungarian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "build": "Építés",
  "kinds": "Hídak",
  "why": "Miért törik meg?",
  "how": "Források",
  "about": "Rólunk",
  "privacy": "Adatvédelem",
  "terms": "Felhasználási feltételek",
  "contact": "Kapcsolat",
  "home": "Kezdőlap"
 },
 "u": {
  "t": "{n} t",
  "kg": "{n} kg",
  "m": "{n} m"
 },
 "home": {
  "title": "Strutvia: építs egy hidat, és nézd meg, mi törik meg először",
  "description": "Rajzolj hidakat, tornyokat és tetőket, küldj rajtuk egy teherautót vagy egy vonatot, és nézd meg az erőket minden egyes részen. Tíz feladat és szabad építés.",
  "h": [
   "NYOMD!",
   "AMÍG EL NEM TÖRIK"
  ],
  "idle": "Tartsd nyomva",
  "broke": "Nem bírta {n}-t",
  "press": "Nyomd a hidat. Tartsd a Entert a nagyobb nyomás érdekében.",
  "lead": "Egy őszinte számítás meghajlítja ezt a hidat. Most építs sajátot, és küldj rajta vonatot.",
  "go": "Építs egy hidat",
  "colH": "A piros nyomással terhel, a kék húzással.",
  "colT": "Minden terhelés két dolgot tesz egy egyenes elemkel: összenyomja vagy megnyújtja. A szín mutatja, melyiket, a fényesség pedig azt, mennyire van közel az elem a határa.",
  "taskH": "Tíz feladat, amit fel kell tartani",
  "more": "Szabad építés",
  "moreT": "Bármilyen szakasz és bármilyen terhelés.",
  "kindsH": "Öt mód a folyó áthaladására",
  "whyH": "Miért törik meg egy hosszú bot hamarabb"
 },
 "build": {
  "title": "Építs egy hidat: tíz szerkezeti feladat valós számításokkal",
  "description": "Rajzolj elemeket egy hálózatban, válassz fa, acél vagy kábel közül, és teszteld a hidat teherautóval vagy vonattal. A leggyengébb rész kiszámításra kerül.",
  "h": "Építés",
  "yard": "Rajztér. A nyilak irányítógombja mozgatja a pontot, az Enter elindítja és végezi a részt.",
  "tasksL": "Feladatok",
  "matsL": "Anyag",
  "mats": {
   "wood": "Fagally",
   "steel": "Acélcső",
   "heavy": "Bást cső",
   "cable": "Kábel"
  },
  "upto": "legfeljebb {n} m",
  "deck": "Útlap",
  "cut": "Radír",
  "undo": "Visszavonás",
  "clear": "Törlés",
  "test": "Tesztelés",
  "stop": "Stop",
  "show": "Megoldás mutatása",
  "share": "Link másolása",
  "kg": "Az elemeid",
  "drop": "Törlés",
  "again": "Javítás",
  "next": "Következő feladat",
  "start": "Húzd a pontról a pontra.",
  "long": "{m}: nem hosszabb, mint {n} m.",
  "ground": "Ebben a helyben nem lehet elemet elhelyezni.",
  "full": "Legfeljebb 150 elem.",
  "at": "Pont {x}, {y}",
  "copied": "Link másolva.",
  "inBar": "A link a címsorban van.",
  "noGl": "Ez a böngésző nem támogatja a 3D grafikát, ezért a rajztér nem fog megnyílni.",
  "part": "Bír {c} nyomást, {t} húzást.",
  "partCable": "Bír {t} húzást. Nyomásnak nem wytrós.",
  "ok": "Bírta",
  "okT": "A legterheltebb elem a erejének {p}-át használta. Az elemeid súlya: {kg}.",
  "best": "Nagyon könnyű.",
  "lighter": "Még egy csillag, ha könnyebb, mint {kg}.",
  "helped": "Ez a megoldás kész megoldástól indult, ezért nem kap csillagokat.",
  "stars": "{n} / 3 csillag",
  "fail": "Leomlott",
  "why": {
   "loose": "A csatlakozások hengerré válnak, és valami itt szabadon mozoghat. Adj hozzá háromszögeket.",
   "hole": "Lyuk van az úton.",
   "bent": "{m}, {n} m: túl erősen nyomták, és {f}-nél oldalra behajlott. Tedd rövidebbé vagy vastagabbá.",
   "crushed": "{m}, {n} m: {f}-nél összezúródott. Tereld szét a terhelést több elemre.",
   "torn": "{m}, {n} m: {f}-nél megszakadt. Használj valami erősebbet, vagy adj a terhelésnek egy második utat."
  },
  "span": "Szakasz",
  "ride": "Terhelés",
  "rides": {
   "car": "Autó, 1,4 t",
   "truck": "Teherautó, 20 t",
   "long": "Gabonadragancsnak nevezett teherautó, 40 t",
   "train": "Vonat, 120 t"
  },
  "tasks": {
   "plank": [
    "Patak",
    "Nyolc méter és egy kis autó. Egy elem is elég, ha a megfelelő helyre teszed."
   ],
   "river": [
    "Folyó",
    "Tizenhat méter, egy 20 tonnás teherautó. A partok alul támasztják az utat."
   ],
   "air": [
    "Nincs alul támasztás",
    "A partok csak az út szintjén tartanak. Építs felfelé!"
   ],
   "arch": [
    "Szurdok",
    "32 méter és egy 40 tonnás teherautó. A szurdok falai bírják a nyomást."
   ],
   "mast": [
    "Maszt és kábelek",
    "48 méter, egy oszlop a közepén. A kábel kevés súlyú, de csak húzni tud."
   ],
   "wood": [
    "Csak fa",
    "Nincs itt acél. A fa jól bírja a nyomást."
   ],
   "crate": [
    "Daruk",
    "Tartsd meg egy 8 tonnás ládát a faltól távol."
   ],
   "tower": [
    "Víztorony",
    "40 tonna víz 20 méter magasan, és a szélről fúj a bal oldalról."
   ],
   "roof": [
    "Hó a tetőn",
    "30 tonna hó egy 24 méter széles csarnokon. A csarnakot hagyd üresen."
   ],
   "train": [
    "Vonat",
    "48 méter, 120 tonna. Minden, amit tanultál."
   ],
   "free": [
    "Szabad építés",
    "Bármilyen szakasz, bármilyen terhelés, minden anyag."
   ]
  },
  "howH": "Hogyan kell játszani",
  "how": [
   "Húzd a pontról a másikra egy elem elhelyezéséhez. Az út már ott van.",
   "Kattints egy elemre, hogy lásd, mennyit bír. Válassz más anyagot a kicseréléshez.",
   "Nyomd a Tesztet. A meghajlás akár 20-szoros méretűnek is mutat.",
   "A csillagokat a kis súlyért adják: a nehéz híd csak áll, a könnyű pedig okos."
  ],
  "fineH": "Mit számol a weboldal",
  "fine": "Az erők minden egyes részen, a kerekek minden pozíciójánál, az elemek súlyától és a terheléstől számítva, csapolt csatlakozások esetén. Az elem akkor hibásodik, ha megszakad, összezúródik vagy oldalra behajlik. A szél (a toronyos feladat kivételével), a rázkódás, a fáradás és a csatlakozások nem szerepelnek, biztonsági tartalék sem nincs. Ne használd valódi építkezéshez."
 },
 "kinds": {
  "title": "Hídtípusok és hogyan viselik a terhelést",
  "description": "Rácsos, íves, konzolos, kábelváztas és függő híd egy teherautó alatt: melyik részek nyomással terhelődnek, melyek húzással, és mikor bukik el az egyes modellek.",
  "h": "Öt híd, egy teherautó",
  "lead": "Mozgasd a teherautót. Aztán tedd nehezebbé.",
  "mass": "Teherautó súlya",
  "broke": "Nem bírta {t}-t",
  "view": "Híd teherautóval",
  "rec": "Leghosszabb szakasz",
  "fine": "Minden modell 48 méter hosszú és hasonló elemekből áll, ezért a működését hasonlítsd össze, ne a megtörésnél tapasztalt súlyt.",
  "items": {
   "truss": [
    "Rácsos híd",
    "Háromszögből álló rács. A felső tartós nyomással terhel, az alsó húzással, a átlós elemek pedig a partokra viszik a terhelést.",
    "Ikitsuki, Japán: 400 m, a leghosszabb összefüggő rácsos híd"
   ],
   "arch": [
    "Íves híd",
    "Szinte minden elem nyomással terhel. Az ív a partokra támaszkodik és megpróbálja őket eltávolítani, ezért szilárd talajra van szüksége.",
    "Tian'e Longtan, Kína: 600 m"
   ],
   "cantilever": [
    "Konzolos híd",
    "Két kar oszlopokon egyensúlyoz, és egy rövid hidat tartnak közöttük. Nézd az utat az oszlopok felett: az húzással terhel.",
    "Quebec, Kanada: 549 m"
   ],
   "stayed": [
    "Kábelváztas híd",
    "A középső toronyból egyenes kábelek függesztik az utat. A kábelek húznak, a torony pedig nyomással terhel.",
    "Changtai, Kína: 1176 m"
   ],
   "suspension": [
    "Függő híd",
    "A terhelés a függesztőkön keresztül a fő kábelre kerül, a kábel pedig a földben lévő rögzítők felé húz. Az út alatti rács megakadályozza a billegést.",
    "1915 Çanakkale, Törökország: 2023 m"
   ]
  }
 },
 "why": {
  "title": "Miért hajladozik egy hosszú oszlop: nyomási és húzási kalkulátor",
  "description": "Vegyél egy csövet, egy gerendát vagy egy kábelt, változtasd meg a hosszát, és nyomd vagy húzd. Nézd meg, mikor szakad meg, zúródik össze vagy oldalra behajlik az Euler-formulán alapján.",
  "h": "Miért törik meg?",
  "lead": "Vegyél egy elemet. Húzd meg, majd nyomd meg. Ezután hosszabbítsd meg, és nyomd meg újra.",
  "length": "Hossz",
  "force": "Erő",
  "push": "nyomás",
  "pull": "húzás",
  "ft": "Elszakad",
  "fc": "Megnyomódik",
  "none": "semmilyen",
  "rest": "Nyugalmi állapotban",
  "pulls": "Húzzuk {f} erővel",
  "pushes": "Nyomjuk {f} erővel",
  "torn": "Megszakadt",
  "crushed": "Összezúródott",
  "bent": "Oldalra behajlott",
  "slack": "A kábel csak meglazad",
  "bendH": "Duplán hosszú, négyszer gyengébb",
  "bend": "A húzásnak csak egy módja van a győzelemre: a anyag megszakítása. Itt a hossz nem számít. A nyomásnak van egy második módja is: egy hosszú elem sokkal hamarabb oldalra behajlik, mielőtt az anyag feladná. A határ értékének négyzetesen csökken a hosszával. Ezt Leonhard Euler vezetett le a tizennyolcadik században.",
  "triH": "Nyomd meg a négyzetet",
  "tri": "A négy hengereletes csatlakozással rendelkező négyzet összeomlik, még ha egyik pálca sem tör meg. A háromszög nem hajlik össze, amíg egyik oldala meg nem változtat méretét. Ezért a rácsos szerkezeteket háromszögből építik.",
  "sq": "Négyzet",
  "tr": "Háromszög",
  "shove": "Nyomás",
  "draw": "A két jaws között lévő elem"
 },
 "how": {
  "title": "Források és módszertan",
  "description": "Hogyan számítja a Strutvia a hidakat, milyen anyagadatokat használ és honnan származnak a tények.",
  "h": "Források és számítás",
  "secs": [
   [
    "Erők",
    [
     "A síkkeret merevítési módszer (stiffness method) hengeres csatlakozásokkal. A híd két egyenlő keretet tartalmaz, amelyek a terhelés felét kapják.",
     "A kábelek, amelyeket meg kellene nyomni, meglazadnak, így a számítás során már nem szerepelnek.",
     "A terhelés fél méteres lépésekben halad át a hídon."
    ]
   ],
   [
    "Szilárdság",
    [
     "S235 acél: folyási határ 235 MPa. Csövek 114 × 5 mm és 219 × 10 mm. C24 fa, 200 × 200 mm: 14 MPa húzásra, 21 MPa nyomásra. Kábel: 1000 MPa.",
     "Euler-féle karcsúsodási képlet hengeres végekkel. Biztonsági tényezők nélkül."
    ]
   ],
   [
    "Csillagok",
    [
     "Három csillag akkor jár, ha a súly maximum 1,4-szere de kevesebb, mint a számítógépes keresés által talált könnyű megoldás súlya. Lehetséges, hogy létezik ennél könnyebb is."
    ]
   ],
   [
    "Képek",
    [
     "A meghajlás nagyítva látható. A összeomlás utáni leesés egyszerűsített animáció, nem pedig számítás."
    ]
   ]
  ],
  "src": "Tények a hidakról"
 },
 "pages": {
  "about": [
   "Rólunk: Strutvia",
   [
    "A Strutvia lehetővé teszi a hidak építését, és megmutatja, melyik elem adja fel először a lufát.",
    "A 'strut' angolul támasztékot vagy nyomást viselő elemet jelent. A 'Via' latinul utat jelent.",
    "A weboldal a Disserio része."
   ]
  ],
  "privacy": [
   "Adatvédelem",
   [
    "Nincs fiók. A rajzaid csak a böngésződben tárolódnak.",
    "A másolt link tartalmazza magát a rajzot, így aki rendelkezik a linkkel, az meg is tudja nyitni azt.",
    "A Cloudflare hosting szolgáltató látja a látogatás alapvető technikai adatait, például az IP-címet."
   ]
  ],
  "terms": [
   "Felhasználási feltételek",
   [
    "Az oldal ingyenes és tanulásra készült.",
    "Ne használja valódi szerkezetek tervezésére vagy ellenőrzésére. Ehhez engedéllyel rendelkező mérnökre van szükség."
   ]
  ],
  "contact": [
   "Kapcsolat",
   [
    "Írjon nekünk a support@disserio.com címre. Angolul vagy oroszul is szívesen fogadjuk."
   ]
  ]
 },
 "ui": {
  "menu": "Menü",
  "skip": "Ugrás a tartalomhoz",
  "lang": "Nyelv",
  "nf": "Nincs ilyen oldal",
  "nfT": "Az út itt véget ér.",
  "back": "Vissza a hídhoz",
  "foot": "Tanulási célokra. Nem valódi építkezéshez."
 }
};
