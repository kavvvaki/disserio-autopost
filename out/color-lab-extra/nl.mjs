// Dutch. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Hoe te gebruiken",
 "faq": "Veelgestelde vragen",
 "tools": {
  "palette": {
   "p": [
    "Kies een basiskleur en een schema, of druk op de knop voor een willekeurige set. Zet de tinten die je leuk vindt vast door ze te kopiëren: de URL van de pagina bewaart het palet, dus de link kan naar een collega worden gestuurd.",
    "Begin met één hoofdkleur, voeg een rustige neutrale kleur toe en bewaar de felste tint voor knoppen en accenten. Een gebruikelijke verhouding is 60 procent achtergrond, 30 procent secundaire kleur en 10 procent accent."
   ],
   "q": [
    [
     "Hoeveel kleuren heeft een website nodig?",
     "Meestal één hoofdkleur, één accentkleur, twee of drie neutrale kleuren en aparte kleuren voor succes en foutmeldingen. De rest zijn lichtere en donkere stappen van dezelfde kleuren."
    ],
    [
     "Wat is het verschil tussen de schema's?",
     "Complementaire kleuren staan tegenover elkaar en contrasteren sterk. Analoge kleuren zijn buren en ogen rustig. Een triade bestaat uit drie kleuren op gelijke afstand: levendig, maar er is één hoofdkleur nodig."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Stel de tekstkleur en de achtergrond in: de ratio verandert direct, van 1:1 (onzichtbaar) tot 21:1 (zwart op wit). De preview toont zowel grote als gewone tekst.",
    "WCAG vereist minimaal 4,5:1 voor gewone tekst en 3:1 voor grote tekst, iconen en knopranden. Het strikte AAA-niveau vereist 7:1."
   ],
   "q": [
    [
     "Wat wordt beschouwd als grote tekst?",
     "Vanaf 24 pixels, of vanaf ongeveer 19 pixels als de tekst vetgedrukt is."
    ],
    [
     "De kleur hoort bij het merk, maar voldoet niet aan de eisen. Wat kan ik doen?",
     "Gebruik de kleur voor grote koppen en decoratie, en kies een donkerdere of lichtere stap van dezelfde tint voor de tekst. Vaak is het verschuiven van de helderheid met 10 procent voldoende."
    ]
   ]
  },
  "converter": {
   "p": [
    "Typ een kleur in elk gewenst formaat: HEX, rgb(), hsl(), oklch() of een CSS-naam. Alle andere notaties verschijnen hieronder, elk met een kopieerknop.",
    "HEX en RGB beschrijven licht op een scherm. HSL is handig als je 'dezelfde, maar dan lichter' wilt. OKLCH doet dit gelijkmatiger: twee kleuren met dezelfde helderheid zien er echt even licht uit."
   ],
   "q": [
    [
     "Waarom wijkt de gedrukte kleur af?",
     "Een scherm geeft licht, inkt reflecteert alleen. De CMYK-waarden hier zijn een eenvoudige berekening zonder printerprofiel; vraag het drukkerij om hun profiel en een proefdruk."
    ],
    [
     "Kan ik OKLCH nu al gebruiken in CSS?",
     "Ja, alle huidige browsers begrijpen het. Gebruik voor zeer oude browsers een HEX-regel erboven."
    ]
   ]
  },
  "picker": {
   "p": [
    "Sleep een foto of screenshot erin. We vinden de hoofdkleuren, en een klik op de afbeelding pakt de kleur van dat specifieke punt.",
    "De afbeelding blijft in je browser: er wordt niets geüpload, dus werkbestanden zijn hier ook veilig."
   ],
   "q": [
    [
     "Waarom is de gekozen tint niet de kleur die ik zie?",
     "Een foto heeft ruis en lichtinval: naburige pixels verschillen. Klik een paar keer in de buurt of neem een kleur uit het gevonden palet, dat is al gemiddeld."
    ],
    [
     "Welke formaten worden ondersteund?",
     "JPEG, PNG, WebP, GIF en alles wat je browser kan openen."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Kies twee of drie kleuren en een hoek, en kopieer daarna de kant-en-klare CSS.",
    "Vergelijk de twee modi. In sRGB ontmoeten blauw en geel elkaar in een grijs midden; in OKLCH gaat de overgang via levendige kleuren en behoudt het de helderheid."
   ],
   "q": [
    [
     "Hoe voorkom ik zichtbare strepen?",
     "Kies kleuren die niet te dicht bij elkaar liggen, voeg een derde kleur in het midden toe of voeg een beetje ruis toe."
    ],
    [
     "Is de tekst leesbaar op een gradiënt?",
     "Controleer het contrast met het lichtste en het donkerste uiteinde. Als een van beide niet voldoet, plaats dan een halftransparante laag onder de tekst."
    ]
   ]
  }
 }
};
