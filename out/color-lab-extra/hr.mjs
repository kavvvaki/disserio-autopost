// Croatian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Kako koristiti",
 "faq": "Pitanja",
 "tools": {
  "palette": {
   "p": [
    "Odaberite osnovnu boju i shemu ili pritisnite gumb za nasumični set. Zaključajte boje koje vam se sviđaju kopiranjem: adresa stranice čuva paletu, pa je možete poslati kolegi.",
    "Počnite s jednom glavnom bojom, dodajte mirnu neutralnu i ostavite najsvjetliju nijansu za gumbe i akcente. Uobičajena proporcija je 60 % pozadina, 30 % druge boje i 10 % akcenta."
   ],
   "q": [
    [
     "Koliko boja treba web stranici?",
     "Obično jedna glavna, jedan akcent, dvije ili tri neutralne te zasebne boje za uspjeh i pogrešku. Ostatak su svjetlije i tamnije nijanse istih boja."
    ],
    [
     "Koja je razlika između shema?",
     "Komplementarne boje stoje jedna nasuprot drugoj i snažno se sukobljavaju. Analogne su susjedne i izgledaju mirno. Triada su tri boje u jednakom razmaku: živopisna je, ali joj treba jedan vođa."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Postavite boju teksta i pozadinu: omjer se odmah mijenja, od 1:1 (nevidljivo) do 21:1 (crno na bijelo). Pregled prikazuje veliki i obični tekst.",
    "WCAG zahtijeva najmanje 4,5:1 za obični tekst i 3:1 za veliki tekst te za ikone i rubove gumba. Strogi AAA stupanj zahtijeva 7:1."
   ],
   "q": [
    [
     "Što se smatra velikim tekstom?",
     "Od 24 piksela, ili oko 19 piksela ako je podebljan."
    ],
    [
     "Boja je dio brenda, ali ne prolazi provjeru. Što mogu učiniti?",
     "Zadržite je za velike naslove i dekoraciju, a za tekst uzmite tamniju ili svjetliju nijansu iste boje. Često je dovoljno pomaknuti svjetlinu za 10 %."
    ]
   ]
  },
  "converter": {
   "p": [
    "Upišite boju u bilo kojem obliku: HEX, rgb(), hsl(), oklch() ili CSS naziv. Svi ostali zapisi pojavit će se ispod, svaki s gumbom za kopiranje.",
    "HEX i RGB opisuju svjetlost na zaslonu. HSL je koristan kada želite „istu, ali svjetliju“. OKLCH to radi ravnomjernije: dvije boje iste svjetline doista izgledaju jednako svijetlo."
   ],
   "q": [
    [
     "Zašto se otisnuta boja razlikuje?",
     "Zaslon svijetli, a boja samo reflektira. CMYK vrijednosti su ovdje jednostavan izračun bez profila printera; zatražite profil i probni otisak od tiskare."
    ],
    [
     "Mogu li sada koristiti OKLCH u CSS-u?",
     "Da, svi moderni preglednici ga razumiju. Za vrlo stare preglednike stavite HEX red ispred njega."
    ]
   ]
  },
  "picker": {
   "p": [
    "Ubacite fotografiju ili snimku zaslona. Pronaći ćemo glavne boje, a klik na sliku uzima boju točno te točke.",
    "Slika ostaje u vašem pregledniku: ništa se ne učitava, pa su i radne datoteke ovdje sigurne."
   ],
   "q": [
    [
     "Zašto odabrana nijansa nije ona koju vidim?",
     "Fotografije imaju šum i svjetlo: susjedni pikseli se razlikuju. Kliknite nekoliko puta u blizini ili uzmite boju iz pronađene palete koja je već izravnana."
    ],
    [
     "Koji formati su podržani?",
     "JPEG, PNG, WebP, GIF i sve ostalo što vaš preglednik može otvoriti."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Odaberite dvije ili tri boje i kut, a zatim kopirajte gotov CSS.",
    "Usporedite dva načina. U sRGB-u plava i žuta se susreću u sivoj sredini; u OKLCH-u prijelaz ide kroz žive boje i zadržava svjetlinu."
   ],
   "q": [
    [
     "Kako izbjeći vidljive pruge?",
     "Nemojte uzimati previše slične boje, dodajte treću u sredinu ili malo šuma preko svega."
    ],
    [
     "Je li tekst čitljiv na gradijentu?",
     "Provjerite kontrast s najsvjetlijim i najtamnijim rubom. Ako jedan ne prolazi, postavite pol𝘂prozirni sloj ispod teksta."
    ]
   ]
  }
 }
};
