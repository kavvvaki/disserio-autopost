// Hungarian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Hogyan használd",
 "faq": "Gyakori kérdések",
 "tools": {
  "palette": {
   "p": [
    "Válassz egy alap színt és egy skémát, vagy kattints a gombra a véletlenszerű készletért. A kedvenc árnyalatokat másolással rögzítheted: az oldal címe megőrzi a palettát, így a link továbbíthető egy kollégának.",
    "Kezdj egy fő színnel, adj hozzá egy nyugodt, semleges színt, a legvilágosabb árnyalatot pedig hagyd gombokhoz és akcentusokhoz. Egy gyakori arány: 60% háttér, 30% második szín, 10% akcentus."
   ],
   "q": [
    [
     "Hány színre van szükség egy weboldalhoz?",
     "Általában egy fő szín, egy akcentus, kettő vagy három semleges szín, valamint külön színek a sikeres és hibás állapotokhoz. A többi ugyanazon a színen belüli világosabb és sötétebb tónus."
    ],
    [
     "Milyen a különbség a skémák között?",
     "A komplementer színek egymással szemben állnak és \"hangosan vitatkoznak\". Az analóg színek szomszédok, és nyugodtan hatnak. A triád három, egyenletes távolságban lévő színt jelent: élénk, de szüksége van egy vezető színre."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Állítsa be a szöveg színét és a hátteret: az arány azonnal változik, 1:1-től (láthatatlan) 21:1-ig (fekete fehér alapon). Az előnézetben nagy és normál méretű szöveg látható.",
    "A WCAG legalább 4,5:1 arányt kér a normál szöveghez, és 3:1-t a nagy szöveghez, valamint az ikonokhoz és a gombszélekhez. A szigorú AAA szinthez 7:1 szükséges."
   ],
   "q": [
    [
     "Mit számít nagy szövegnek?",
     "24 pixeltől, vagy körülbelül 19 pixeltől, ha félkövér."
    ],
    [
     "A szín része a márkanévnek, de nem megy át az ellenőrzésen. Mit tehetek?",
     "Tartsa meg a nagy címekhez és a dekorációkhoz, a szöveghez pedig válasszon egy sötétebb vagy világosabb árnyalatot ugyanabból a tónusból. Gyakran elég a fényességet 10 százalékkal módosítani."
    ]
   ]
  },
  "converter": {
   "p": [
    "Írja be a színt bármilyen formátumban: HEX, rgb(), hsl(), oklch() vagy egy CSS név. A többi jelölés alul megjelenik, mindegyik mellett egy másolás gombbal.",
    "A HEX és az RGB a képernyőn megjelenő fényt írja le. Az HSL hasznos, ha „ugyanazt, de világosabban” szeretné. Az OKLCH egyenletesebben működik: két azonos fényességű szín valóban egyformán világosnak tűnik."
   ],
   "q": [
    [
     "Miért eltér a nyomtatott szín?",
     "A képernyő sugárzik, a festék csak visszaveri a fényt. A CMYK értékek itt egyszerű számítások egy nyomtatóprofil nélkül; kérje a nyomdától a profilját és egy próbanyomatot."
    ],
    [
     "Használhatom már az OKLCH-t a CSS-ben?",
     "Igen, minden modern böngésző támogatja. A nagyon régebbiek számára tegyen egy HEX sort elé."
    ]
   ]
  },
  "picker": {
   "p": [
    "Húzzon ide egy fotót vagy egy képernyőfotót. Kinyerítjük a fő színeket, a képre való kattintással pedig kiválaszthatja a pontos színt.",
    "A kép a böngészőben marad: semmi sem kerül feltöltésre, így a munkafájlok is biztonságban vannak."
   ],
   "q": [
    [
     "Miért nem azt az árnyalatot kapom, amit látok?",
     "A fotóban zaj és fények vannak: a szomszédos pixelek eltérnek. Kattintson hányszor a közelbe, vagy válasszon egy színt a generált, már átlagosított palettából."
    ],
    [
     "Milyen formátumok alkalmasak?",
     "JPEG, PNG, WebP, GIF és minden egyéb, amit a böngészője képes megnyitni."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Válassz két vagy három színt és egy szöget, majd másold ki a kész CSS-t.",
    "Hasonlítsd össze a két módot. Az sRGB-ben a kék és a sárga szürke közt találkozik; az OKLCH-ben az átmenet élénk színeken keresztül vezet, megőrizve a fényességet."
   ],
   "q": [
    [
     "Hogyan kerülhető el a látható csíkozás?",
     "Válassz olyan színeket, amik nem állnak túl közel egymáshoz, adj hozzá egy harmadikat a középhez, vagy egy kevés zajt a tetejére."
    ],
    [
     "Olvasmányos lesz-e a szöveg a gradiensen?",
     "Ellenőrizd a kontrasztot a legvilágosabb és a legsötétebb végponttal. Ha valamelyik nem megfelelő, tegyél egy félátlátszó réteget a szöveg alá."
    ]
   ]
  }
 }
};
