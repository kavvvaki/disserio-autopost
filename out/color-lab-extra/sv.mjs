// Swedish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Hur man använder det",
 "faq": "Frågor",
 "tools": {
  "palette": {
   "p": [
    "Välj en basfärg och ett schema, eller tryck på knappen för att få ett slumpmässigt set. Lås de nyanser du gillar genom att kopiera dem: sidans adress sparar paletten, så länken kan skickas till en kollega.",
    "Börja med en huvudfärg, lägg till en lugn neutral färg och spara den starkaste nyansen till knappar och accenter. En vanlig proportion är 60 procent bakgrund, 30 procent sekundärfärg och 10 procent accent."
   ],
   "q": [
    [
     "Hur många färger behöver en webbplats?",
     "Vanligtvis en huvudfärg, en accentfärg, två eller tre neutrala färger och separata färger för framgång och fel. Resten är ljusare och mörkare steg av samma färger."
    ],
    [
     "Vad är skillnaden mellan scheman?",
     "Komplementfärger står mitt emot varandra och skapar stark kontrast. Analoga färger ligger bredvid varandra och ser lugna ut. En triad är tre färger med lika avstånd: livfullt, men det krävs en dominant färg."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Ställ in textfärg och bakgrund: kontrastförhållandet ändras direkt, från 1:1 (osynlig) till 21:1 (svart på vitt). Förhandsvisningen visar stor och vanlig text.",
    "WCAG kräver minst 4,5:1 för vanlig text och 3:1 för stor text, ikoner och knappkanter. Den strikta AAA-nivån kräver 7:1."
   ],
   "q": [
    [
     "Vad räknas som stor text?",
     "Från 24 pixlar, eller från cirka 19 pixlar om texten är fet."
    ],
    [
     "Färgen är en del av varumärket men godkänns inte. Vad kan jag göra?",
     "Använd den för stora rubriker och dekoration, och välj ett mörkare eller ljusare steg av samma nyans för texten. Ofta räcker det att ändra ljusstyrkan med 10 procent."
    ]
   ]
  },
  "converter": {
   "p": [
    "Skriv in en färg i vilket format som helst: HEX, rgb(), hsl(), oklch() eller ett CSS-namn. Alla andra notationer visas nedan, var och en med en kopieringsknapp.",
    "HEX och RGB beskriver ljus på en skärm. HSL är praktiskt när du vill ha ”samma men ljusare”. OKLCH gör detta jämnare: två färger med samma ljusstyrka ser faktiskt lika ljusa ut."
   ],
   "q": [
    [
     "Varför skiljer sig den tryckta färgen?",
     "En skärm lyser, färg reflekterar bara. CMYK-värdena här är en enkel beräkning utan skrivarprofil; be tryckeriet om deras profil och ett provtryck."
    ],
    [
     "Kan jag använda OKLCH i CSS nu?",
     "Ja, alla moderna webbläsare stödjer det. För mycket gamla webbläsare, lägg till en HEX-rad före."
    ]
   ]
  },
  "picker": {
   "p": [
    "Släpp in ett foto eller en skärmdump. Vi hittar huvudfärgerna, och ett klick på bilden hämtar färgen från just den punkten.",
    "Bilden stannar i din webbläsare: inget laddas upp, så även arbetsfiler är säkra här."
   ],
   "q": [
    [
     "Varför är den valda nyansen inte den jag ser?",
     "Ett foto har brus och ljus: närliggande pixlar skiljer sig åt. Klicka några gånger i närheten eller välj en färg från den hittade paletten, som redan är genomsnittlig."
    ],
    [
     "Vilka format fungerar?",
     "JPEG, PNG, WebP, GIF och allt annat som din webbläsare kan öppna."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Välj två eller tre färger och en vinkel, kopiera sedan den färdiga CSS-koden.",
    "Jämför de två lägena. I sRGB möts blått och gult i en grå mitt; i OKLCH går övergången genom livfulla färger och behåller sin ljusstyrka."
   ],
   "q": [
    [
     "Hur undviker jag synliga ränder?",
     "Välj färger som inte ligger för nära varandra, lägg till en tredje i mitten eller lite brus ovanpå."
    ],
    [
     "Kommer texten att vara läsbar på en gradient?",
     "Kontrollera kontrasten mot den ljusaste och mörkaste änden. Om någon av dem inte godkänns, lägg ett halvtransparent lager under texten."
    ]
   ]
  }
 }
};
