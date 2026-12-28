// Danish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Botter",
  "nav_build": "Builder",
  "nav_help": "Bot bygget til dig",
  "t_home": "No-code Telegram-bot-bygger: flow, live chat-test, klar kode | DISSERIO",
  "d_home": "Byg et Telegram-bot-flow af trin og knapper, test det i en chat direkte på siden, og download klar kode i Python (aiogram 3) eller til Cloudflare Workers. Ingen registrering, intet token påkrævet.",
  "h1": "Et bot-flow — fra diagram til fungerende kode",
  "lead": "Trin, knapper og spørgsmål danner et diagram, og botten til højre svarer nøjagtigt, som den vil gøre i Telegram. Når det er tjekket, kan du downloade koden og køre den med dit eget token.",
  "tpl": "Skabelon",
  "tpl_book": "Tidsbestilling",
  "tpl_faq": "Butiks-FAQ",
  "tpl_lead": "Indsamling af leads",
  "tpl_empty": "Tom",
  "scheme": "Diagram",
  "step": "Trin",
  "add": "Tilføj trin",
  "del_": "Slet trin",
  "title_": "Trinets navn",
  "text": "Bot-besked",
  "text_h": "Indsæt svar: {name}",
  "btns": "Knapper",
  "add_btn": "Knap",
  "to": "går til",
  "none": "— intet sted —",
  "kind": "Efter beskeden",
  "k_btn": "Knapper",
  "k_in": "Vent på et tekstsvar",
  "var": "Gem svaret som",
  "next": "Gå derefter til",
  "notify": "Send et lead til administratoren (alle gemte svar)",
  "chat": "Chat-test",
  "restart": "Genstart",
  "say": "Skriv en besked…",
  "send": "Send",
  "admin": "Administratoren modtager et lead",
  "issues": "Flow-tjek",
  "ok_all": "Ingen fejl — flowet er klart til at køre",
  "i_start": "intet starttrin",
  "i_empty": "tom besked",
  "i_label": "knap uden tekst",
  "i_link": "link til et manglende trin",
  "i_long": "knaptekst over 64 tegn",
  "i_var": "variabelnavn: latinske bogstaver, tal og _",
  "i_both": "både knapper og tekstinput — vælg én",
  "i_orphan": "trinet kan ikke nås",
  "exp": "Download",
  "exp_json": "Flow (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Åbn et flow",
  "run_h": "Sådan kører du det",
  "run1": "Opret en bot hos @BotFather og kopier tokenet. Send det ikke til nogen — heller ikke her.",
  "run2": "Python: pip install aiogram, derefter BOT_TOKEN=… python bot.py. For leads skal du angive ADMIN_CHAT_ID til dit chat-id.",
  "run3": "Cloudflare Workers: et KV-navnerum tilknyttet som STATE, en BOT_TOKEN-hemmelighed, wrangler deploy, og derefter setWebhook med secret_token.",
  "local": "Flowet gemmes i denne browser. Der kræves eller indtastes ikke noget bot-token her: koden kører på din side.",
  "help_h": "Har du brug for en bot med betalinger, et CRM eller et katalog?",
  "help_p": "Vi bygger bots og mini-apps til opgaven: booking, katalog, betalinger, regneark eller CRM-link. Beskriv opgaven for at få et overslag.",
  "help_ph": "Hvad botten skal gøre, og hvor den skal køre",
  "related": "Mere fra DISSERIO",
  "rel_auto": "Procesautomatisering",
  "rel_soft": "Softwareudvikling",
  "rel_post": "Opslagsplanlægger"
 },
 "TEMPLATES": {
  "book": {
   "name": "Tidsbestilling",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Velkommen",
     "text": "Hej! Dette er Mint-studiets bot. Hvordan kan vi hjælpe?",
     "buttons": [
      {
       "label": "Bestil tid",
       "to": "name"
      },
      {
       "label": "Priser",
       "to": "price"
      },
      {
       "label": "Adresse og åbningstider",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Priser",
     "text": "Klipning — spørg stylisten. Farvning — afhænger af hårlængden. Skriv til os, så giver administratoren et præcist prisoverslag.",
     "buttons": [
      {
       "label": "Bestil tid",
       "to": "name"
      },
      {
       "label": "Tilbage",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresse",
     "text": "Eksempel på adresse: Abay-gade 10. Åbent alle dage kl. 10:00–20:00.",
     "buttons": [
      {
       "label": "Tilbage",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Navn",
     "text": "Hvad hedder du?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, angiv venligst et telefonnummer for at bekræfte bookingen.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Tidspunkt",
     "text": "Hvornår passer det dig? For eksempel: i morgen efter kl. 18.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Færdig",
     "text": "Mange tak, {name}! Administratoren vil ringe til {phone} for at bekræfte tidspunktet: {time}.",
     "buttons": [
      {
       "label": "Start forfra",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Butiks-FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Butiks-FAQ",
     "text": "Hej! Vælg et spørgsmål:\n\nEksempel på vilkår — erstattes af dine egne.",
     "buttons": [
      {
       "label": "Levering",
       "to": "q0"
      },
      {
       "label": "Betaling",
       "to": "q1"
      },
      {
       "label": "Returnering",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Levering",
     "text": "By-levering tager 1–2 dage, i resten af landet — med kurér. Prisen vises ved kassen.",
     "buttons": [
      {
       "label": "Tilbage",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Betaling",
     "text": "Vi tager imod betalingskort og bankoverførsel. Kvitteringen sendes via e-mail eller besked-app.",
     "buttons": [
      {
       "label": "Tilbage",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Returnering",
     "text": "Varer i original stand og emballage kan returneres inden for 14 dage.",
     "buttons": [
      {
       "label": "Tilbage",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Indsamling af leads",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Indsamling af leads",
     "text": "Hej! Fortæl kort om din opgave — vi sender den videre til en specialist.",
     "buttons": [
      {
       "label": "Send en forespørgsel",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Send en forespørgsel",
     "text": "Beskriv opgaven i én besked.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Tak! Hvordan kan vi kontakte dig — telefon eller Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Forespørgsel modtaget. Vi svarer på {contact} i åbningstiden.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
