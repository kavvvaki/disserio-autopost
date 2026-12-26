// Romanian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "build": "Atelier",
  "tasks": "Sarcini",
  "kinds": "Tipuri de poduri",
  "why": "Cum funcționează",
  "projects": "Proiectele mele",
  "help": "Ajutor"
 },
 "home": {
  "h": "Construiește un pod. Vezi dacă rezistă.",
  "lead": "Conectează punctele, alege materialul și trimite un camion. Site-ul calculează forța în fiecare element și arată care cedează primul.",
  "go": "Începe construcția",
  "see": "Vezi sarcinile",
  "demo": "Mută cursorul pentru a încărca podul",
  "holds": "Rezistă",
  "falls": "S-a rupt",
  "stepsH": "Cum funcționează",
  "steps": [
   [
    "Alege o sarcină",
    "Un pârâu, o chei, un macarale sau un tren. Prima durează un minut."
   ],
   [
    "Conectează punctele",
    "Trage de la un punct la altul. Triunghiurile fac cadrul rigid."
   ],
   [
    "Lansează testul",
    "Încărcătura traversează podul și vei vedea forța din fiecare element."
   ]
  ],
  "tasksH": "Zece sarcini, de la un pârâu la un tren",
  "learnH": "Ce vei învăța",
  "learn": [
   [
    "Triunghiuri",
    "Un pătrat se pliază pe balamale, un triunghi nu."
   ],
   [
    "Calea încărcăturii",
    "Fiecare tonă trebuie să ajungă la maluri. Vei vedea cum."
   ],
   [
    "Compresiune",
    "Elementele comprimate tind să se îndoaie lateral, așa că sunt scurte și groase."
   ],
   [
    "Tensiune",
    "Elementele întinse pot fi lungi și subțiri. Un cablu face doar asta."
   ],
   [
    "Pierderea stabilității",
    "Dublu mai lung înseamnă de patru ori mai slab la compresiune."
   ]
  ],
  "faqH": "Întrebări și răspunsuri",
  "faq": [
   [
    "Trebuie să mă înregistrez?",
    "Nu. Deschide atelierul și construiește. Desenul tău rămâne în browser."
   ],
   [
    "Calculul este real?",
    "Da, pentru un cadru plat cu noduri articulare: este metoda pe care o învață inginerii la început. Vântul, vibrațiile, oboseala metalului și nodurile în sine nu sunt incluse."
   ],
   [
    "Pot proiecta un pod real cu asta?",
    "Nu. Este un instrument de învățare fără margini de siguranță. Structurile reale sunt proiectate de ingineri autorizați."
   ],
   [
    "Pentru ce sunt stelele?",
    "Pentru o greutate mică comparativ cu o soluție ușoară găsită de un computer. S-ar putea să nu fie cea mai ușoară variantă posibilă."
   ],
   [
    "Funcționează pe telefon?",
    "Da. Desenează cu un deget, mișcă și măriți câmpul cu doi."
   ]
  ]
 },
 "ed": {
  "task": "Sarcină {n} din {m}",
  "parts": "Elemente",
  "actions": "Acțiuni",
  "select": "Selectează",
  "redo": "Refă",
  "zin": "Zoom in",
  "zout": "Zoom out",
  "fit": "Afișează tot",
  "full": "Ecran complet",
  "outline": "Conturul soluției",
  "grid": "Pas grilă",
  "pier": "Sprijin",
  "pierT": "Stă pe fundul râului. Apasă un punct sub drum.",
  "pierMax": "Nu mai mult de 6 sprijine.",
  "params": "Proprietăți",
  "length": "Lungime",
  "perM": "Greutate pe metru",
  "maxLen": "Cel mai lung element",
  "push": "Compresiune",
  "pull": "Tensiune",
  "never": "nu se poate",
  "price": "Preț pe metru",
  "cost": "Cost",
  "budget": "Buget",
  "mass": "Masă",
  "replace": "Schimbă materialul",
  "pick": "Apasă pe un element pentru a vedea forța și lungimea acestuia.",
  "used": "Utilizat",
  "force": "Forță",
  "check": "Testarea podului",
  "wait": "Nenotificat încă",
  "going": "Testul este în curs",
  "passed": "A rezistat",
  "failed": "S-a rupt",
  "peak": "Cel mai solicitat element",
  "sag": "Deformare",
  "run": "Lansează testul",
  "stop": "Înapoi la desen",
  "over": "Bugetul este depășit cu {n}, deci nu mai mult de o stea.",
  "ref": "Stelele compară greutatea cu o soluție ușoară pe care am găsit-o.",
  "saved": "Salvat",
  "noSave": "Acest browser nu permite salvarea. Descarcă fișierul.",
  "clearAsk": "Elimini toate elementele? Poți anula acțiunea.",
  "yes": "Da, elimină",
  "no": "Anulează",
  "close": "Închide",
  "more": "Mai mult",
  "diffL": "Dificultate",
  "diff": [
   "Ușor",
   "Mediu",
   "Dificil",
   "Foarte dificil",
   "Expert"
  ],
  "done": "Finalizat",
  "prev": "Sarcini anterioare",
  "next": "Sarcini următoare",
  "hint": "Sugestie",
  "hintN": "Sugestie {n} din 3",
  "ghost": "Conturul unei soluții funcționale este pe câmp. Desenează peste el.",
  "another": "Următoarea sugestie",
  "tip": "Conectează nodurile în triunghiuri: acest lucru face cadrul mai rigid.",
  "pause": "Pauză",
  "play": "Continuă",
  "toBad": "Până la momentul ruperii",
  "again": "Vezi din nou",
  "graph": "Încărcarea celui mai solicitat element în timpul testului",
  "place": "Poziție în test",
  "empty": "Nimic nu susține drumul încă. Desenează cel puțin un element.",
  "floating": "Unele elemente nu sunt conectate la maluri sau la drum. Conectează-le la restul.",
  "swing": "Nodul marcat se balansează liber. Închide un triunghi în jurul lui.",
  "fix": {
   "bent": "Sfat: împarte elementul cu un nod la mijloc sau alege unul mai gros.",
   "crushed": "Sfat: adaugă o a doua cale pentru încărcătură lângă acest element.",
   "torn": "Sfat: alege un material mai rezistent sau adaugă încă un element în apropiere."
  },
  "units": "Unități",
  "metric": "Metri, tone",
  "imperial": "Picioare, lire",
  "projH": "Proiectele mele",
  "projT": "Proiectele sunt păstrate în acest browser. Pentru a le muta pe un alt dispozitiv, descarcă fișierul.",
  "projNew": "Salvează desenul curent",
  "projName": "Nume proiect",
  "projNone": "Nu există proiecte încă.",
  "open": "Deschide",
  "rename": "Redenumește",
  "copy": "Duplică",
  "del": "Șterge",
  "undoDel": "Anulează ștergerea",
  "file": "Descarcă fișierul",
  "load": "Deschide un fișier",
  "bad": "Acest fișier nu este un desen Strutvia.",
  "png": "Salvează ca imagine",
  "print": "Imprimă",
  "parts2": "Elemente: {n}",
  "helpH": "Ajutor",
  "keys": [
   [
    "Trage de la un punct la altul",
    "desenează un element"
   ],
   [
    "Apasă pe un element",
    "vezi și schimbă-l"
   ],
   [
    "Două degete sau rotița mouse-ului",
    "mișcă și mări/micșorează"
   ],
   [
    "Săgeți și Enter",
    "desenează de la tastatură"
   ],
   [
    "Ctrl Z, Ctrl Y",
    "anulează, refă"
   ],
   [
    "Delete",
    "șterge elementul"
   ],
   [
    "T",
    "lansează testul"
   ],
   [
    "H",
    "sugestie"
   ]
  ],
  "tourAgain": "Arată lecția din nou",
  "skip": "Sari peste",
  "tour": [
   "Alege din ce să construiești. Lemnul este suficient pentru primul pod.",
   "Apasă pe punctul de pe mal, sub drum.",
   "Trage până la mijlocul drumului și eliberează. Elementul este pus la loc.",
   "Acum lansează testul și urmărește mașina trecând."
  ],
  "list": "Toate elementele sub formă de listă",
  "from": "De la",
  "to": "La"
 },
 "tasks": {
  "plank": [
   "Un element de sprijin transmite greutatea mijlocului drumului către mal.",
   "Drumul se curbează la mijloc. Ceva trebuie să îl susțină de jos.",
   "Pune o bucată de lemn de la punctul inferior al malului spre mijloc."
  ],
  "river": [
   "Un drum mai lung are nevoie de un sprijin sub fiecare nod.",
   "Cele trei noduri din mijlocul drumului au nevoie de ajutor.",
   "Elementele de pe ambele maluri susțin nodurile exterioare. Susține centrul între ele cu un triunghi mic."
  ],
  "air": [
   "O fermă stă deasupra drumului când nimic nu îl poate susține de jos.",
   "Construiește un rând de triunghiuri deasupra drumului.",
   "Fă ferma mai înaltă la mijloc: acolo forța este cea mai mare."
  ],
  "arch": [
   "O arcadă transformă sarcina în presiune pe maluri.",
   "Începe de la cele mai joase puncte ale zidurilor și urcă spre mijloc.",
   "Conectează arcul la drum cu stâlpi scurți și adaugă diagonale."
  ],
  "mast": [
   "Cablu-urile susțin un drum lung de la un singur stâlp.",
   "Pune un stâlp pe sprijinul din mijloc și fă-l înalt.",
   "Trage cabluri de la vârf la nodurile drumului și fixează-l pe ambele maluri."
  ],
  "wood": [
   "Lemnul preferă compresiunea și nu iubește tensiunea.",
   "Folosește elemente scurte și o arcadă: aproape totul este sub compresiune.",
   "Evită compresiunea pentru elementele lungi, altfel se vor îndoi lateral."
  ],
  "crate": [
   "Un suport trage în partea de sus și apasă în partea de jos.",
   "Susține cutia cu un cablu de cel mai înalt punct al zidului.",
   "Sub cablu, pune un element de sprijin spre zid și împarte-l cu triunghiuri."
  ],
  "tower": [
   "Vântul apasă pe o picioară și încearcă să ridice cealaltă.",
   "Patru niveluri de cruci sunt mai rigide decât doi stâlpi înalți.",
   "Fă picioarele mai groase la bază, unde compresia este cea mai mare."
  ],
  "roof": [
   "O fermă de acoperiș lasă sala liberă.",
   "Toate elementele structurale trebuie să rămână deasupra salei. Construiește o rețea între pereți.",
   "Partea de sus este comprimată, iar cea de jos este întinsă: îngroșați partea de sus."
  ],
  "train": [
   "Un tren încarcă întregul pod deodată.",
   "Folosiți elementele înalte: o arcadă de la cele mai joase puncte va prelua cea mai mare parte a sarcinii.",
   "Oferiți fiecărui nod al drumului propria stâlpă și stabilizați fiecare compartiment cu o diagonală."
  ],
  "free": [
   "Deschiderea ta, sarcina ta, regulile tale.",
   "Începe cu o sarcină ușoară și mărește-o când podul rezistă.",
   "Adaugă piloni acolo unde deschiderea este prea mare."
  ]
 }
};
