// Dutch. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Builder",
  "nav_help": "Bot op maat",
  "t_home": "No-code Telegram-bot builder: flow, live chat test, ready code | DISSERIO",
  "d_home": "Bouw een Telegram-bot flow met stappen en knoppen, test het direct in een chat op de pagina en download de kantklare code in Python (aiogram 3) of voor Cloudflare Workers. Geen registratie of token nodig.",
  "h1": "Een bot flow — van diagram naar werkende code",
  "lead": "Stappen, knoppen en vragen vormen een diagram, en de bot aan de rechterkant antwoordt precies zoals in Telegram. Zodra het is gecontroleerd, download je de code en start je deze met je eigen token.",
  "tpl": "Template",
  "tpl_book": "Afspraak boeken",
  "tpl_faq": "Winkel FAQ",
  "tpl_lead": "Leadgeneratie",
  "tpl_empty": "Leeg",
  "scheme": "Diagram",
  "step": "Stap",
  "add": "Stap toevoegen",
  "del_": "Stap verwijderen",
  "title_": "Stapnaam",
  "text": "Bericht bot",
  "text_h": "Voeg antwoorden in: {name}",
  "btns": "Knoppen",
  "add_btn": "Knop",
  "to": "gaat naar",
  "none": "— nergens —",
  "kind": "Na het bericht",
  "k_btn": "Knoppen",
  "k_in": "Wacht op tekstantwoord",
  "var": "Sla het antwoord op als",
  "next": "Ga daarna naar",
  "notify": "Stuur een lead naar de admin (alle opgeslagen antwoorden)",
  "chat": "Chattest",
  "restart": "Opnieuw starten",
  "say": "Typ een bericht...",
  "send": "Versturen",
  "admin": "De admin ontvangt een lead",
  "issues": "Flow-controle",
  "ok_all": "Geen fouten — de flow is klaar voor gebruik",
  "i_start": "geen startstap",
  "i_empty": "leeg bericht",
  "i_label": "knop zonder label",
  "i_link": "link naar een ontbrekende stap",
  "i_long": "knoplabel langer dan 64 tekens",
  "i_var": "variabele naam: Latijnse letters, cijfers en _",
  "i_both": "zowel knoppen als tekstinvoer — kies er één",
  "i_orphan": "de stap is onbereikbaar",
  "exp": "Downloaden",
  "exp_json": "Flow (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Flow openen",
  "run_h": "Hoe het te draaien",
  "run1": "Maak een bot aan bij @BotFather en kopieer de token. Stuur deze naar niemand — ook niet hierheen.",
  "run2": "Python: pip install aiogram, daarna BOT_TOKEN=… python bot.py. Stel voor leads ADMIN_CHAT_ID in op jouw chat id.",
  "run3": "Cloudflare Workers: een KV namespace gebonden als STATE, een BOT_TOKEN secret, wrangler deploy, en daarna setWebhook met secret_token.",
  "local": "De flow wordt in deze browser opgeslagen. Er is hier geen bot-token nodig of ingevoerd: de code draait aan jouw kant.",
  "help_h": "Een bot nodig met betalingen, een CRM of een catalogus?",
  "help_p": "Wij bouwen bots en mini-apps voor specifieke taken: boeken, catalogus, betalingen, koppeling met een sheet of CRM. Beschrijf de taak voor een offerte.",
  "help_ph": "Wat de bot moet doen en waar",
  "related": "Meer van DISSERIO",
  "rel_auto": "Procesautomatisering",
  "rel_soft": "Softwareontwikkeling",
  "rel_post": "Postplanner"
 },
 "TEMPLATES": {
  "book": {
   "name": "Afspraak boeken",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Welkom",
     "text": "Hallo! Dit is de Mint studio bot. Hoe kunnen we helpen?",
     "buttons": [
      {
       "label": "Afspraak boeken",
       "to": "name"
      },
      {
       "label": "Prijzen",
       "to": "price"
      },
      {
       "label": "Adres & openingstijden",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Prijzen",
     "text": "Knippen — vraag het aan de stylist. Kleuren — afhankelijk van de haarlengte. Schrijf ons en de admin geeft een exacte prijs.",
     "buttons": [
      {
       "label": "Afspraak boeken",
       "to": "name"
      },
      {
       "label": "Terug",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adres",
     "text": "Voorbeeldadres: Abay St. 10. Dagelijks geopend van 10:00–20:00.",
     "buttons": [
      {
       "label": "Terug",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Naam",
     "text": "Wat is je naam?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefoon",
     "text": "{name}, laat je telefoonnummer achter om de afspraak te bevestigen.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Tijd",
     "text": "Wanneer komt het uit? Bijvoorbeeld: morgen na 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Gereed",
     "text": "Bedankt, {name}! De admin belt {phone} om de tijd te bevestigen: {time}.",
     "buttons": [
      {
       "label": "Opnieuw beginnen",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Winkel FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Winkel FAQ",
     "text": "Hallo! Kies een vraag:\n\nVoorbeeldvoorwaarden — vervang deze door je eigen tekst.",
     "buttons": [
      {
       "label": "Bezorging",
       "to": "q0"
      },
      {
       "label": "Betaling",
       "to": "q1"
      },
      {
       "label": "Retourneren",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Bezorging",
     "text": "Bezorging in de stad duurt 1–2 dagen, landelijk via een koerier. De kosten worden getoond bij het afrekenen.",
     "buttons": [
      {
       "label": "Terug",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Betaling",
     "text": "We accepteren kaarten en bankoverschrijvingen. Het bonnetje komt via e-mail of messenger.",
     "buttons": [
      {
       "label": "Terug",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retourneren",
     "text": "Producten in originele staat en verpakking kunnen binnen 14 dagen worden geretourneerd.",
     "buttons": [
      {
       "label": "Terug",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Leadgeneratie",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Leadgeneratie",
     "text": "Hallo! Vertel ons kort over je taak — we sturen het door naar een specialist.",
     "buttons": [
      {
       "label": "Verzoek indienen",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Verzoek indienen",
     "text": "Beschrijf de taak in één bericht.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Bedankt! Hoe kunnen we contact met je opnemen — telefoon of Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Verzoek ontvangen. We reageren tijdens kantooruren op {contact}.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
