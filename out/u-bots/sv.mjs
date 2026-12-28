// Swedish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Botar",
  "nav_build": "Builder",
  "nav_help": "Färdigbyggd bot åt dig",
  "t_home": "No-code Telegram-bot-builder: flöde, live-chat-test, färdig kod | DISSERIO",
  "d_home": "Bygg ett flöde för en Telegram-bot med steg och knappar, testa det i en chatt direkt på sidan och ladda ner färdig kod i Python (aiogram 3) eller för Cloudflare Workers. Ingen registrering, inget token behövs.",
  "h1": "Ett bot-flöde — från diagram till fungerande kod",
  "lead": "Steg, knappar och frågor bildar ett diagram, och boten till höger svarar precis som den gör i Telegram. När allt är kontrollerat, ladda ner koden och kör den med ditt eget token.",
  "tpl": "Mall",
  "tpl_book": "Bokning av tid",
  "tpl_faq": "Butiks-FAQ",
  "tpl_lead": "Lead-insamling",
  "tpl_empty": "Tom",
  "scheme": "Diagram",
  "step": "Steg",
  "add": "Lägg till steg",
  "del_": "Ta bort steg",
  "title_": "Stegnamn",
  "text": "Botmeddelande",
  "text_h": "Infoga svar: {name}",
  "btns": "Knappar",
  "add_btn": "Knapp",
  "to": "går till",
  "none": "— ingenstans —",
  "kind": "Efter meddelandet",
  "k_btn": "Knappar",
  "k_in": "Vänta på textsvar",
  "var": "Spara svaret som",
  "next": "Gå sedan till",
  "notify": "Skicka en lead till administratören (alla sparade svar)",
  "chat": "Chatttest",
  "restart": "Starta om",
  "say": "Skriv ett meddelande…",
  "send": "Skicka",
  "admin": "Administratören får en lead",
  "issues": "Flödeskontroll",
  "ok_all": "Inga fel — flödet är redo att köras",
  "i_start": "inget startsteg",
  "i_empty": "tomt meddelande",
  "i_label": "knapp utan etikett",
  "i_link": "länk till ett saknat steg",
  "i_long": "knappetikett över 64 tecken",
  "i_var": "variabelnamn: latinska bokstäver, siffror och _",
  "i_both": "både knappar och textinmatning — behåll bara en",
  "i_orphan": "steget kan inte nås",
  "exp": "Ladda ner",
  "exp_json": "Flöde (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Öppna ett flöde",
  "run_h": "Så här kör du det",
  "run1": "Skapa en bot med @BotFather och kopiera token. Skicka inte den till någon — inte ens hit.",
  "run2": "Python: pip install aiogram, kör sedan BOT_TOKEN=… python bot.py. För leads, ställ in ADMIN_CHAT_ID till ditt chat-id.",
  "run3": "Cloudflare Workers: en KV-namespace bunden som STATE, en BOT_TOKEN-hemlighet, wrangler deploy, sedan setWebhook med secret_token.",
  "local": "Flödet sparas i denna webbläsare. Inget bot-token behövs eller anges här: koden körs på din sida.",
  "help_h": "Behöver du en bot med betalningar, ett CRM eller en katalog?",
  "help_p": "Vi bygger botar och mini-appar för uppgiften: bokning, katalog, betalningar, koppling till kalkylark eller CRM. Beskriv uppgiften för en offert.",
  "help_ph": "Vad boten ska göra och var den ska köras",
  "related": "Mer från DISSERIO",
  "rel_auto": "Processautomatisering",
  "rel_soft": "Programvaruutveckling",
  "rel_post": "Inläggsplanerare"
 },
 "TEMPLATES": {
  "book": {
   "name": "Bokning av tid",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Välkommen",
     "text": "Hej! Detta är Mint studios bot. Hur kan vi hjälpa till?",
     "buttons": [
      {
       "label": "Boka tid",
       "to": "name"
      },
      {
       "label": "Priser",
       "to": "price"
      },
      {
       "label": "Adress & öppettider",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Priser",
     "text": "Hårklippning — fråga stylisten. Färgning — beror på hårlängd. Skriv till oss så ger administratören ett exakt pris.",
     "buttons": [
      {
       "label": "Boka tid",
       "to": "name"
      },
      {
       "label": "Bakåt",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adress",
     "text": "Exempeladress: Abay St. 10. Öppet dagligen 10:00–20:00.",
     "buttons": [
      {
       "label": "Bakåt",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Namn",
     "text": "Vad heter du?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, vänligen lämna ett telefonnummer för att bekräfta bokningen.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Tid",
     "text": "När passar det dig? Till exempel: imorgon efter kl. 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Klart",
     "text": "Tack, {name}! Administratören ringer {phone} för att bekräfta tiden: {time}.",
     "buttons": [
      {
       "label": "Börja om",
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
     "text": "Hej! Välj en fråga:\n\nHär är exempel — ersätt med dina egna.",
     "buttons": [
      {
       "label": "Leverans",
       "to": "q0"
      },
      {
       "label": "Betalning",
       "to": "q1"
      },
      {
       "label": "Retur",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Leverans",
     "text": "Stadsleverans tar 1–2 dagar, i hela landet via bud. Kostnaden visas i kassan.",
     "buttons": [
      {
       "label": "Bakåt",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Betalning",
     "text": "Vi accepterar kort och banköverföring. Kvittot kommer via e-post eller meddelandetjänst.",
     "buttons": [
      {
       "label": "Bakåt",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retur",
     "text": "Varor i originalskick och förpackning kan returneras inom 14 dagar.",
     "buttons": [
      {
       "label": "Bakåt",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Lead-insamling",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Lead-insamling",
     "text": "Hej! Berätta kort om din uppgift — så skickar vi den till en specialist.",
     "buttons": [
      {
       "label": "Lämna en förfrågan",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Lämna en förfrågan",
     "text": "Beskriv uppgiften i ett meddelande.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Tack! Hur kan vi nå dig — telefon eller Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Förfrågan mottagen. Vi svarar på {contact} under kontorstid.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
