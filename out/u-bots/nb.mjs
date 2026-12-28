// Norwegian Bokmål. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Boter",
  "nav_build": "Bygger",
  "nav_help": "Ferdiglaget bot",
  "t_home": "No-code Telegram-botbygger: flyt, live-chattest, klar kode | DISSERIO",
  "d_home": "Bygg en Telegram-botflyt fra trinn og knapper, test den i en chat rett på siden og last ned klar kode i Python (aiogram 3) eller for Cloudflare Workers. Ingen registrering eller token kreves.",
  "h1": "En botflyt – fra flytskjema til fungerende kode",
  "lead": "Trinn, knapper og spørsmål danner et flytskjema, og boten til høyre svarer nøyaktig slik den vil gjøre i Telegram. Når du har sjekket det, laster du ned koden og kjører den med din egen token.",
  "tpl": "Mal",
  "tpl_book": "Timebestilling",
  "tpl_faq": "Butikk-FAQ",
  "tpl_lead": "Innsamling av leads",
  "tpl_empty": "Tom",
  "scheme": "Flytskjema",
  "step": "Trinn",
  "add": "Legg til trinn",
  "del_": "Slett trinn",
  "title_": "Trinnnavn",
  "text": "Botmelding",
  "text_h": "Sett inn svar: {name}",
  "btns": "Knapper",
  "add_btn": "Knapp",
  "to": "går til",
  "none": "— ingen sted —",
  "kind": "Etter meldingen",
  "k_btn": "Knapper",
  "k_in": "Vent på tekstsvar",
  "var": "Lagre svaret som",
  "next": "Gå deretter til",
  "notify": "Send et lead til administratoren (alle lagrede svar)",
  "chat": "Chattest",
  "restart": "Start på nytt",
  "say": "Skriv en melding…",
  "send": "Send",
  "admin": "Administratoren vil motta et lead",
  "issues": "Flytkontroll",
  "ok_all": "Ingen feil – flyten er klar til bruk",
  "i_start": "ingen starttrinn",
  "i_empty": "tom melding",
  "i_label": "knapp uten etikett",
  "i_link": "lenke til et manglende trinn",
  "i_long": "knappeetikett over 64 tegn",
  "i_var": "variabelnavn: latinske bokstaver, tall og _",
  "i_both": "både knapper og tekstinndata – behør én av delene",
  "i_orphan": "trinnet kan ikke nås",
  "exp": "Last ned",
  "exp_json": "Flyt (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Åpne en flyt",
  "run_h": "Slik kjører du den",
  "run1": "Opprett en bot med @BotFather og kopier tokenen. Ikke send den til noen – heller ikke hit.",
  "run2": "Python: pip install aiogram, deretter BOT_TOKEN=… python bot.py. For leads, sett ADMIN_CHAT_ID til din chat-ID.",
  "run3": "Cloudflare Workers: et KV-navneområde bundet som STATE, en BOT_TOKEN-hemmelighet, wrangler deploy, og deretter setWebhook med secret_token.",
  "local": "Flyten lagres i denne nettleseren. Ingen bot-token kreves eller tastes inn her: koden kjører på din side.",
  "help_h": "Trenger du en bot med betalinger, CRM eller katalog?",
  "help_p": "Vi lager boter og mini-apper for jobben: booking, katalog, betalinger, regneark- eller CRM-integrasjon. Beskriv oppgaven for å få et prisoverslag.",
  "help_ph": "Hva boten skal gjøre og hvor",
  "related": "Mer fra DISSERIO",
  "rel_auto": "Prosessautomatisering",
  "rel_soft": "Programvareutvikling",
  "rel_post": "Innleggsplanlegger"
 },
 "TEMPLATES": {
  "book": {
   "name": "Timebestilling",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Velkommen",
     "text": "Hei! Dette er boten til Mynte studio. Hvordan kan vi hjelpe?",
     "buttons": [
      {
       "label": "Bestill time",
       "to": "name"
      },
      {
       "label": "Priser",
       "to": "price"
      },
      {
       "label": "Adresse og åpningstider",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Priser",
     "text": "Hårklipp – sjekk med stylisten. Farging – avhenger av hårlengde. Skriv til oss, så vil administratoren gi et nøyaktig prisoverslag.",
     "buttons": [
      {
       "label": "Bestill time",
       "to": "name"
      },
      {
       "label": "Tilbake",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresse",
     "text": "Eksempeladresse: Abay-gata 10. Åpent daglig 10:00–20:00.",
     "buttons": [
      {
       "label": "Tilbake",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Navn",
     "text": "Hva heter du?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, vennligst legg igjen et telefonnummer for å bekrefte bookingen.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Tid",
     "text": "Når vil det passe? For eksempel: i morgen etter kl. 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Ferdig",
     "text": "Takk, {name}! Administratoren vil ringe {phone} for å bekrefte tidspunktet: {time}.",
     "buttons": [
      {
       "label": "Start på nytt",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Butikk-FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Butikk-FAQ",
     "text": "Hei! Velg et spørsmål:\n\nEksempelvilkår – erstatt med dine egne.",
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
       "label": "Retur",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Levering",
     "text": "Levering i byen tar 1–2 dager, i resten av landet – med bud. Kostnaden vises ved utsjekk.",
     "buttons": [
      {
       "label": "Tilbake",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Betaling",
     "text": "Vi aksepterer kort og bankoverføring. Kvitteringen kommer på e-post eller i meldingsappen.",
     "buttons": [
      {
       "label": "Tilbake",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retur",
     "text": "Varer i original stand og emballasje kan returneres innen 14 dager.",
     "buttons": [
      {
       "label": "Tilbake",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Innsamling av leads",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Innsamling av leads",
     "text": "Hei! Fortell oss kort om oppgaven din – vi sender den videre til en spesialist.",
     "buttons": [
      {
       "label": "Legg igjen en forespørsel",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Legg igjen en forespørsel",
     "text": "Beskriv oppgaven i én melding.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Takk! Hvordan kan vi nå deg – telefon eller Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Forespørsel mottatt. Vi svarer på {contact} i arbeidstiden.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
