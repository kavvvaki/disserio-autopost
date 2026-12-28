// Czech. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Jak na to",
 "faq": "Otázky",
 "tools": {
  "palette": {
   "p": [
    "Vyberte základní barvu a schéma, nebo stiskněte tlačítko a získejte náhodnou sadu. Oblíbené odstíny si uložte kopírováním: adresa stránky obsahuje paletu, takže odkaz můžete poslat kolegovi.",
    "Začněte jednou hlavní barvou, přidejte klidnou neutrální a nejjasnější odstín nechte pro tlačítka a akcenty. Běžný poměr je 60 % pozadí, 30 % druhé barvy a 10 % akcentu."
   ],
   "q": [
    [
     "Kolik barev potřebuje web?",
     "Obvykle jedna hlavní, jedna akcentní, dvě až tři neutrální a samostatné barvy pro úspěch a chybu. Zbytek jsou světlejší a tmavší odstíny stejných barev."
    ],
    [
     "Jaký je rozdíl mezi schématy?",
     "Komplementární barvy stojí proti sobě a výrazně kontrastují. Analogické jsou sousední a působí klidně. Triáda jsou tři barvy v rovnoměrných rozestupech: působí živě, ale potřebují jednoho dominantního."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Nastavte barvu textu a pozadí: poměr se mění okamžitě, od 1:1 (neviditelný) po 21:1 (černá na bílé). Náhled ukazuje velký i běžný text.",
    "WCAG vyžaduje alespoň 4,5:1 pro běžný text a 3:1 pro velký text, ikony a okraje tlačítek. Přísná úroveň AAA vyžaduje 7:1."
   ],
   "q": [
    [
     "Co se považuje za velký text?",
     "Od 24 pixelů, nebo od cca 19 pixelů, pokud je tučný."
    ],
    [
     "Barva je součástí značky, ale neprošla kontrolou. Co mohu dělat?",
     "Ponechte ji pro velké nadpisy a dekorace a pro text zvolte tmavší nebo světlejší odstín stejného tónu. Často stačí změnit jasnost o 10 %."
    ]
   ]
  },
  "converter": {
   "p": [
    "Zadejte barvu v libovolném formátu: HEX, rgb(), hsl(), oklch() nebo CSS název. Ostatní zápisy se objeví níže, každý s tlačítkem pro kopírování.",
    "HEX a RGB popisují světlo na obrazovce. HSL je užitečné, když chcete „to samé, ale světlejší“. OKLCH to zvládá rovnoměrněji: dvě barvy se stejnou jasností skutečně vypadají stejně světle."
   ],
   "q": [
    [
     "Proč se tištěná barva liší?",
     "Obrazovka svítí, barva pouze odráží světlo. Hodnoty CMYK jsou zde jednoduchým výpočtem bez profilu tiskárny; požádejte tiskárnu o její profil a zkušební tisk."
    ],
    [
     "Mohu už OKLCH používat v CSS?",
     "Ano, rozumí mu všechny moderní prohlížeče. Pro velmi staré přidejte nad něj řádek v HEX."
    ]
   ]
  },
  "picker": {
   "p": [
    "Přetáhněte sem fotografii nebo snímek obrazovky. Najdeme hlavní barvy a kliknutím na obrázek vyberete barvu z konkrétního bodu.",
    "Obrázek zůstává ve vašem prohlížeči: nic se nenahrává, takže pracovní soubory jsou v bezpečí."
   ],
   "q": [
    [
     "Proč je vybraný odstín jiný, než který vidím?",
     "Fotografie obsahuje šum a světlo: sousední pixely se liší. Klikněte několikrát vedle sebe nebo vyberte barvu z nalezené palety, která je již průměrována."
    ],
    [
     "Které formáty jsou podporovány?",
     "JPEG, PNG, WebP, GIF a vše ostatní, co váš prohlížeč dokáže otevřít."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Vyberte dvě nebo tři barvy a úhel, poté zkopírujte hotový CSS kód.",
    "Porovnejte oba režimy. V sRGB se modrá a žlutá setkávají v šedém středu; v OKLCH přechod vede přes živé barvy a zachovává jasnost."
   ],
   "q": [
    [
     "Jak se vyhnout viditelným pruhům?",
     "Zvolte barvy, které nejsou příliš blízko sebe, přidejte třetí doprostřed nebo navrch trochu šumu."
    ],
    [
     "Bude text na gradientu čitelný?",
     "Zkontrolujte kontrast u nejsvětlejšího a nejtmavšího konce. Pokud jeden z nich neprojde, vložte pod text poloprůhlednou vrstvu."
    ]
   ]
  }
 }
};
