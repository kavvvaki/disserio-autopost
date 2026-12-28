// Finnish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Käyttöohje",
 "faq": "Usein kysytyt kysymykset",
 "tools": {
  "palette": {
   "p": [
    "Valitse perusväri ja värisarja tai paina nappia ja arvo satunnainen yhdistelmä. Lukitse mieleiset sävyt kopioimalla ne: sivun osoite tallentaa paletin, joten linkin voi lähettää kollegalle.",
    "Aloita yhdellä päävärillä, lisää rauhallinen neutraali väri ja jätä kirkkain sävy painikkeille ja tehosteille. Yleinen suhde on 60 prosenttia taustaa, 30 prosenttia toista väriä ja 10 prosenttia tehostetta."
   ],
   "q": [
    [
     "Kuinka monta väriä verkkosivusto tarvitsee?",
     "Yleensä tarvitaan yksi pääväri, yksi tehosteväri, kaksi tai kolme neutraalia väriä sekä omat värit onnistumiselle ja virheille. Loput ovat samojen värien vaaleampia ja tummempia sävyaskelmia."
    ],
    [
     "Miten värisarjat eroavat toisistaan?",
     "Vastavärit ovat vastapäätä toisiaan ja erottuvat voimakkaasti. Vastaavat värit ovat vierekkäin ja näyttävät rauhallisilta. Kolmisointu eli triadi on kolme väriä tasaisin välimatkoin: eläväinen, mutta se vaatii yhden johtavan värin."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Aseta tekstin väri ja tausta: suhde muuttuu heti välillä 1:1 (ei näy) ja 21:1 (musta valkoisella) välillä. Esikatselu näyttää isoa ja tavallista tekstiä.",
    "WCAG vaatii vähintään suhdetta 4,5:1 tavalliselle tekstille sekä 3:1 isolle tekstille, kuvakkeille ja painikkeiden reunoille. Tiukka AAA-taso vaatii suhdetta 7:1."
   ],
   "q": [
    [
     "Mikä lasketaan isoksi tekstiksi?",
     "Vähintään 24 pikseliä tai noin 19 pikseliä, jos teksti on lihavoitu."
    ],
    [
     "Brändiväri ei läpäise kontrastitarkistusta. Mitä voin tehdä?",
     "Käytä sitä suurissa otsikoissa ja koristeissa, mutta valitse tekstille saman sävyn tummempi tai vaaleampi askelma. Usein riittää, että vaaleutta siirtää 10 prosenttia."
    ]
   ]
  },
  "converter": {
   "p": [
    "Kirjoita väri missä tahansa muodossa: HEX, rgb(), hsl(), oklch() tai CSS-nimellä. Kaikki muut esitystavat ilmestyvät alapuolelle, ja jokaisella on oma kopiointipainike.",
    "HEX ja RGB kuvaavat näytön valoa. HSL on kätevä, kun haluat ”saman mutta vaaleamman”. OKLCH tekee sen tasaisemmin: kaksi väriä, joilla on sama vaaleus, näyttävät todella yhtä vaaleilta."
   ],
   "q": [
    [
     "Miksi tulostettu väri eroaa ruudun väristä?",
     "Näyttö loistaa, maali vain heijastaa. CMYK-arvot ovat tässä yksinkertainen laskelma ilman tulostinprofiilia. Pyydä painotalolta heidän profiilinsa ja vedoksensa."
    ],
    [
     "Voinko käyttää OKLCH:tä CSS:ssä jo nyt?",
     "Kyllä, kaikki nykyiset selaimet ymmärtävät sitä. Laita hyvin vanhoja selaimia varten HEX-määritys ennen sitä."
    ]
   ]
  },
  "picker": {
   "p": [
    "Pudota valokuva tai kuvakaappaus tähän. Etsimme sen päävärit, ja kuvan klikkaaminen nappaa värin kyseisestä kohdasta.",
    "Kuva pysyy selaimessasi eikä sitä lähetetä minnekään, joten työtiedostot ovat täällä turvassa."
   ],
   "q": [
    [
     "Miksi poimittu sävy ei ole sama kuin näen?",
     "Valokuvassa on kohinaa ja valoa, ja vierekkäiset pikselit eroavat toisistaan. Napsauta muutaman kerran läheltä tai ota väri löytyneestä paletista, joka on jo keskiarvoistettu."
    ],
    [
     "Mitkä tiedostomuodot käyvät?",
     "JPEG, PNG, WebP, GIF ja kaikki muut, jotka selaimesi osaa avata."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Valitse kaksi tai kolme väriä sekä kulma, ja kopioi valmis CSS.",
    "Vertaa kahta tilaa. sRGB:ssä sininen ja keltainen kohtaavat harmaassa keskikohdassa; OKLCH:ssä liuku kulkee elävien värien kautta eikä menetä kirkkauttaan."
   ],
   "q": [
    [
     "Miten vältän näkyvät raidat?",
     "Älä valitse liian lähellä toisiaan olevia värejä, vaan lisää kolmas väri keskelle tai hieman kohinaa päälle."
    ],
    [
     "Näkyykö teksti liu'un päällä?",
     "Tarkista kontrasti vaaleimman ja tummimman reunan kanssa. Jos jompikumpi epäonnistuu, laita tekstin alle puoliläpinäkyvä kerros."
    ]
   ]
  }
 }
};
