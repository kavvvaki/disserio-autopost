// Romanian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Boți",
  "nav_build": "Builder",
  "nav_help": "Bot gata pentru tine",
  "t_home": "Builder de boți Telegram fără cod: flux, test chat live, cod gata | DISSERIO",
  "d_home": "Construiește un flux de bot Telegram din pași și butoane, testează-l într-un chat direct pe pagină și descarcă codul gata în Python (aiogram 3) sau pentru Cloudflare Workers. Fără înregistrare, fără token necesar.",
  "h1": "Un flux de bot — de la diagramă la cod funcțional",
  "lead": "Pașii, butoanele și întrebările formează o diagramă, iar botul din dreapta răspunde exact așa cum va face în Telegram. După verificare, descarcă codul și rulează-l cu propriul tău token.",
  "tpl": "Șablon",
  "tpl_book": "Programare",
  "tpl_faq": "Întrebări frecvente magazin",
  "tpl_lead": "Colectare lead-uri",
  "tpl_empty": "Gol",
  "scheme": "Diagramă",
  "step": "Pas",
  "add": "Adaugă pas",
  "del_": "Șterge pas",
  "title_": "Nume pas",
  "text": "Mesaj bot",
  "text_h": "Introdu răspunsurile: {name}",
  "btns": "Butoane",
  "add_btn": "Buton",
  "to": "duce la",
  "none": "— nicăieri —",
  "kind": "După mesaj",
  "k_btn": "Butoane",
  "k_in": "Așteaptă răspuns text",
  "var": "Salvează răspunsul ca",
  "next": "Apoi mergi la",
  "notify": "Trimite un lead administratorului (toate răspunsurile salvate)",
  "chat": "Test chat",
  "restart": "Repornește",
  "say": "Scrie un mesaj…",
  "send": "Trimite",
  "admin": "Administratorul va primi un lead",
  "issues": "Verificare flux",
  "ok_all": "Nu există erori — fluxul este gata de rulare",
  "i_start": "lipsă pas de start",
  "i_empty": "mesaj gol",
  "i_label": "buton fără etichetă",
  "i_link": "link către un pas inexistent",
  "i_long": "etichetă buton peste 64 de caractere",
  "i_var": "nume variabilă: litere latine, cifre și _",
  "i_both": "atât butoane cât și input text — păstrează doar unul",
  "i_orphan": "pasul nu poate fi atins",
  "exp": "Descarcă",
  "exp_json": "Flux (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Deschide un flux",
  "run_h": "Cum să îl rulezi",
  "run1": "Creează un bot la @BotFather și copiază token-ul. Nu-l trimite nimănui — nici aici.",
  "run2": "Python: pip install aiogram, apoi BOT_TOKEN=… python bot.py. Pentru lead-uri, setează ADMIN_CHAT_ID la chat id-ul tău.",
  "run3": "Cloudflare Workers: un KV namespace legat ca STATE, un secret BOT_TOKEN, wrangler deploy, apoi setWebhook cu secret_token.",
  "local": "Fluxul este stocat în acest browser. Nu este necesar nici introdus niciun token de bot aici: codul rulează pe partea ta.",
  "help_h": "Ai nevoie de un bot cu plăți, CRM sau catalog?",
  "help_p": "Construim boți și mini aplicații pentru sarcini specifice: programări, catalog, plăți, legătură cu un tabel sau CRM. Descrie sarcina pentru o estimare.",
  "help_ph": "Ce ar trebui să facă botul și unde va funcționa",
  "related": "Mai multe de la DISSERIO",
  "rel_auto": "Automatizarea proceselor",
  "rel_soft": "Dezvoltare software",
  "rel_post": "Planificator postări"
 },
 "TEMPLATES": {
  "book": {
   "name": "Programare",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Bun venit",
     "text": "Bună! Acesta este botul studioului Mint. Cu ce te putem ajuta?",
     "buttons": [
      {
       "label": "Programare vizită",
       "to": "name"
      },
      {
       "label": "Prețuri",
       "to": "price"
      },
      {
       "label": "Adresă și program",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Prețuri",
     "text": "Tuns — întreabă stilistul. Vopsire — depinde de lungimea părului. Scrie-ne și administratorul îți va oferi un preț exact.",
     "buttons": [
      {
       "label": "Programare vizită",
       "to": "name"
      },
      {
       "label": "Înapoi",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresă",
     "text": "Exemplu adresă: str. Abay, 10. Deschis zilnic 10:00–20:00.",
     "buttons": [
      {
       "label": "Înapoi",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nume",
     "text": "Cum te numești?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, te rugăm să lași un număr de telefon pentru confirmarea programării.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Timp",
     "text": "Când ți-ar conveni să vii? De exemplu: mâine după ora 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Gata",
     "text": "Mulțumim, {name}! Administratorul te va suna la numărul {phone} pentru a confirma ora: {time}.",
     "buttons": [
      {
       "label": "Începe de la capăt",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Întrebări frecvente magazin",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Întrebări frecvente magazin",
     "text": "Bună! Alege o întrebare:\n\nExemplu termeni — înlocuiește-i cu ai tăi.",
     "buttons": [
      {
       "label": "Livrare",
       "to": "q0"
      },
      {
       "label": "Plată",
       "to": "q1"
      },
      {
       "label": "Retur",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Livrare",
     "text": "Livrarea în oraș durează 1–2 zile, la nivel național — prin curier. Costul este afișat la finalizarea comenzii.",
     "buttons": [
      {
       "label": "Înapoi",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Plată",
     "text": "Acceptăm plăți cu cardul și transfer bancar. Bonul fiscal vine pe e-mail sau prin mesager.",
     "buttons": [
      {
       "label": "Înapoi",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retur",
     "text": "Produsele în stare originală și cu ambalajul intact pot fi returnate în termen de 14 zile.",
     "buttons": [
      {
       "label": "Înapoi",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Colectare lead-uri",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Colectare lead-uri",
     "text": "Bună! Spune-ne pe scurt despre sarcina ta — o vom transmite unui specialist.",
     "buttons": [
      {
       "label": "Lasă o cerere",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Lasă o cerere",
     "text": "Descrie sarcina într-un singur mesaj.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Mulțumim! Cum te putem contacta — prin telefon sau Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Cererea a fost primită. Vom răspunde la {contact} în timpul orelor de program.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
