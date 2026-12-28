// Latvian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Kā to izmantot",
 "faq": "Jautājumi",
 "tools": {
  "palette": {
   "p": [
    "Izvēlieties pamatkrāsu un shēmu vai nospiediet pogu, lai saņemtu nejaušu kopumu. Atbloķējiet patīkamās toņus, kopējot tos: lapas adrese saglabā paleti, tāpēc saiti var nosūtīt kolēģim.",
    "Sāciet ar vienu galvenajo krāsu, pievienojiet mierīgu neitrālu un patītāko toni atstājiet pogām un akcentiem. Parastā proporcija ir 60% fons, 30% otrā krāsa, 10% akcenti."
   ],
   "q": [
    [
     "Cik krāsu ir nepieciešamas tīmekļa vietnei?",
     "Parasti viena galvenā krāsa, viens akcenti, divi vai trīs neitrāli un atsevišķas krāsas veiksmēm un kļūdām. Pārējie ir attiecīgo krāsu gaišāki un tumšāki soļi."
    ],
    [
     "Kāda ir atšķirība starp shēmām?",
     "Komplementārās krāsas atrodas pretēji un spēcīgi kontrastē. Analogais krāsas ir kaimiņi un izskatās mierīgi. Triāda ir trīs krāsas vienādas attālumā: dzīvīga, bet tai ir nepieciešams viens līderis."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Norādiet teksta krāsu un fona krāsu: attiecība mainās uzreiz, no 1:1 (neparādās) līdz 21:1 (melns uz balta). Priekšskatījumā redzams liels un parasts teksts.",
    "WCAG prasa vismaz 4,5:1 parastam tekstam un 3:1 lielam tekstam, kā arī ikonām un pogu apmalām. Stingrais AAA līmenis prasa 7:1."
   ],
   "q": [
    [
     "Kas tiek uzskatīts par lielu tekstu?",
     "No 24 pikseļiem vai aptuveni no 19 pikseļiem, ja tas ir treknraksts."
    ],
    [
     "Krāsa ir zīmola sastāvdaļa, bet tā neiet cauri pārbaudei. Ko man darīt?",
     "Atstājiet to lieliem virsrakstiem un dekorācijām, bet tekstam izmantojiet tumšāku vai gaišāku tās pašas toņa soļu. Bieži vien pietiek ar gaišuma maiņu par 10%."
    ]
   ]
  },
  "converter": {
   "p": [
    "Ievadiet krāsu jebkurā formātā: HEX, rgb(), hsl(), oklch() vai CSS nosaukumā. Visi pārējie formāti parādīsies zemāk, katram ar kopēšanas pogu.",
    "HEX un RGB apraksta gaismu ekrānā. HSL ir ērti, ja vēlaties \"tādu pašu, bet gaišāku\". OKLCH to dara vienmērīgāk: divas krāsas ar vienādu gaišumu tiešām izskatās vienādas gaišas."
   ],
   "q": [
    [
     "Kāpēc drukātā krāsa atšķiras?",
     "Ekrāns spīd, krāsa tikai atspīd. CMYK vērtības šeit ir vienkāršs aprēķins bez printera profila; jautājiet drukātavā par viņu profilu un paraugu."
    ],
    [
     "Vai es tagad varu izmantot OKLCH CSS?",
     "Jā, visas mūsdienu pārlūkprogrammas to saprot. Ļoti vecajām pārlūkprogrammām pievienojiet HEX rindu pirms tās."
    ]
   ]
  },
  "picker": {
   "p": [
    "Ievietojiet fotoattēlu vai ekrānuzņēmumu. Mēs atradsim tā galvenās krāsas, un noklikšķināšana uz attēla ņem krāsu tieši no šīs vietas.",
    "Attēls paliek jūsu pārlūkprogrammā: nekas netiek augšupelpē, tāpēc darba faili šeit arī ir droši."
   ],
   "q": [
    [
     "Kāpēc izvēlētais tonis nav tas, ko es redzu?",
     "Fotoattēlā ir šums un gaismas: kaimiņpikseļi atšķiras. Noklikšķiniet dažas reizes blakus vai ņemiet krāsu no atradītās paletes, kas ir jau vidējā."
    ],
    [
     "Kuri formāti ir piemēroti?",
     "JPEG, PNG, WebP, GIF un viss cits, ko jūsu pārlūkprogramma var atvērt."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Izvēlieties divas vai trīs krāsas un leņķi, tad nokopējiet gatavo CSS.",
    "Salīdziniet abus režīmus. sRGB zilais un dzeltens satiekas pelēkā vidū; OKLCH pāreja iet cauri dzīvām krāsām un saglabā savu gaišumu."
   ],
   "q": [
    [
     "Kā izvairīties no redzamām stripām?",
     "Nāciet krāsas, kas nav pārāk tuvu viena citai, pievienojiet trešo vidū vai nedaudz šuma virsū."
    ],
    [
     "Vai teksts būs lasāms uz gradienta?",
     "Pārbaudiet kontrastu ar visgaišāko un tumšāko galu. Ja viens no tiem neiet cauri, ievietojiet daļēji caurspīdīgu slāņu zem teksta."
    ]
   ]
  }
 }
};
