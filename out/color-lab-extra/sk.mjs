// Slovak. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Ako to používať",
 "faq": "Otázky",
 "tools": {
  "palette": {
   "p": [
    "Vyberte základnú farbu a schému, alebo stlačte tlačidlo a získajte náhodný súbor. Odtiene, ktoré sa vám páčia, si môžete zakomponovať tak, že ich skopírujete: adresa stránky si paletu udrží, takže odkaz môžete poslať kolegovi.",
    "Začnite jednou hlavnou farbou, pridajte pokojnú neutrálnu a najjasnejší odtieň nechajte pre tlačidlá a akcenty. Bežná proporcia je 60 % pozadie, 30 % druhá farba, 10 % akcent."
   ],
   "q": [
    [
     "Koľko farieb potrebuje webová stránka?",
     "Zvyčajne jednu hlavnú farbu, jeden akcent, dve až tri neutrálnu a samostatné farby pre úspech a chybu. Ostatné sú svetlejšie a tmavšie stupne tých istých farieb."
    ],
    [
     "Aký je rozdiel medzi schémami?",
     "Komplementárne farby stoja oproti sebe a hlasno súperžia. Analógové sú susedia a pôsobia pokojne. Triáda sú tri farby vo rovnakých vzdialenostiach: živá, ale potrebuje jedného lídra."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Nastavte farbu textu a pozadie: pomer sa okamžite mení od 1:1 (neviditeľné) až po 21:1 (čierna na bielej). Náhľad zobrazuje veľký a bežný text.",
    "WCAG vyžaduje aspoň 4,5:1 pre bežný text a 3:1 pre veľký text, ikony a okraje tlačidiel. Prísna úroveň AAA vyžaduje 7:1."
   ],
   "q": [
    [
     "Čo sa považuje za veľký text?",
     "Od 24 pixelov, alebo približne od 19 pixelov, ak je tučný."
    ],
    [
     "Farba je súčasťou značky, ale neprechádza kontrolou. Čo môžem robiť?",
     "Ponechajte ju pre veľké nadpisy a dekoráciu a pre text použite tmavší alebo svetlejší stupeň toho istého odtieňa. Často stačí posunúť svetlosť o 10 %."
    ]
   ]
  },
  "converter": {
   "p": [
    "Zadajte farbu v akomkoľvek formáte: HEX, rgb(), hsl(), oklch() alebo názov CSS. Ostatné zápisy sa zobrazia nižšie, každý s tlačidlom na kopírovanie.",
    "HEX a RGB popisujú svetlo na obrazovke. HSL je praktické, keď chcete „to isté, ale svetlejšie“. OKLCH to robí rovnomernejšie: dve farby s rovnakou svetlosťou pôsobia skutočne rovnako svetlo."
   ],
   "q": [
    [
     "Prečo sa vytlačená farba líši?",
     "Obrazovka svieti, farba len odráža svetlo. Hodnoty CMYK sú tu len jednoduchý výpočet bez profilu tlačiarne; požiadajte tlačiarňu o jej profil a skúšobný odtlač."
    ],
    [
     "Môžem už v CSS použiť OKLCH?",
     "Áno, všetky súčasné prehliadače ho rozumejú. Pri veľmi starých prehliadačoch pridajte predňajší riadok v HEX."
    ]
   ]
  },
  "picker": {
   "p": [
    "Vložte fotku alebo snímku obrazovky. Nájdeme jej hlavné farby a kliknutím na obrázok získate farbu práve z daného bodu.",
    "Obrázok zostáva vo vašom prehliadači: nič sa nenahráva, takže pracovné súbory sú tu tiež v bezpečí."
   ],
   "q": [
    [
     "Prečo vybraný odtieň nie je ten, ktorý vidím?",
     "Fotografia má šum a svetlo: susedné pixely sa líšia. Kliknite niekoľkokrát v blízkosti alebo si vezmite farbu z nájdená palety, ktorá je už z moyennesovaná."
    ],
    [
     "Aké formáty sú vhodné?",
     "JPEG, PNG, WebP, GIF a všetko ostatné, čo dokáže otvoriť váš prehliadač."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Vyberte dve alebo tri farby a uhol, potom skopírujte hotový CSS.",
    "Porovnajte dva režimy. V sRGB sa modrá a žltá stretávajú v sivej strede; v OKLCH prechod prebieha cez živé farby a zachováva si jas."
   ],
   "q": [
    [
     "Ako sa vyhnúť viditeľným pruhom?",
     "Nevoľte farby, ktoré sú príliš blízke sebe, pridajte tretiu do stredu alebo trochu šumu navrch."
    ],
    [
     "Bude text na gradiente čitateľný?",
     "Skontrolujte kontrast s najsvetlejším a najtmavším koncom. Ak jeden z nich neprechádza, dajte pod text polopriečnu vrstvu."
    ]
   ]
  }
 }
};
