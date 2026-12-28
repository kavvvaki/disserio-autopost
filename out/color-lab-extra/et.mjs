// Estonian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Kuidas seda kasutada",
 "faq": "Küsimused",
 "tools": {
  "palette": {
   "p": [
    "Valige põhivärv ja skeem või vajutage nuppu ja saage juhuslik komplekt. Lukustage meeldivad toonid neid kopeerides: lehe aadress salvestab paleti, nii et lingi saab kolleegile saata.",
    "Alustage ühest põhivärvist, lisage rahulik neutraalne toon ning jätke kõige heledam toon nuppude ja aktsentide jaoks. Harilik proportsioon on 60 protsenti tausta, 30 protsenti teist värvi ja 10 protsenti aktsenti."
   ],
   "q": [
    [
     "Mitut värvi on veebisaidile vaja?",
     "Tavaliselt ühte põhivärvi, ühte aktsentvärvi, kahte või kolme neutraalset värvi ning eraldi värve õnnestumise ja vea jaoks. Ülejäänu on samade värvide heledamad ja tumedamad astmed."
    ],
    [
     "Mis vahe on skeemidel?",
     "Täiendavad värvid asuvad üksteise vastas ja vaidlevad valjult. Analoogsed on naabrid ja mõjuvad rahulikult. Kolmik ehk triaad on kolm värvi võrdsel kaugusel: elav, kuid vajab ühte liidrit."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Määrake tekstivärv ja taust: suhe muutub kohe, alates 1:1-st (nähtamatu) kuni 21:1-ni (must valgel). Eelvaade näitab suurt ja tavalist teksti.",
    "WCAG nõuab tavalise teksti puhul vähemalt 4,5:1 ning suure teksti, ikoonide ja nuppude äärte puhul 3:1. Range AAA-tase vajab 7:1."
   ],
   "q": [
    [
     "Millist teksti loetakse suureks?",
     "Alates 24 pikslist või umbes 19 pikslist, kui see on paksus kirjas."
    ],
    [
     "Värv kuulub brändi juurde, kuid ei läbi kontrolli. Mida teha?",
     "Jätke see suurte pealkirjade ja kujunduse jaoks ning võtke teksti jaoks sama tooni tumedam või heledam aste. Sageli piisab heleduse muutmisest 10 protsendi võrra."
    ]
   ]
  },
  "converter": {
   "p": [
    "Sisestage värv mis tahes kujul: HEX, rgb(), hsl(), oklch() või CSS-i nimi. Kõik muud kirjed ilmuvad allpool ja igalühel on kopeerimisnupp.",
    "HEX ja RGB kirjeldavad ekraanivalgust. HSL on mugav siis, kui soovite „sama, aga heledamat“. OKLCH teeb seda ühtlasemalt: kaks sama heledusega värvi näevad tõesti välja ühtviisi heledad."
   ],
   "q": [
    [
     "Miks prinditud värv erineb?",
     "Ekraan helendab, värvaine ainult peegeldab. CMYK-väärtused on siin lihtne arvutus ilma printeriprofiilita; küsige trükikojalt nende profiili ja proovitrükki."
    ],
    [
     "Kas OKLCH-d saab nüüd CSS-is kasutada?",
     "Jah, kõik kaasaegsed brauserid saavad sellest aru. Väga vanade jaoks pange enne seda HEX-rida."
    ]
   ]
  },
  "picker": {
   "p": [
    "Lohistage sisse foto või ekraanipilt. Me leiame selle põhivärvid ja pildil klikkimine võtab täpselt selle punkti värvi.",
    "Pilt jääb teie brauserisse: midagi ei laeta üles, nii et töölaiendid on ka siin turvalised."
   ],
   "q": [
    [
     "Miks valitud toon ei ole see, mida ma näen?",
     "Fotol on müra ja valgus: naaberpiksli erinevad. Klikkige läheduses paar korda või võtke värv leitud paletist, mis on juba keskmistatud."
    ],
    [
     "Millised formaadid sobivad?",
     "JPEG, PNG, WebP, GIF ja kõik muu, mida teie brauser suudab avada."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Valige kaks või kolm värvi ja nurk ning kopeerige seejärel valmis CSS.",
    "Võrrelge kahte režiimi. sRGB-s kohtuvad sinine ja kollane hallis keskkohas; OKLCH-s kulgeb üleminek läbi elavate värvide ja hoiab oma heledust."
   ],
   "q": [
    [
     "Kuidas vältida nähtavaid triipe?",
     "Võtke värvid, mis ei ole üksteisele liiga lähedal, lisage keskele kolmas või natuke müra peale."
    ],
    [
     "Kas tekst on gradiendil loetav?",
     "Kontrollige kontrasti kõige heledama ja kõige tumedama servaga. Kui kumbki ei läbi kontrolli, pange teksti alla poolläbipaistev kiht."
    ]
   ]
  }
 }
};
