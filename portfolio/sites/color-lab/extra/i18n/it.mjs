// Italian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Come usarlo",
 "faq": "Domande",
 "tools": {
  "palette": {
   "p": [
    "Scegli un colore base e uno schema, oppure premi il pulsante per ottenere un set casuale. Blocca le tonalità che preferisci copiandole: l'indirizzo della pagina mantiene la palette, quindi puoi inviare il link a un collega.",
    "Inizia con un colore principale, aggiungi un neutro calmo e lascia la tonalità più brillante per pulsanti e accenti. Una proporzione comune è il 60% di sfondo, il 30% di secondo colore e il 10% di accento."
   ],
   "q": [
    [
     "Quanti colori servono a un sito web?",
     "Solitamente un colore principale, uno accento, due o tre neutri e colori separati per successo ed errore. Gli altri sono varianti più chiare o più scure degli stessi colori."
    ],
    [
     "Qual è la differenza tra gli schemi?",
     "I colori complementari sono opposti e creano un forte contrasto. Quelli analoghi sono vicini e risultano armoniosi. Una triade usa tre colori a distanza uguale: è vivace, ma serve un colore dominante."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Imposta il colore del testo e lo sfondo: il rapporto cambia istantaneamente, da 1:1 (invisibile) a 21:1 (nero su bianco). L'anteprima mostra testo grande e normale.",
    "WCAG richiede almeno 4,5:1 per il testo normale e 3:1 per il testo grande, le icone e i bordi dei pulsanti. Il livello rigoroso AAA richiede 7:1."
   ],
   "q": [
    [
     "Cosa si intende per testo grande?",
     "Da 24 pixel, o circa 19 pixel se è in grassetto."
    ],
    [
     "Il colore fa parte del brand ma non supera il test. Cosa posso fare?",
     "Usalo per i titoli grandi e per le decorazioni, poi scegli una tonalità più scura o più chiara dello stesso colore per il testo. Spesso basta spostare la luminosità del 10%."
    ]
   ]
  },
  "converter": {
   "p": [
    "Inserisci un colore in qualsiasi formato: HEX, rgb(), hsl(), oklch() o un nome CSS. Tutte le altre notazioni appariranno sotto, ognuna con un pulsante di copia.",
    "HEX e RGB descrivono la luce su uno schermo. HSL è utile quando vuoi lo 'stesso colore ma più chiaro'. OKLCH lo fa in modo più uniforme: due colori con la stessa luminosità sembrano davvero ugualmente chiari."
   ],
   "q": [
    [
     "Perché il colore stampato è diverso?",
     "Lo schermo emette luce, la vernice la riflette solo. I valori CMYK qui sono un semplice calcolo senza profilo di stampa; chiedi alla tipografia il suo profilo e una prova di stampa."
    ],
    [
     "Posso usare OKLCH in CSS ora?",
     "Sì, tutti i browser attuali lo supportano. Per quelli molto vecchi, inserisci una riga HEX prima."
    ]
   ]
  },
  "picker": {
   "p": [
    "Trascina una foto o uno screenshot. Troveremo i suoi colori principali, e cliccando sull'immagine prenderai il colore di quel punto esatto.",
    "L'immagine resta nel tuo browser: non viene caricata nulla, quindi anche i file di lavoro sono al sicuro."
   ],
   "q": [
    [
     "Perché la tonalità scelta non è quella che vedo?",
     "Una foto ha rumore e variazioni di luce: i pixel vicini differiscono. Clicca qualche volta nelle vicinanze o prendi un colore dalla palette trovata, che è già mediata."
    ],
    [
     "Quali formati sono supportati?",
     "JPEG, PNG, WebP, GIF e tutto ciò che il tuo browser può aprire."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Scegli due o tre colori e un angolo, poi copia il CSS pronto all'uso.",
    "Confronta le due modalità. In sRGB blu e giallo si incontrano in un grigio centrale; in OKLCH la transizione passa attraverso colori vivaci e mantiene la luminosità."
   ],
   "q": [
    [
     "Come posso evitare le bande visibili?",
     "Non usare colori troppo simili, aggiungi un terzo colore nel mezzo o un po' di rumore sopra."
    ],
    [
     "Il testo sarà leggibile su un gradiente?",
     "Controlla il contrasto con l'estremità più chiara e quella più scura. Se una delle due fallisce, aggiungi uno strato semitrasparente sotto il testo."
    ]
   ]
  }
 }
};
