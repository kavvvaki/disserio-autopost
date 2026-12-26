// Italian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bot",
  "nav_build": "Builder",
  "nav_help": "Bot chiavi in mano",
  "t_home": "Builder di bot Telegram no-code: flow, test in chat, codice pronto | DISSERIO",
  "d_home": "Crea il flow di un bot Telegram con passaggi e pulsanti, testalo in chat direttamente sulla pagina e scarica il codice pronto in Python (aiogram 3) o per Cloudflare Workers. Senza registrazione, nessun token richiesto.",
  "h1": "Un flow per bot: dallo schema al codice funzionante",
  "lead": "Passaggi, pulsanti e domande formano uno schema; a destra, il bot risponde esattamente come farebbe su Telegram. Una volta verificato, scarica il codice e avvialo con il tuo token.",
  "tpl": "Template",
  "tpl_book": "Prenotazione appuntamenti",
  "tpl_faq": "FAQ negozio",
  "tpl_lead": "Acquisizione lead",
  "tpl_empty": "Vuoto",
  "scheme": "Schema",
  "step": "Passaggio",
  "add": "Aggiungi passaggio",
  "del_": "Elimina passaggio",
  "title_": "Nome passaggio",
  "text": "Messaggio del bot",
  "text_h": "Inserisci le risposte: {name}",
  "btns": "Pulsanti",
  "add_btn": "Pulsante",
  "to": "va a",
  "none": "— nessuno —",
  "kind": "Dopo il messaggio",
  "k_btn": "Pulsanti",
  "k_in": "Attendi risposta testuale",
  "var": "Salva la risposta come",
  "next": "Poi vai a",
  "notify": "Invia un lead all'amministratore (tutte le risposte salvate)",
  "chat": "Test in chat",
  "restart": "Riavvia",
  "say": "Scrivi un messaggio…",
  "send": "Invia",
  "admin": "L'amministratore riceverà un lead",
  "issues": "Controllo scenario",
  "ok_all": "Nessun errore — lo scenario è pronto",
  "i_start": "manca lo step iniziale",
  "i_empty": "messaggio vuoto",
  "i_label": "pulsante senza etichetta",
  "i_link": "collegamento a uno step mancante",
  "i_long": "etichetta del pulsante oltre 64 caratteri",
  "i_var": "nome variabile: lettere latine, cifre e _",
  "i_both": "sia pulsanti che input di testo — scegline uno",
  "i_orphan": "lo step non è raggiungibile",
  "exp": "Scarica",
  "exp_json": "Scenario (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Apri uno scenario",
  "run_h": "Come avviarlo",
  "run1": "Crea un bot con @BotFather e copia il token. Non inviarlo a nessuno — nemmeno qui.",
  "run2": "Python: pip install aiogram, poi BOT_TOKEN=… python bot.py. Per i lead imposta ADMIN_CHAT_ID con il tuo chat id.",
  "run3": "Cloudflare Workers: un namespace KV collegato come STATE, un segreto BOT_TOKEN, wrangler deploy, poi setWebhook con secret_token.",
  "local": "Il flusso è salvato in questo browser. Non è necessario né viene inserito alcun token del bot: il codice viene eseguito sul tuo dispositivo.",
  "help_h": "Ti serve un bot con pagamenti, un CRM o un catalogo?",
  "help_p": "Creiamo bot e mini app su misura: prenotazioni, cataloghi, pagamenti, collegamento con fogli di calcolo o CRM. Descrivi il compito per un preventivo.",
  "help_ph": "Cosa deve fare il bot e dove",
  "related": "Altro da DISSERIO",
  "rel_auto": "Automazione processi",
  "rel_soft": "Sviluppo software",
  "rel_post": "Pianificatore post"
 },
 "TEMPLATES": {
  "book": {
   "name": "Prenotazione appuntamenti",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Benvenuto",
     "text": "Ciao! Questo è il bot dello studio Mint. Come possiamo aiutarti?",
     "buttons": [
      {
       "label": "Prenota una visita",
       "to": "name"
      },
      {
       "label": "Prezzi",
       "to": "price"
      },
      {
       "label": "Indirizzo e orari",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Prezzi",
     "text": "Taglio — chiedi allo stilista. Colore — dipende dalla lunghezza dei capelli. Scrivici e l'amministratore ti darà un preventivo esatto.",
     "buttons": [
      {
       "label": "Prenota una visita",
       "to": "name"
      },
      {
       "label": "Indietro",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Indirizzo",
     "text": "Indirizzo di esempio: 10 Abay St. Aperto tutti i giorni dalle 10:00 alle 20:00.",
     "buttons": [
      {
       "label": "Indietro",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nome",
     "text": "Come ti chiami?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefono",
     "text": "{name}, per favore lascia un numero di telefono per confermare la prenotazione.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Orario",
     "text": "Quando ti sarebbe comodo? Ad esempio: domani dopo le 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Fatto",
     "text": "Grazie, {name}! L'amministratore chiamerà {phone} per confermare l'orario: {time}.",
     "buttons": [
      {
       "label": "Ricomincia",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ del negozio",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ del negozio",
     "text": "Ciao! Scegli una domanda:\n\nTermini di esempio — sostituiscili con i tuoi.",
     "buttons": [
      {
       "label": "Consegna",
       "to": "q0"
      },
      {
       "label": "Pagamento",
       "to": "q1"
      },
      {
       "label": "Resi",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Consegna",
     "text": "La consegna in città richiede 1–2 giorni, in tutta la nazione tramite corriere. Il costo è indicato al checkout.",
     "buttons": [
      {
       "label": "Indietro",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Pagamento",
     "text": "Accettiamo carte e bonifici. La ricevuta viene inviata via email o messenger.",
     "buttons": [
      {
       "label": "Indietro",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Resi",
     "text": "Gli articoli nelle condizioni e nella confezione originali possono essere restituiti entro 14 giorni.",
     "buttons": [
      {
       "label": "Indietro",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Acquisizione lead",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Acquisizione lead",
     "text": "Ciao! Descrivici brevemente il tuo compito: lo invieremo a uno specialista.",
     "buttons": [
      {
       "label": "Invia richiesta",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Invia richiesta",
     "text": "Descrivi il compito in un unico messaggio.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Grazie! Come possiamo contattarti: telefono o Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Richiesta ricevuta. Risponderemo a {contact} durante l'orario di lavoro.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
