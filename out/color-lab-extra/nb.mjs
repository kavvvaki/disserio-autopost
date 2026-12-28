// Norwegian Bokmål. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Slik bruker du den",
 "faq": "Spørsmål",
 "tools": {
  "palette": {
   "p": [
    "Velg en grunnfarge og en fargeside, eller trykk på knappen for å få et tilfeldigsett. Lås nyansene du liker ved å kopiere dem: sideadressen husker paletten, slik at lenken kan sendes til en kollega.",
    "Start med én hovedfarge, legg til en rolig nøytral farge og spar den sterkeste nyansen til knapper og aksenter. En vanlig proporsjon er 60 prosent bakgrunn, 30 prosent sekundærfarge og 10 prosent aksent."
   ],
   "q": [
    [
     "Hvor mange farger trenger et nettsted?",
     "Vanligvis én hovedfarge, én aksentfarge, to eller tre nøytrale farger samt egne farger for suksess og feil. Resten er lysere og mørkere trinn av de samme fargene."
    ],
    [
     "Hva er forskjellen mellom fargesidene?",
     "Komplementærfarger står mot hverandre og skiller seg tydelig ut. Analoge farger er nabofarger og ser roligere ut. En triade er tre farger med lik avstand imellom: levende, men den trenger en leder."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Still inn tekstfarge og bakgrunn: Forholdet endrer seg med en gang, fra 1:1 (usynlig) til 21:1 (svart på hvitt). Forhåndsvisningen viser stor og vanlig tekst.",
    "WCAG krever minst 4,5:1 for vanlig tekst og 3:1 for stor tekst, samt for ikoner og knappekanter. Det strenge AAA-nivået krever 7:1."
   ],
   "q": [
    [
     "Hva regnes som stor tekst?",
     "Fra 24 piksler, eller fra ca. 19 piksler hvis den er fet."
    ],
    [
     "Fargen er en del av merkevaren, men består ikke testen. Hva kan jeg gjøre?",
     "Behold den til store overskrifter og dekor, og velg et mørkere eller lysere trinn av samme fargetone for teksten. Ofte holder det å flytte lysstyrken med 10 prosent."
    ]
   ]
  },
  "converter": {
   "p": [
    "Skriv inn en farge i et vilkårlig format: HEX, rgb(), hsl(), oklch() eller et CSS-navn. Alle de andre notasjonene vises nedenfor, hver med sin egen kopieringsknapp.",
    "HEX og RGB beskriver lys på en skjerm. HSL er praktisk når du vil ha «det samme, bare lysere». OKLCH gjør det jevnere: to farger med samme lysstyrke ser virkelig like lyse ut."
   ],
   "q": [
    [
     "Hvorfor er den utskrevne fargen annerledes?",
     "En skjerm lyser, maling reflekterer bare. CMYK-verdiene her er en enkel utregning uten skriverprofil; be trykkeriet om deres profil og et prøvetrykk."
    ],
    [
     "Kan jeg bruke OKLCH i CSS nå?",
     "Ja, alle moderne nettlesere forstår det. For svært gamle nettlesere setter du en HEX-linje før."
    ]
   ]
  },
  "picker": {
   "p": [
    "Slipp inn et bilde eller et skjermbilde. Vi finner hovedfargene, og et klikk på bildet henter fargen fra akkurat det punktet.",
    "Bildet forblir i nettleseren din: ingenting lastes opp, slik at arbeidsfiler er trygge her også."
   ],
   "q": [
    [
     "Hvorfor er den plukkede nyansen en annen enn den jeg ser?",
     "Et bilde har støy og lys: nabopiksler er forskjellige. Klikk noen ganger i nærheten eller ta en farge fra den funnede paletten, som allerede er utjevnet."
    ],
    [
     "Hvilke formater passer?",
     "JPEG, PNG, WebP, GIF og alt annet som nettleseren din kan åpne."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Velg to eller tre farger og en vinkel, og kopier deretter den ferdige CSS-koden.",
    "Sammenlign de to modusene. I sRGB møtes blått og gult i en grå midte; i OKLCH går overgangen gjennom livlige farger og beholder lysstyrken."
   ],
   "q": [
    [
     "Hvordan unngår jeg synlige striper?",
     "Velg farger som ikke er for nær hverandre, legg til en tredje farge i midten eller litt støy på toppen."
    ],
    [
     "Vil teksten være lesbar på en fargeovergang?",
     "Sjekk kontrasten mot den lyseste og mørkeste enden. Hvis en av dem feiler, legger du et halvgjennomsiktig lag under teksten."
    ]
   ]
  }
 }
};
