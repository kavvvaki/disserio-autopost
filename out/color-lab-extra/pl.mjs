// Polish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Jak korzystać",
 "faq": "Pytania",
 "tools": {
  "palette": {
   "p": [
    "Wybierz kolor bazowy i schemat lub naciśnij przycisk, aby otrzymać losowy zestaw. Zablokuj wybrane odcienie, kopiując je: adres strony przechowuje paletę, więc link można wysłać koledze.",
    "Zacznij od jednego głównego koloru, dodaj spokojny neutralny i zostaw najjaśniejszy odcień dla przycisków i akcentów. Typowa proporcja to 60% tła, 30% drugiego koloru i 10% akcentu."
   ],
   "q": [
    [
     "Ile kolorów potrzebuje strona internetowa?",
     "Zazwyczaj jeden główny, jeden akcentujący, dwa lub trzy neutralne oraz osobne kolory dla sukcesu i błędu. Reszta to jaśniejsze i ciemniejsze stopnie tych samych kolorów."
    ],
    [
     "Czym różnią się schematy?",
     "Kolory dopełniające leżą naprzeciw siebie i mocno kontrastują. Kolory analogowe są sąsiadami i wyglądają spokojnie. Triada to trzy kolory w równych odstępach: jest żywa, ale wymaga jednego lidera."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Ustaw kolor tekstu i tła: stosunek zmienia się natychmiast, od 1:1 (niewidoczny) do 21:1 (czarny na białym). Podgląd pokazuje tekst duży i zwykły.",
    "WCAG wymaga co najmniej 4,5:1 dla zwykłego tekstu i 3:1 dla dużego tekstu oraz ikon i obramowań przycisków. Surowy poziom AAA wymaga 7:1."
   ],
   "q": [
    [
     "Co uznaje się za duży tekst?",
     "Od 24 pikseli lub od około 19 pikseli, jeśli tekst jest pogrubiony."
    ],
    [
     "Kolor jest częścią marki, a nie przechodzi testu. Co mogę zrobić?",
     "Zostaw go dla dużych nagłówków i dekoracji, a dla tekstu wybierz ciemniejszy lub jaśniejszy stopień tego samego odcienia. Często wystarczy przesunięcie jasności o 10 procent."
    ]
   ]
  },
  "converter": {
   "p": [
    "Wpisz kolor w dowolnej formie: HEX, rgb(), hsl(), oklch() lub nazwę CSS. Wszystkie pozostałe notacje pojawią się poniżej, każda z przyciskiem kopiowania.",
    "HEX i RGB opisują światło na ekranie. HSL jest przydatne, gdy chcesz uzyskać „ten sam, ale jaśniejszy”. OKLCH robi to bardziej równomiernie: dwa kolory o tej samej jasności naprawdę wyglądają tak samo jasne."
   ],
   "q": [
    [
     "Dlaczego kolor wydrukowany różni się od ekranowego?",
     "Ekran świeci, a farba tylko odbija światło. Wartości CMYK są tutaj prostym wyliczeniem bez profilu drukarki; poproś drukarnię o jej profil i próbny wydruk."
    ],
    [
     "Czy mogę już używać OKLCH w CSS?",
     "Tak, wszystkie obecne przeglądarki je rozumieją. W bardzo starych przeglądarkach umieść linię z HEX powyżej."
    ]
   ]
  },
  "picker": {
   "p": [
    "Wrzuć zdjęcie lub zrzut ekranu. Znajdziemy jego główne kolory, a kliknięcie w obrazek pobierze kolor dokładnie z tego punktu.",
    "Zdjęcie zostaje w Twojej przeglądarce: nic nie jest przesyłane, więc pliki robocze są tutaj bezpieczne."
   ],
   "q": [
    [
     "Dlaczego wybrany odcień nie jest tym, który widzę?",
     "Zdjęcia mają szum i światło: sąsiednie piksele się różnią. Kliknij kilka razy obok lub wybierz kolor z znalezionej palety, która jest już uśredniona."
    ],
    [
     "Jakie formaty są obsługiwane?",
     "JPEG, PNG, WebP, GIF i wszystko inne, co potrafi otworzyć Twoja przeglądarka."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Wybierz dwa lub trzy kolory oraz kąt, a następnie skopiuj gotowy CSS.",
    "Porównaj dwa tryby. W sRGB niebieski i żółty spotykają się w szarym środku; w OKLCH przejście odbywa się przez żywe kolory i zachowuje jasność."
   ],
   "q": [
    [
     "Jak uniknąć widocznych pasów?",
     "Wybieraj kolory, które nie są zbyt bliskie sobie, dodaj trzeci kolor pośrodku lub odrobinę szumu na wierzch."
    ],
    [
     "Czy tekst będzie czytelny na gradiencie?",
     "Sprawdź kontrast z najjaśniejszym i najciemniejszym końcem. Jeśli któryś nie przechodzi, umieść półprzezroczystą warstwę pod tekstem."
    ]
   ]
  }
 }
};
