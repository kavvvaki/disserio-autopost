// Romanian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Cum se folosește",
 "faq": "Întrebări frecvente",
 "tools": {
  "palette": {
   "p": [
    "Alege o culoare de bază și o schemă sau apasă butonul pentru a obține un set aleatoriu. Fixează nuanțele preferate prin copiere: adresa paginii păstrează paleta, astfel încât link-ul poate fi trimis unui coleg.",
    "Începe cu o singură culoare principală, adaugă un neutru calm și lasă cea mai strălucitoare nuanță pentru butoane și accente. O proporție obișnuită este 60% fundal, 30% a doua culoare, 10% accent."
   ],
   "q": [
    [
     "Câte culori are nevoie un site web?",
     "De obicei, o culoare principală, un accent, două sau trei neutre și culori separate pentru succes și eroare. Restul sunt etape mai deschise și mai închise ale aceluiași culori."
    ],
    [
     "Care este diferența dintre scheme?",
     "Culorile complementare stau una opusă celeilalte și „se contrazic” puternic. Cele analoge sunt vecine și par calme. O triadă înseamnă trei culori la o distanță egală: este vie, dar are nevoie de un lider."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Setează culoarea textului și fundalul: raportul se schimbă imediat, de la 1:1 (invizibil) la 21:1 (negru pe alb). Previzualizarea arată text mare și text obișnuit.",
    "WCAG solicită cel puțin 4,5:1 pentru textul obișnuit și 3:1 pentru textul mare, precum și pentru pictograme și margini de butoane. Nivelul strict AAA necesită 7:1."
   ],
   "q": [
    [
     "Ce este considerat text mare?",
     "De la 24 pixeli sau de la aproximativ 19 pixeli dacă este îngroșat (bold)."
    ],
    [
     "Culoarea este parte din brand, dar nu trece testul. Ce pot face?",
     "Păstrează-o pentru titluri mari și decorațiuni și folosește o etapă mai închisă sau mai deschisă a aceleiași nuanțe pentru text. Adesea, o modificare a luminozității cu 10% este suficientă."
    ]
   ]
  },
  "converter": {
   "p": [
    "Introdu o culoare sub orice formă: HEX, rgb(), hsl(), oklch() sau un nume CSS. Toate celelalte notații vor apărea dedesubt, fiecare cu un buton de copiere.",
    "HEX și RGB descriu lumina de pe un ecran. HSL este util când vrei „aceeași culoare, dar mai deschisă”. OKLCH face acest lucru mai uniform: două culori cu aceeași luminozitate par într-adevăr la fel de deschise."
   ],
   "q": [
    [
     "De ce diferă culoarea imprimată?",
     "Ecranul luminează, în timp ce tinta doar reflectă lumina. Valorile CMYK de aici sunt un calcul simplu, fără un profil de imprimantă; cere tipografiei profilul său și o probă de culoare."
    ],
    [
     "Pot folosi OKLCH în CSS acum?",
     "Da, toate browserele actuale îl înțeleg. Pentru cele foarte vechi, adaugă o linie cu HEX deasupra."
    ]
   ]
  },
  "picker": {
   "p": [
    "Trage o fotografie sau o captură de ecran. Vom găsi culorile principale, iar un clic pe imagine va prelua culoarea exact din acel punct.",
    "Imaginea rămâne în browserul tău: nimic nu este încărcat, așa că fișierele de lucru sunt în siguranță aici."
   ],
   "q": [
    [
     "De ce nuanța aleasă nu este cea pe care o văd?",
     "O fotografie are zgomot și lumină: pixelii vecini diferă. Dă câteva clicuri în apropiere sau ia o culoare din paleta găsită, care este deja medie."
    ],
    [
     "Ce formate sunt acceptate?",
     "JPEG, PNG, WebP, GIF și orice altceva poate deschide browserul tău."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Alege două sau trei culori și o unghi, apoi copiază CSS-ul finalizat.",
    "Compară cele două moduri. În sRGB, albastru și galben se întâlnesc într-un gri de mijloc; în OKLCH, tranziția trece prin culori vii și își păstrează luminozitatea."
   ],
   "q": [
    [
     "Cum evit benzile vizibile?",
     "Nu alege culori prea apropiate între ele, adaugă o a treia la mijloc sau puțin zgomot peste ele."
    ],
    [
     "Va fi textul lizibil pe un gradient?",
     "Verifică contrastul cu capătul cel mai deschis și cel mai închis. Dacă unul dintre ele nu trece, pune un strat semi-transparent sub text."
    ]
   ]
  }
 }
};
