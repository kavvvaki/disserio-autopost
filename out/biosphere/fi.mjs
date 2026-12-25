// Finnish. Machine translation checked by rules; made by tools/biosphere/translate.mjs.
export default {
 "nav": {
  "home": "Simulaattori",
  "ecosystem": "Ekosysteemi",
  "science": "Tiede",
  "results": "Tulokset",
  "about": "Tietoa",
  "privacy": "Tietosuoja",
  "contact": "Ota yhteyttä",
  "lang": "Kieli",
  "menu": "Valikko",
  "skip": "Siirry sisältöön",
  "moto": "Säilytetään luonnon tasapaino",
  "foot": "BioSphere on ilmainen kelppimetsän malli, joka perustuu julkaistuun tutkimukseen. Merenalaiset kuvat on luotu tekoälyllä; luvut tulevat mallista."
 },
 "home": {
  "title": "Kelppimetsän simulaattori: mitä tapahtuu ilman merisaukkoja",
  "description": "Poista merisaukot ja seuraa, miten kelppimetsä muuttuu vuosi vuodelta. Ilmainen interaktiivinen merisaukkojen, merisiilien ja kelpin malli perustuu julkaistuun tutkimukseen.",
  "chip": "Meriekosysteemi",
  "h1": "Metsä lepää",
  "h2": "merisaukkojen varassa",
  "lead": "Merisaukot syövät merisiilejä, ja merisiilit syövät kelppiä. Mitä vedenalaiselle metsälle tapahtuu, jos sen suojelija katoaa?",
  "whyH": "Miksi tällä on väliä?",
  "why": "Merisaukot pitävät merisiilit kurissa. Ilman niitä metsä voi muuttua paljaaksi kallioiksi, eikä se palaa itsestään.",
  "more": "Lue lisää",
  "down": "Vieritä alas",
  "tryH": "Kolme aloitushallitusta",
  "tryT": "Jokainen kokeilu avautuu yllä olevaan simulaattoriin ja alkaa välittömästi.",
  "tries": [
   [
    "Poista merisaukot",
    "Metsä säilyy vuosia, kunnes merisiilit lisääntyvät. Sitten se katoaa muutamassa kuukaudessa."
   ],
   [
    "Tuone yksi merisaukko takaisin",
    "Yksi merisaukko per km² paljaalla kalliolla. Katso, kuinka monta vuotta metsä tarvitsee."
   ],
   [
    "Kerää merisiilit käsin",
    "Ihmiset tekevät merisaukkojen työn. Metsä palaa, mutta mitä jos he lopettavat?"
   ]
  ],
  "run": "Aja",
  "howH": "Näin luet näkymää",
  "how": [
   "Yksi merisaukko vedessä vastaa yhtä merisaukkoa per km² merta.",
   "Yksi merisiili kivillä vastaa 40 g merisiilejä per m², näytöllä on enintään 28 merisiiliä.",
   "Kasvillisuus harvenee, kun metsän osuus laskee. Kun metsä on kadonnut, paljas kallio näkyy läpi."
  ],
  "numsH": "Kaksi lukua, jotka ratkaisevat kaiken",
  "nums": [
   [
    "700 g/m²",
    "Noin tässä merisiilien massassa metsä katoaa."
   ],
   [
    "70 g/m²",
    "Vain tämän alapuolella metsä palaa. Se on kymmenen kertaa vähemmän."
   ]
  ]
 },
 "ui": {
  "play": "Aja simulaatio",
  "pause": "Tauko",
  "settings": "Asetukset",
  "now": "Nykyinen tila",
  "otters": "Merisaukot",
  "urchins": "Merisiilit",
  "kelp": "Kelppi",
  "perKm": "per km²",
  "perM": "g per m²",
  "ofFull": "täydestä metsästä",
  "control": "Ohjaa mallia",
  "gone": "Poista merisaukot",
  "ret": "Palauta merisaukot",
  "add": "Lisää merisiilejä",
  "change": "Muuta kelppiä",
  "year": "Vuosi",
  "from": "Aloita alusta",
  "ahead": "Hyppää eteenpäin",
  "years": "vuotta",
  "chart": "Merisaukot, merisiilit ja kelppi vuosien mukaan",
  "scale": "Kaavion asteikko: 100 on {o} merisaukkoa per km², {u} g merisiilejä per m², täysi metsä.",
  "next": "Katkoviivat: mitä tapahtuu, jos mikään ei muutu.",
  "lost": "metsä katoaa",
  "back": "metsä palaa",
  "save": "Tallenna tulos",
  "saved": "Tallennettu ”Tulokset”-osioon",
  "csv": "Lataa taulukko",
  "share": "Kopioi linkki",
  "copied": "Linkki kopioitu",
  "close": "Sulje",
  "scene": "Kelppimetsä: merisaukot, merisiilit ja kelppi noudattavat mallia",
  "set": {
   "ret": "Kuinka monta merisaukkoa palautetaan",
   "orca": "Miekkavalaat syövät merisaukkoja, osuus vuodessa",
   "hunt": "Ihmiset metsästävät merisaukkoja, osuus vuodessa",
   "cull": "Ihmiset keräävät merisiilejä, osuus vuodessa",
   "kelp": "Kelppi nyt",
   "speed": "Nopeus, vuotta sekunnissa",
   "add": "Kuinka monta merisiiliä lisätään"
  },
  "ev": {
   "gone": "merisaukot poistettu",
   "ret": "merisaukot palautettu",
   "add": "merisiilit lisätty",
   "kelp": "kelppi muuttunut",
   "orca": "miekkavalaat",
   "hunt": "metsästys",
   "cull": "merisiilien kerääminen"
  },
  "st": {
   "forest": "Metsä",
   "change": "Muuttuu",
   "barren": "Paljas kallio"
  },
  "say": {
   "calm": [
    "Metsä lepää merisaukkien varassa",
    "Merisaukkoja on riittävästi, joten merisiilit pysyvät harvinaisina: {u} g/m². Poista merisaukot ja katso, mitä tapahtuu."
   ],
   "alone": [
    "Ei merisaukkoja. Metsä seisoo vielä",
    "Mikään ei pidättele merisiilejä. Nyt niitä on {u} g/m²; kun määrä on lähellä 700, metsä ei selviydy."
   ],
   "fewer": [
    "Merisaukot katoavat",
    "Jäljellä on {o} merisaukkoa/km². Merisiilit: {u} g/m²."
   ],
   "many": [
    "Metsä pysyy, mutta merisiilejä on paljon",
    "Nyt niitä on {u} g/m². Metsä katoaa, kun määrä on lähellä 700."
   ],
   "dying": [
    "Metsä kuolee",
    "Merisiilit: {u} g/m². Tämä vaihe on nopea, noin puoli vuotta."
   ],
   "growing": [
    "Metsä palaa",
    "Merisiilejä on jäljellä vähän: {u} g/m². Nuorella kelpille on aikaa kasvaa."
   ],
   "bare": [
    "Merisiilit söivät metsän",
    "Ne kuolevat nälkään mutta ovat elossa: {u} g/m². Metsä ei palaa itsestään."
   ],
   "way": [
    "Tie takaisin on pitkä",
    "Metsä tuhoutui, kun merisiilejä oli lähellä 700 g/m², ja se palaa vasta alle 70 g/m². Nyt niitä on {u}."
   ]
  }
 },
 "eco": {
  "title": "Merisaukot, merisiilit ja kelppi: miten kelppimetsä toimii",
  "description": "Kuka syö ketä kelppimetsässä, miksi merisaukot suojelevat sitä ja miksi kadonnut metsä ei palaa itsestään.",
  "h": "Metsä, jossa on kolme pelaajaa",
  "lead": "Alaskan rannikolla vedenalaisen metsän kohtalo riippuu kolmesta lenkistä. Poista ylin lenkki, niin alin lenkki romahtaa.",
  "who": [
   [
    "Merisaukko",
    "Sillä ei ole paksua rasvakerrosta, joten se pitää lämpönsä syömällä paljon: noin neljänneksen painostaan päivässä. Siellä missä merisaukkoja on runsaasti, merisiilejä on vähän."
   ],
   [
    "Merisiili",
    "Se syö kelppiä. Kun kukaan ei kerää merisiilejä, ne lisääntyvät ja syövät eläviä kasveja. Ilman ravintoa ne laihtuvat ja kuolevat nälkään, mutta voivat elää vuosia paljaalla kalliolla."
   ],
   [
    "Kelppi",
    "Suuria ruskeita leväitä, jotka muodostavat varsinaisen metsän: ne tarjoavat varjoa, suojaa ja ravintoa kaloille. Kelppi kasvaa nopeasti, mutta nuoret kasvit tarvitsevat paikan, jossa ei ole merisiilejä."
   ]
  ],
  "orcaH": "Mitä Aleuttien saarilla tapahtui",
  "orca": "1990-luvulla merisaukkojen määrä väheni siellä noin neljänneksellä joka vuosi. Tutkijat yhdistivät tämän miekkavalaisiin, jotka alkoivat syödä merisaukkoja. Merisiilit lisääntyivät, ja saarten ympärillä olleet metsät muuttuivat paljaaksi kallioiksi.",
  "twoH": "Kaksi vakaata tilaa",
  "two": [
   "Sekä kelppimetsä että paljas kallio ovat vakaita: kumpikin tila ylläpitää itseään. Siksi muutos on äkillinen ja takaisin päin kulkeminen pitkä prosessi.",
   "Metsä katoaa, kun merisiilejä on noin 700 g/m². Mutta sen palauttaminen ei onnistu pelkästään laskemalla määrä 699 grammaan. Merisiilien määrän on laskettava noin 70 grammaan, eli kymmenen kertaa pienemmäksi.",
   "Siksi elävän metsän suojelu on paljon helpompaa kuin kadonneen metsän ennallistaminen."
  ],
  "factsH": "Lukuja",
  "facts": [
   [
    "Merisaukkojen ja ravinnon tasapaino",
    "4,2 per km²"
   ],
   [
    "Yhden merisaukon päivittäinen ravinto",
    "20–33 % ruumiinpainosta"
   ],
   [
    "Metsän katoaminen",
    "noin 6 kuukautta"
   ],
   [
    "Metsän palautuminen",
    "noin 18 kuukautta sen jälkeen, kun merisiilejä on vähän"
   ]
  ],
  "askH": "Kysymyksiä",
  "ask": [
   [
    "Voiko metsä palata ilman merisaukkoja?",
    "Kyllä, jos jokin muu poistaa merisiilit, esimerkiksi ihmiset, jotka keräävät niitä. Mallissa metsä palaa, mutta se säilyy vain niin kauan kuin kerääminen jatkuu."
   ],
   [
    "Miksi ei palauteta vain muutamia merisaukkoja?",
    "Se on mahdollista, mutta se kestää kauemmin. Mallissa yksi merisaukko per km² tarvitsee noin {few} vuotta palauttaakseen metsän, ja täysi populaatio noin {back}."
   ],
   [
    "Pitäisikö tämä päteä jokaiseen mereen?",
    "Ei. Kynnysarvot on kerätty monilta rannikoilta, ja merisaukkojen määrät ovat peräisin Alaskasta. Muissa paikoissa on muita merisiilien saalistajia."
   ]
  ],
  "open": "Avaa simulaattori"
 },
 "sci": {
  "title": "Miten kelppimetsämalli toimii: yhtälöt, lähteet ja rajat",
  "description": "Yhtälöt, jokaisen vakion lähde, vertailu julkaistuihin tietoihin ja rehellinen lista siitä, mitä malli ei pysty tekemään.",
  "h": "Mihin luvut perustuvat",
  "lead": "Mallissa on kolme yhtälöä. Jokainen vakio on merkitty: julkaistu, johdettu, sovitettu tai oletettu.",
  "eqH": "Yhtälöt",
  "eq": [
   "Merisaukot: niiden määrä kasvaa ravinnon määrää määrittäviin rajoihin ja vähenee miekkavalasien ja metsästyksen vuoksi.",
   "Merisiilit: nuoret asettuvat ja aikuiset kasvavat niin kauan kuin kelppiä on saatavilla; merisaukot ja ihmiset poistavat niitä.",
   "Kelppi: se kasvaa kohti täyttä metsää ja merisiilit syövät sitä; muutama itiö saapuu aina."
  ],
  "step": "Laskenta tapahtuu selaimessasi puolen päivän askeleella.",
  "constH": "Vakiot",
  "col": [
   "Vakio",
   "Arvo",
   "Huomautus"
  ],
  "status": {
   "source": "julkaistu",
   "derived": "johdettu",
   "fitted": "sovitettu",
   "assumed": "oletus"
  },
  "consts": {
   "collapse": "Merisiilien määrä, jolloin metsä katoaa, g/m²",
   "recover": "Merisiilien määrä, jolloin metsä palautuu, g/m²",
   "otterK": "Merisaukkien tasapaino, per km²",
   "otterR": "Merisaukkien populaation kasvu, osuus vuodessa",
   "orca": "1990-luvun lasku, osuus vuodessa",
   "h": "Ylisuodatuskynnys",
   "kelpR": "Kelpin kasvunopeus, vuodessa",
   "supply": "Nuorten merisiilien saapuminen, g/m² vuodessa",
   "urchinG": "Merisiilien massan kasvu, osuus vuodessa",
   "urchinMax": "Merisiilien massan yläraja, g/m²",
   "starved": "Kasvu ilman ravintoa, osuus",
   "urchinCalm": "Merisiilien määrä merisaukkien kanssa, g/m²",
   "mass": "Merisaukon paino, kg",
   "ration": "Päivittäinen ravinto, osuus ruumiinpainosta",
   "diet": "Merisiilien osuus ravinnossa tasapainotilassa, osuus",
   "spores": "Spooreiden saapuminen, osuus vuodessa"
  },
  "checkH": "Vertailu julkaistuihin tietoihin",
  "checkCol": [
   "Mitä verrataan",
   "Julkaistu",
   "Malli",
   "Huomautus"
  ],
  "checks": [
   [
    "Metsän katoaminen, kuukautta",
    "malli on sovitettu tähän arvoon"
   ],
   [
    "Metsän palautuminen, kuukautta",
    "malli on sovitettu tähän arvoon"
   ],
   [
    "Vähistä merisiilistä ylikasvatukseen, vuotta",
    "malli on sovitettu tähän arvoon"
   ],
   [
    "Merisaukkia jäljellä kymmenen vuoden laskun jälkeen, %",
    "riippumaton tarkistus: täsmää"
   ],
   [
    "Metsän katoaminen Adakilla, vuotta",
    "riippumaton tarkistus: ei täsmää"
   ]
  ],
  "adak": "Adak-saaren metsä katosi noin seitsemän vuotta laskun alkamisen jälkeen. Mallissa se kestää kauemmin. Esitämme tämän ristiriidan sen sijaan, että piilottaisimme sen: todellisella saarella oli paikallisia olosuhteita, joita malli ei tiedä.",
  "limH": "Mitä malli ei pysty tekemään",
  "lim": [
   "Kyseessä ei ole ennuste tietylle lahdelta. Myrskyjä, lämpimää vettä, kaloja ja muita petoja ei ole huomioitu.",
   "Kynnykset ovat keskiarvoja monilta rannikoilta ja eri merisiililajeilta.",
   "Osa lähteistä on luettu tiivistelminä, ei kokonaisuudessaan. Ne on merkitty listaan."
  ],
  "srcH": "Lähteet",
  "read": {
   "text": "luettu kokonaisuudessaan",
   "summary": "luettu tiivistelmä"
  }
 },
 "res": {
  "title": "Tulokset: viisi koetta kelppi-metsässä",
  "description": "Viisi mallin laskemaa valmista koetta: ilman merisaukkoja, miekkavalaat, merisaukkien paluu, merisiilien poisto. Vertaa niitä omiin tuloksiisi.",
  "h": "Mitä kokeet osoittavat",
  "lead": "Viisi valmista ajon kestoa samalla mallilla, jokainen on {n} vuotta pitkä. Voit avata minkä tahansa niistä simulaattorissa ja muuttaa sitä.",
  "names": {
   "gone": "Merisaukot katoavat heti",
   "orca": "Miekkavalaat syövät neljännes merisaukoista vuodessa",
   "back": "Kaikki merisaukot palaavat paljaalle kalliolle",
   "few": "Yksi merisaukko per km² palaa paljaalle kalliolle",
   "cull": "Ihmiset poistavat merisiiliä, ei merisaukkoja"
  },
  "lost": "Metsä katoaa {y} vuoden kuluttua",
  "back": "Metsä palaa {y} vuoden kuluttua",
  "end": "Lopussa: {o} merisaukkoa/km², {u} g merisiiliä/m², kelppiä {k}%",
  "open": "Avaa simulaattorissa",
  "mineH": "Omat tulokseni",
  "none": "Mitään ei ole vielä tallennettu. Aja simulaatio ja paina ”Tallenna tulos”.",
  "keep": "Tallennetut tulokset säilyvät vain tässä selaimessa.",
  "del": "Poista",
  "csv": "Lataa taulukko",
  "year": "Vuosi {y}",
  "sumH": "Mitä tästä seuraa",
  "sum": [
   "Tuho tulee myöhään ja nopeasti: vuosia hiljaisuutta, sitten vain muutamia kuukausia.",
   "Paluumatka riippuu siitä, kuinka monta merisaukkoa palaa.",
   "Merisiilien kerääminen auttaa vain niin kauan kuin sitä jatketaan."
  ]
 },
 "pages": {
  "about": [
   "Tietoa BioSpherestä",
   "BioSphere näyttää, kuinka yksi laji pitää koko ekosysteemin koossa. Muuta merta, niin malli laskee seuraukset.",
   "Malli perustuu julkaistuun tutkimukseen. Jokaisella vakioarvolla on lähde tai merkintä siitä, että olemme itse arvioineet sen.",
   "Vesialueen kuvat on luotu tekoälyllä, ja ne ovat kuvitusta. Merisaukkojen, merisiilien ja kasvien määrä kuvassa perustuu laskentaan.",
   "Sivusto on ilmainen eikä se vaadi tiliä. Se on osa Disserio-projektia."
  ],
  "privacy": [
   "Tietosuoja",
   "Sivustolla ei ole tilejä, eikä se kysy nimeäsi tai sähköpostiasi.",
   "Laskenta tapahtuu selaimessasi. Tallennetut tulokset ja valittu kieli säilyvät vain laitteellasi; voit poistaa ne selaimen asetuksista.",
   "Cloudflare toimittaa sivut ja näkee teknisiä tietoja, kuten IP-osoitteen. Se auttaa valitsemaan kielen maan perusteella."
  ],
  "contact": [
   "Ota yhteyttä",
   "Löysitkö virheen luvuissa tai käännöksessä? Kirjoita meille, niin tarkistamme ja korjaamme sen.",
   "Sähköposti: info@soavtor.org"
  ]
 },
 "nf": [
  "Sivu on ajautunut pois virtauksen mukana",
  "Tällaista sivua ei ole. Metsä on edelleen paikallaan.",
  "Simulaattoriin"
 ]
};
